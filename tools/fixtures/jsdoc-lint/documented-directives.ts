// Each doc comment sits above directive comments, as the standard asks. Nothing here may be
// reported, except lines ending in "// flagged".

/** Doc. */
// eslint-disable-next-line no-restricted-syntax
function moduleFunction(): void {}

/** Doc. */
// @ts-expect-error -- the directive covers the next line
export function exportedFunction(): void {}

/**
 * Doc over two lines.
 */
// oxlint-disable-next-line no-unused-vars
const arrowFunction = () => 1;

/** Doc. */
// @ts-ignore
export const exportedConstant = 42;

/** Doc above two directives. */
// @ts-expect-error -- first
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const exportedAny: any = 1;

/** Doc above a block directive. */
/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
const listedConstant: any = 1;

/** Doc. */
// eslint-disable-next-line no-restricted-syntax
@decorator
class ModuleClass {
  /** Doc. */
  // @ts-expect-error -- field
  field = 1;
  /** Doc. */
  @decorator
  // eslint-disable-next-line no-restricted-syntax
  decorated = 2;
  /** Doc. */
  // eslint-disable-next-line no-useless-constructor
  constructor() {}
  /** Doc. */
  // @ts-expect-error -- method
  method(): void {}
  /** Doc. */
  // eslint-disable-next-line no-restricted-syntax
  get value(): number {
    return 1;
  }
  set value(next: number) {}
  /** Doc. */
  // @ts-expect-error -- setter
  set writeOnly(next: number) {}
  /** Doc. */
  @decorator
  // eslint-disable-next-line no-restricted-syntax
  set decoratedWriteOnly(next: number) {}
}

/** Doc. */
// eslint-disable-next-line no-restricted-syntax
interface ModuleInterface {
  /** Doc. */
  // @ts-expect-error -- property
  property: string;
  /** Doc. */
  // eslint-disable-next-line no-restricted-syntax
  set writeOnly(value: number);
}

/** Doc. */
// eslint-disable-next-line no-restricted-syntax
type ObjectAlias = {
  /** Doc. */
  // @ts-expect-error -- property
  property: string;
  /** Doc. */
  // eslint-disable-next-line no-restricted-syntax
  set writeOnly(value: number);
};

/** Doc. */
// eslint-disable-next-line no-restricted-syntax
enum ModuleEnum {
  A,
}

/** Doc for the string overload. */
// @ts-expect-error -- first overload
function overloaded(value: string): string;
/** Doc for the number overload. */
// eslint-disable-next-line no-restricted-syntax
function overloaded(value: number): number;
function overloaded(value: string | number) {
  return value;
}

/** A blank line between the doc comment and the directive separates them. */

// eslint-disable-next-line no-restricted-syntax
function separated(): void {} // flagged

/** Doc. */
function decorator(..._args: unknown[]): void {}

export {
  moduleFunction,
  arrowFunction,
  listedConstant,
  ModuleClass,
  type ModuleInterface,
  type ObjectAlias,
  ModuleEnum,
  overloaded,
  separated,
};
