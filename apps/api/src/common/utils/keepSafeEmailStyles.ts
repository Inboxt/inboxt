/** Text, colour and box styles. Nothing that takes an element out of its place in the page. */
const SAFE_PROPERTY =
	/^(color|background-color|font(-.+)?|line-height|letter-spacing|text-(align|decoration|transform)(-.+)?|vertical-align|white-space|word-(break|wrap|spacing)|overflow-wrap|direction|display|(max-|min-)?(width|height)|margin(-.+)?|padding(-.+)?|border(-.+)?|list-style(-(type|position))?|table-layout)$/;

/** Colours are the only functions let through: no `url()`, and no `calc()` hiding a negative. */
const UNSAFE_FUNCTION = /(?<!\b(?:rgb|rgba|hsl|hsla))\(/i;

/** A negative margin pulls an element over whatever is above it. */
const NEGATIVE_NUMBER = /(^|[\s,(])-\s*[\d.]/;

/** Rebuilds an inline style from what is safe to show next to our own text in an email. */
export function keepSafeEmailStyles(style: CSSStyleDeclaration) {
	return Array.from(style)
		.map((property) => ({ property, value: style.getPropertyValue(property) }))
		.filter(
			({ property, value }) =>
				value &&
				SAFE_PROPERTY.test(property) &&
				!UNSAFE_FUNCTION.test(value) &&
				!NEGATIVE_NUMBER.test(value),
		)
		.map(({ property, value }) => `${property}: ${value}`)
		.join('; ');
}
