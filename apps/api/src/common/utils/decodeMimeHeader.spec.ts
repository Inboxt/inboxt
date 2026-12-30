import { describe, expect, it } from 'vitest';

import { decodeMimeHeader } from './decodeMimeHeader';

describe('decodeMimeHeader', () => {
	it.each([
		['=?iso-8859-1?q?S=E9bastien?= Lorber <s@example.com>', 'Sébastien Lorber <s@example.com>'],
		['=?windows-1252?Q?It=92s_here?=', 'It’s here'],
		['=?UTF-8?B?4pqb77iPIFJlYWN0?=', '⚛️ React'],
		['=?utf-8?q?Za=C5=BC?= =?utf-8?q?=C3=B3=C5=82=C4=87?=', 'Zażółć'],
		// One character split across two words.
		['=?utf-8?q?caf=C3?= =?utf-8?q?=A9?=', 'café'],
		['=?iso-8859-2?q?=B3?= and =?utf-8*en?q?more?=', 'ł and more'],
		['Plain subject, 2 + 2 = 4?', 'Plain subject, 2 + 2 = 4?'],
		['=?made-up?q?abc?=', '=?made-up?q?abc?='],
	])('decodes %s', (input, expected) => {
		expect(decodeMimeHeader(input)).toBe(expected);
	});

	it('returns null for an empty header', () => {
		expect(decodeMimeHeader('')).toBeNull();
	});
});
