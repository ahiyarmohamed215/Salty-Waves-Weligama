/** Tiny className joiner */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function absoluteUrl(path: string, base: string): string {
  return new URL(path, base).toString();
}
