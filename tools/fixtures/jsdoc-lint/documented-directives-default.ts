// Each doc comment sits above a directive comment, as the standard asks. Nothing here may be
// reported.
/** Doc. */
// @ts-expect-error -- the directive covers the next line
export default { a: 1 };
