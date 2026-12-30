import box from './box';

export default (code: string): string =>
	box(
		code,
		'padding:18px 8px;text-align:center;font-family:Menlo,Consolas,monospace;font-size:26px;font-weight:700;letter-spacing:3px;',
	);
