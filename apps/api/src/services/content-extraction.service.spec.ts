import { describe, expect, it } from 'vitest';

import { ContentExtractionService } from './content-extraction.service';

describe('ContentExtractionService.sanitizeForwardedHtml', () => {
	const sanitize = (html: string) => new ContentExtractionService().sanitizeForwardedHtml(html);

	it.each([
		'position: fixed; inset: 0',
		'position:absolute;top:0;z-index:99',
		'POSITION : FIXED',
		'pos\\69tion: fixed',
		'margin-top: -500px',
		'margin-left: -5em',
		'margin-top: calc(0px - 500px)',
		'transform: translateY(-500px)',
		'float: left',
		'background-image: url(https://example.com/x.png)',
	])('drops styles that could cover our notice or load a file: %s', (style) => {
		expect(sanitize(`<p style="${style}">Hi</p>`)).toBe('<div><p>Hi</p></div>');
	});

	it('keeps ordinary text, colour and box styles', () => {
		const html = sanitize(
			'<p style="color: #ff0000; font-size: 18px; padding: 10px 4px; text-align: center; width: 50%">Hi</p>',
		);

		expect(html).toMatch(/color: (#ff0000|rgb\(255, 0, 0\))/);
		expect(html).toContain('font-size: 18px');
		expect(html).toContain('text-align: center');
		expect(html).toContain('width: 50%');
		expect(html).toMatch(/padding(-top)?: 10px/);
	});

	it('keeps a background colour that comes with an image', () => {
		const html = sanitize(
			'<p style="background: #112233 url(https://example.com/x.png)">Hi</p>',
		);

		expect(html).toMatch(/background-color: (#112233|rgb\(17, 34, 51\))/);
		expect(html).not.toContain('url(');
	});

	it.each([
		'<body style="background:#000;color:#fff">',
		'<body bgcolor="#000000" text="#ffffff">',
	])('keeps the page colours together: %s', (body) => {
		const html = sanitize(`<html>${body}<p>Hi</p></body></html>`);

		expect(html).toMatch(/^<div style="[^"]*background-color: (#000000|rgb\(0, 0, 0\))/);
		expect(html).toMatch(/[" ;]color: (#ffffff|rgb\(255, 255, 255\)|#fff)/);
	});

	it('removes scripts, forms, style blocks, dialogs and drawings', () => {
		const html = sanitize(
			'<style>p{position:fixed}</style><script>x()</script><dialog open>d</dialog><form><input></form><svg overflow="visible"><rect y="-900"/></svg><a href="javascript:x()" onclick="x()">Hi</a>',
		);

		expect(html).not.toMatch(/<(style|script|dialog|form|input|svg|rect)|javascript:|onclick/);
		expect(html).toContain('>Hi</a>');
	});
});
