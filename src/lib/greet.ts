/** The written replies greet the sample learner, Shanti ji. For anyone signed in, use their own first name. */
export function greet<T extends string | null | undefined>(text: T, name?: string | null): T {
  const first = name?.trim().split(/\s+/)[0];
  if (!text || !first || /^(shanti|शांति)$/i.test(first)) return text;
  return text.replace(/Shanti ji/g, `${first} ji`).replace(/शांति जी/g, `${first} जी`) as T;
}
