/**
 * Currency helpers. All monetary values are stored and computed as **integer
 * NPR paisa** (1 NPR = 100 paisa) to avoid floating-point rounding on money.
 */

/** Convert a display amount in rupees to integer paisa (truncated). */
export function toPaisa(amountRupees: number): number {
  return Math.trunc(amountRupees * 100);
}

/** Convert integer paisa to a rupee number (for display / gateway APIs that use rupees). */
export function fromPaisa(paisa: number): number {
  return paisa / 100;
}

/** Rupee string with 2 decimals, e.g. 15075 -> "150.75". */
export function paisaToRupeeString(paisa: number): string {
  return (paisa / 100).toFixed(2);
}

/** Localized NPR display, e.g. 15075 -> "रू 150.75". */
export function formatNpr(paisa: number): string {
  return `रू ${paisaToRupeeString(paisa)}`;
}

/** True when a value is a non-negative safe integer (valid paisa amount). */
export function isValidPaisa(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}
