import { Readability } from '@mozilla/readability';
import { HttpStatus, Injectable } from '@nestjs/common';
import DOMPurify, { WindowLike } from 'dompurify';
import { JSDOM, VirtualConsole } from 'jsdom';

import { DEFAULT_PROCESSED_ITEM_TITLE } from '~common/constants/content-extraction.constants';
import { AppException } from '~common/utils/app-exception';
import { applyArticleDomainFilter } from '~common/utils/articleDomainFilters';
import { keepSafeEmailStyles } from '~common/utils/keepSafeEmailStyles';

@Injectable()
export class ContentExtractionService {
	private preprocessDom(dom: JSDOM) {
		// Fix to make sure that headers are included in the final content from @mozilla/readability
		const document = dom.window.document;
		const headers = document.querySelectorAll('h1, h2, h3, h4, h5, h6');

		// Remove anchor links from the article
		headers.forEach((header) => {
			header.querySelectorAll('a[href^="#"]').forEach((anchor) => {
				while (anchor.firstChild) {
					header.insertBefore(anchor.firstChild, anchor);
				}
				anchor.remove();
			});
		});

		// Fixes for missing images in the content of @mozilla/readability
		document.querySelectorAll('[data-testid="ImageGraphicContainer"]').forEach((container) => {
			const img = container.querySelector('img');
			const nextFigcaption = container.nextElementSibling;

			if (img && nextFigcaption && nextFigcaption.tagName === 'FIGCAPTION') {
				const figure = document.createElement('figure');
				figure.appendChild(img.cloneNode(true));
				figure.appendChild(nextFigcaption.cloneNode(true));
				container.parentNode?.insertBefore(figure, container);
				container.remove();
				nextFigcaption.remove();
			}
		});

		// Normalize proxied/omnivore images to real source
		document.querySelectorAll('img').forEach((img) => {
			const omnivoreOrig = img.getAttribute('data-omnivore-original-src');
			const dataSrc = img.getAttribute('data-src');
			const dataImage = img.getAttribute('data-image');
			let chosenSrc: string | null = null;

			if (omnivoreOrig) {
				chosenSrc = omnivoreOrig;
			} else {
				const dataAttrs = img.getAttribute('data-attrs');
				if (dataAttrs) {
					try {
						const parsed = JSON.parse(dataAttrs);
						if (parsed?.src && typeof parsed.src === 'string') {
							chosenSrc = parsed.src;
						}
					} catch {
						// ignore malformed data-attrs
					}
				}
				if (!chosenSrc && dataSrc) {
					chosenSrc = dataSrc;
				}

				if (!chosenSrc && dataImage) {
					chosenSrc = dataImage;
				}
			}

			const currentSrc = img.getAttribute('src') || '';
			const looksLikeOmnivoreProxy = /omnivore[-]?image[-]?cache|proxy-prod\.omnivore/i.test(
				currentSrc,
			);

			if (chosenSrc && (looksLikeOmnivoreProxy || !currentSrc)) {
				img.setAttribute('src', chosenSrc);
			}

			// Cleanup attributes
			img.removeAttribute('data-omnivore-original-src');
			img.removeAttribute('data-omnivore-anchor-idx');
			img.removeAttribute('data-attrs');
			img.removeAttribute('data-src');
			img.removeAttribute('data-image');
			img.removeAttribute('data-loader');
			img.removeAttribute('srcset');

			img.removeAttribute('loading');
			img.removeAttribute('decoding');
		});
	}

	private preExtractNewsletterCleanup(doc: Document) {
		// 1. Strip tracking pixels and layout images before stripping attributes
		doc.querySelectorAll('img').forEach((img) => {
			const width = img.getAttribute('width');
			const height = img.getAttribute('height');
			// Common tracking pixel or spacer patterns
			if (
				(width === '1' && height === '1') ||
				width === '0' ||
				height === '0' ||
				!img.getAttribute('src')
			) {
				img.remove();
			}
		});

		// 2. Remove all style tags and attributes
		doc.querySelectorAll('style').forEach((s) => s.remove());

		const allElements = doc.querySelectorAll('*');
		allElements.forEach((el) => {
			el.removeAttribute('style');
			if (el.tagName !== 'IMG') {
				el.removeAttribute('width');
				el.removeAttribute('height');
			}
			el.removeAttribute('bgcolor');
			el.removeAttribute('background');
			el.removeAttribute('align');
			el.removeAttribute('valign');
			el.removeAttribute('cellpadding');
			el.removeAttribute('cellspacing');
			el.removeAttribute('border');
		});

		// 3. Remove comments
		const iterator = doc.createNodeIterator(doc.documentElement, 128); // NodeFilter.SHOW_COMMENT
		let node: Node | null;
		const comments: Node[] = [];
		while ((node = iterator.nextNode())) {
			comments.push(node);
		}
		comments.forEach((c) => c.parentNode?.removeChild(c));
	}

	private postExtractNewsletterCleanup(html: string): string {
		const { doc } = this.prepareDom(html);
		const tagsToReplace = ['table', 'tbody', 'thead', 'tfoot', 'tr', 'td', 'th', 'center'];
		tagsToReplace.forEach((tagName) => {
			Array.from(doc.querySelectorAll(tagName)).forEach((el) => {
				const div = doc.createElement('div');
				while (el.firstChild) {
					div.appendChild(el.firstChild);
				}
				el.parentNode?.replaceChild(div, el);
			});
		});
		return doc.body.innerHTML;
	}

	private prepareDom(html: string, url?: string) {
		const virtualConsole = new VirtualConsole();
		const dom = new JSDOM(html, { url, virtualConsole });
		this.preprocessDom(dom);

		const window = dom.window;
		const doc = window.document;
		if (url) {
			const host = new URL(url).host;
			applyArticleDomainFilter(host, doc);
		}

		return {
			window,
			doc,
		};
	}

	/**
	 * For bodies we forward by email. Harmless inline styles stay so the message is still readable;
	 * `<style>` blocks and anything that could cover our own notice go. Forms go because the forward
	 * arrives from this instance's address.
	 */
	public sanitizeForwardedHtml(html: string) {
		const { window } = new JSDOM(html, { virtualConsole: new VirtualConsole() });
		const { body } = window.document;

		// Only the body's contents can be forwarded, so its colours move to a wrapper. Otherwise
		// light text made for a dark page would land on our light background.
		const wrapper = window.document.createElement('div');
		wrapper.setAttribute('style', body.getAttribute('style') ?? '');
		if (!wrapper.style.backgroundColor) {
			wrapper.style.backgroundColor = body.getAttribute('bgcolor') ?? '';
		}
		if (!wrapper.style.color) {
			wrapper.style.color = body.getAttribute('text') ?? '';
		}
		wrapper.append(...Array.from(body.childNodes));

		const purify = DOMPurify(window);
		purify.addHook('afterSanitizeAttributes', (node) => {
			if (node.hasAttribute('style')) {
				const style = keepSafeEmailStyles((node as HTMLElement).style);
				if (style) {
					node.setAttribute('style', style);
				} else {
					node.removeAttribute('style');
				}
			}
		});

		return purify.sanitize(wrapper.outerHTML, {
			// Leaves out SVG and MathML, which can draw outside their own box.
			USE_PROFILES: { html: true },
			FORBID_TAGS: [
				'style',
				'iframe',
				'object',
				'embed',
				'dialog',
				'form',
				'input',
				'button',
				'select',
				'option',
				'textarea',
			],
			FORBID_ATTR: ['onerror', 'onclick', 'onload'],
		});
	}

	private purifyAndSanitizeHtml(html: string, window: WindowLike) {
		const purify = DOMPurify(window);
		return purify.sanitize(html, {
			FORBID_TAGS: ['style', 'iframe', 'object', 'embed'],
			FORBID_ATTR: ['onerror', 'onclick', 'onload', 'style'],
		});
	}

	private buildFallbackDescription(text: string, maxLen = 160): string | null {
		const cleaned = (text || '')
			.replace(/\s+/g, ' ')
			.replace(/\u00A0/g, ' ')
			.trim();

		if (!cleaned) {
			return null;
		}

		// Prefer up to the end of the first sentence that fits
		const sentenceEnd = cleaned.search(/([.!?])\s/);
		if (sentenceEnd !== -1 && sentenceEnd + 1 <= maxLen) {
			const firstSentence = cleaned.slice(0, sentenceEnd + 1).trim();
			if (firstSentence.length >= 40) {
				return firstSentence;
			} // avoid too-short snippets
		}

		// Otherwise trim to maxLen without cutting a word
		if (cleaned.length <= maxLen) {
			return cleaned;
		}

		const slice = cleaned.slice(0, maxLen + 1);
		const lastSpace = slice.lastIndexOf(' ');
		const clipped = (
			lastSpace > 60 ? slice.slice(0, lastSpace) : cleaned.slice(0, maxLen)
		).trim();
		return clipped.endsWith('.') ? clipped : `${clipped}…`;
	}

	extractReadableContent(
		html: string,
		options: {
			url?: string;
			maxWords?: number;
			minWords?: number;
			isNewsletter?: boolean;
		} = {},
	) {
		const { window, doc } = this.prepareDom(html, options.url);

		const allText = doc.body?.textContent || '';
		const wordCount = allText.split(/\s+/).length;
		if (options.maxWords && wordCount > options.maxWords) {
			throw new AppException(
				'This content is too large to process safely. \n If you believe this is an error, please contact support for further assistance.',
				HttpStatus.BAD_REQUEST,
				'TOO_LARGE',
			);
		}

		if (options.minWords && wordCount < options.minWords) {
			throw new AppException(
				'This content does not contain enough readable text to be processed. \n If you believe this is an error, please contact support for further assistance.',
				HttpStatus.BAD_REQUEST,
				'TOO_SMALL',
			);
		}

		if (options.isNewsletter) {
			this.preExtractNewsletterCleanup(doc);
		}

		const readabilityResult = new Readability(doc).parse();

		if (!readabilityResult?.content) {
			throw new AppException(
				'We were unable to extract the readable portion of this content. \n The page or document may not contain structured text, or it may be unsupported. \n\n Please check the source and try again. If the issue persists, contact support for assistance.',
				HttpStatus.BAD_REQUEST,
				'NOT_READABLE',
			);
		}

		let rawContent = readabilityResult.content;
		if (options.isNewsletter) {
			rawContent = this.postExtractNewsletterCleanup(rawContent);
		}

		const sanitizedHtml = this.purifyAndSanitizeHtml(rawContent || html, window);

		const contentHtml = sanitizedHtml;

		const fallbackBaseText = readabilityResult?.textContent || allText?.trim() || '';
		const description =
			readabilityResult?.excerpt ||
			this.buildFallbackDescription(fallbackBaseText, 160) ||
			null;

		return {
			title: readabilityResult?.title || DEFAULT_PROCESSED_ITEM_TITLE,
			contentHtml,
			contentText: readabilityResult?.textContent || null,
			description,
			author: readabilityResult?.byline || null,
			wordCount,
		};
	}
}
