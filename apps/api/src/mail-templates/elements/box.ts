/** A tinted box inside the card. A table cell, because Outlook ignores padding on a `div`; MJML only rounds it with `cellspacing`. */
export default (content: string, cellStyle = '') => `
<mj-table padding="9px 0" cellspacing="1" font-family="Helvetica, Arial, sans-serif" font-size="15px" line-height="1.6" color="#1b1f1d">
	<tr>
		<td style="background-color:#f7f6f1;border:1px solid #e3e1d8;border-radius:10px;padding:12px 14px;word-break:break-word;${cellStyle}">${content}</td>
	</tr>
</mj-table>
`;
