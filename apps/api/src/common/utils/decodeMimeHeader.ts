/** RFC 2047 "encoded words", e.g. `=?iso-8859-1?q?S=E9bastien?=`. */
const ENCODED_WORD = /=\?([^?\s]+)\?([QB])\?([^?]*)\?=/gi;

/** A run of encoded words; whitespace between them is not part of the text. */
const ENCODED_RUN = /=\?[^?\s]+\?[QB]\?[^?]*\?=(?:\s*=\?[^?\s]+\?[QB]\?[^?]*\?=)*/gi;

function toBytes(encoding: string, text: string): Buffer {
	if (encoding.toUpperCase() === 'B') {
		return Buffer.from(text, 'base64');
	}

	const binary = text
		.replace(/_/g, ' ')
		.replace(/=([0-9A-F]{2})/gi, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)));

	return Buffer.from(binary, 'latin1');
}

function decodeRun(run: string): string {
	const parts: { charset: string; bytes: Buffer; raw: string }[] = [];

	for (const [raw, label = '', encoding = '', text = ''] of run.matchAll(ENCODED_WORD)) {
		// RFC 2231 allows a language suffix: `utf-8*en`.
		const charset = label.replace(/\*.*$/, '').toLowerCase();
		const bytes = toBytes(encoding, text);
		const previous = parts.at(-1);

		// Senders may split one character across two words, so join before decoding.
		if (previous?.charset === charset) {
			previous.bytes = Buffer.concat([previous.bytes, bytes]);
			previous.raw += raw;
		} else {
			parts.push({ charset, bytes, raw });
		}
	}

	return parts
		.map(({ charset, bytes, raw }) => {
			try {
				// Unlike `Buffer`, knows iso-8859-*, windows-125x, koi8, Shift_JIS, GB...
				return new TextDecoder(charset).decode(bytes);
			} catch {
				return raw;
			}
		})
		.join('');
}

export function decodeMimeHeader(header: string | null | undefined): string | null {
	if (!header) {
		return null;
	}

	return header.replace(ENCODED_RUN, decodeRun);
}
