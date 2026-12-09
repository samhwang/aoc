export function timing<T>(label: string, fn: () => T): T {
  console.time(label);
  const result = fn();
  if (result instanceof Promise) {
    const end = () => console.timeEnd(label);
    result.then(end, end);
  } else {
    console.timeEnd(label);
  }
  return result;
}
