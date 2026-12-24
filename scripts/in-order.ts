export async function forEachInOrder<T>(
  items: Iterable<T>,
  visit: (item: T, index: number) => Promise<unknown>,
): Promise<void> {
  await Array.from(items).reduce<Promise<unknown>>(
    (previous, item, index) => previous.then(() => visit(item, index)),
    Promise.resolve(),
  );
}
