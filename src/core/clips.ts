/** Découpe un texte en enregistrements : la phrase entière si elle existe, sinon ses morceaux. */
export const keyOf = (s: string) => s.replace(/[\u00a0\s]+/g, ' ').replace(/^[\s,:]+|[\s.,:!…]+$/g, '').toLowerCase();
/** Phrases, ponctuation comprise. */
export const sentences = (text: string) => (text.replace(/\u00a0/g, ' ').match(/[^.!?…]+[.!?…]*/g) ?? []).map((s) => s.trim()).filter((s) => /[\p{L}\d]/u.test(s));
/** Morceaux d'une phrase : aux virgules, aux deux-points, et devant « et 3 œufs ». */
export const pieces = (s: string) => s.split(/(?<=[,:])\s+|\s+(?=et \d)/).filter((q) => /[\p{L}\d]/u.test(q));

export function plan(text: string, has: (key: string) => boolean): { keys: string[]; missing: string[] } {
  const keys: string[] = [], missing: string[] = [];
  for (const s of sentences(text)) {
    if (has(keyOf(s))) { keys.push(keyOf(s)); continue; }
    const cut = pieces(s).map(keyOf);
    if (cut.every(has)) keys.push(...cut); else missing.push(...cut.filter((k) => !has(k)));
  }
  return { keys, missing };
}
