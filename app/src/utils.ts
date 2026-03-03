// Convert a decimal number to an array of bits (MSB first)
export function toBits(value: number, numBits: number): boolean[] {
  const bits: boolean[] = []
  for (let i = numBits - 1; i >= 0; i--) {
    bits.push(((value >> i) & 1) === 1)
  }
  return bits
}

// Convert decimal to hex string (uppercase, padded)
export function toHex(value: number): string {
  return value.toString(16).toUpperCase().padStart(2, '0')
}

// Convert decimal to octal string
export function toOctal(value: number): string {
  return value.toString(8).padStart(2, '0')
}

// Convert decimal to binary string
export function toBinaryStr(value: number, bits: number): string {
  return value.toString(2).padStart(bits, '0')
}

// Get the breakdown of a decimal as sum of powers of 2
export function getBreakdown(value: number): string {
  if (value === 0) return '0'
  const parts: string[] = []
  for (let i = 5; i >= 0; i--) {
    if ((value >> i) & 1) {
      parts.push(String(1 << i))
    }
  }
  return parts.join(' + ')
}

// All columns use 6 bits for uniform height (hours 0-23 fit in 6 bits as well)
export const HOUR_BITS = 6
export const MS_BITS = 6

// Bit position values for display (MSB first)
export function getBitValues(numBits: number): number[] {
  const vals: number[] = []
  for (let i = numBits - 1; i >= 0; i--) {
    vals.push(1 << i)
  }
  return vals
}
