import box from './box';

type AlertProps = {
	content?: string | string[];
	type?: 'info' | 'important' | 'tip' | 'warning';
};

const prefixes = { info: 'Note', important: 'Important', tip: 'Pro tip', warning: 'Warning' };

export default ({ content, type }: AlertProps): string => {
	const lines = ([] as string[]).concat(content || []);
	if (!lines.length) {
		return '';
	}
	const prefix = type ? `<strong>${prefixes[type]}:</strong> ` : '';

	return box(`${prefix}${lines.join('<br />')}`);
};
