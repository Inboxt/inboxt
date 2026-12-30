export default (content: string) => `
<mj-wrapper background-color="#ffffff" border="1px solid #e3e1d8" border-radius="12px" padding="24px">
	<mj-section>
		<mj-column>
			${content}
		</mj-column>
	</mj-section>
</mj-wrapper>
`;
