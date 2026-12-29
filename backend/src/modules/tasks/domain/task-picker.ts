export function pickTaskForDate<T>(date: string, catalog: readonly T[]): T {
  const index =
    Math.abs([...date].reduce((acc, char) => acc + char.charCodeAt(0), 0)) %
    catalog.length;
  return catalog[index]!;
}
