/** pgvector text literal for a parameterised query: '[0.1,0.2,…]'. */
export const toVector = (v: number[]) => `[${v.map((x) => (Number.isFinite(x) ? x.toFixed(6) : "0")).join(",")}]`;
