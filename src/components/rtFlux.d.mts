export const tips: readonly (readonly [number, number])[];
export function flux(
  seconds: number,
  draw: (x: number, y: number, radius: number, red: number, green: number, blue: number, alpha: number) => void,
): void;
