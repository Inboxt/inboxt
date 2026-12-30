import { APP_PRIMARY_COLOR } from '@inboxt/common';

export default ({ text, url }: { text: string; url: string }): string => `
<mj-button
	href="${url}"
	background-color="${APP_PRIMARY_COLOR}"
	border-radius="10px"
	color="#ffffff"
	font-size="14px"
	font-weight="600"
	inner-padding="12px 20px"
	padding="12px 0"
	width="100%"
>
	${text}
</mj-button>
`;
