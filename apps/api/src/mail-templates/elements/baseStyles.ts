import { APP_PRIMARY_COLOR } from '@inboxt/common';

export default () => `
<mj-attributes>
	<mj-all font-family="Helvetica, Arial, sans-serif" />
	<mj-text font-size="15px" color="#1b1f1d" line-height="1.6" padding="6px 0" />
	<mj-section padding="0" />
	<mj-column padding="0" />
	<mj-body background-color="#f7f6f1" />
</mj-attributes>
<mj-style>
	a {
		text-decoration: none;
		color: ${APP_PRIMARY_COLOR};
	}
</mj-style>
`;
