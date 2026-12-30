import { EMAIL_CHANGED_EMAIL } from '~common/constants/email.constants';
import { escapeHtml } from '~common/utils/escapeHtml';

import alert from './elements/alert';
import appHeader from './elements/appHeader';
import baseStyles from './elements/baseStyles';
import card from './elements/card';
import footer from './elements/footer';
import header from './elements/header';

export const emailChangedTemplate = ({
	timestamp,
	oldEmail,
	newEmail,
}: {
	timestamp: string;
	oldEmail: string;
	newEmail: string;
}) => `
<mjml>
	<mj-head>
		<mj-title>${EMAIL_CHANGED_EMAIL.subject}</mj-title>
		<mj-preview>${escapeHtml(EMAIL_CHANGED_EMAIL.description({ oldEmail, newEmail }))}</mj-preview>
		${baseStyles()}
	</mj-head>
	<mj-body>
		${appHeader()}
		
		${card(`
				${header('Email address changed')}
				
				<mj-text>
				  The email address for your Inboxt account was successfully changed on ${timestamp}.
				</mj-text>
				
				${alert({
					content: [
						`<strong>Previous email:</strong> ${escapeHtml(oldEmail)}`,
						`<strong>New email:</strong> ${escapeHtml(newEmail)}`,
					],
				})}
				
				<mj-text>
					If you made this change, no further action is required.
				</mj-text>
				
				<mj-text>
					<strong>Did not change your email address?</strong> If you didn't make this change, your account may have been compromised.
				</mj-text>
		`)}
		
		${footer()}
	</mj-body>
</mjml>
`;
