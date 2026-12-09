export function timing<T>(label: string, fn: () => T): T {
  console.time(label);
  const result = fn();
  if (result instanceof Promise) {
    void result.finally(() => console.timeEnd(label));
  } else {
    console.timeEnd(label);
  }
  return result;
}
