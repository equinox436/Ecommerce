/**
 * Money is stored and transmitted as integer NPR paisa (1 NPR = 100 paisa).
 * Format paisa for display, e.g. 15075 -> "रू 150.75".
 */
export function formatNpr(paisa: number): string {
  return `रू ${(paisa / 100).toFixed(2)}`;
}
