export const splitAround = (
  text: string,
  part: string | undefined,
): readonly [string, string] | undefined => {
  const index = part ? text.indexOf(part) : -1;

  if (!part || index === -1) return undefined;

  return [text.slice(0, index), text.slice(index + part.length)];
};
