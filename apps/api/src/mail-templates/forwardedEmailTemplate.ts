import { EMAIL_FORWARDED } from '~common/constants/email.constants';
import { escapeHtml } from '~common/utils/escapeHtml';

import alert from './elements/alert';
import appHeader from './elements/appHeader';
import baseStyles from './elements/baseStyles';
import card from './elements/card';
import footer from './elements/footer';
import header from './elements/header';

interface ForwardedEmailTemplateProps {
	from: string;
	date: string;
	originalSubject: string;
	plainText: string;
	htmlContent?: string;
}

export const forwardedEmailTemplate = ({
	from,
	date,
	originalSubject,
	plainText,
	htmlContent,
}: ForwardedEmailTemplateProps) => `
<mjml>
	<mj-head>
	<mj-title>${escapeHtml(EMAIL_FORWARDED.subject({ originalSubject }))}</mj-title>
	<mj-preview>${EMAIL_FORWARDED.description}</mj-preview>
	${baseStyles()}
	</mj-head>
	<mj-body>
		${appHeader()}
		
		${card(`
				${header('Forwarded newsletter')}
				
				<mj-text>This email couldn’t be displayed in Inboxt, so we’ve forwarded it to you.</mj-text>
				
				${alert({
					content: [
						`<strong style="font-size: 18px">Original email details</strong>`,
						`<strong>From:</strong> ${escapeHtml(from)}`,
						`<strong>Date:</strong> ${escapeHtml(date)}`,
						`<strong>Subject:</strong> ${escapeHtml(originalSubject)}`,
					],
				})}
				
				<mj-text>
					Think this was a mistake? Please contact the administrator of this instance.
				</mj-text>
		`)}

		<mj-section padding="20px 16px 8px">
			<mj-column>
				<mj-text font-size="13px" color="#66706b" padding="0">Original email content:</mj-text>
			</mj-column>
		</mj-section>

		${
			htmlContent
				? `<mj-raw>${htmlContent}</mj-raw>`
				: card(`
			<mj-text>${escapeHtml(plainText).replace(/\r?\n/g, '<br />')}</mj-text>
		`)
		}

		${footer()}
	</mj-body>
</mjml>
`;
