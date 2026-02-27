/**
 * Gets key of an enum by its value
 *
 * @param enumObj - Enum object to search in
 * @param value - Value to find key for
 * @returns Key as string, or undefined if not found
 */
export function getEnumKeyByValue<T extends { [key: string]: string | number }>(
  enumObj: T,
  value: string | number,
): string | undefined {
  return Object.keys(enumObj).find((key) => enumObj[key] === value);
}
