// The same TF-IDF + Logistic Regression model as the server, run inside the browser.
let M = null;
async function load() {
  if (M) return M;
  const d = await (await fetch("/data/model.json")).json();
  d.index = new Map(d.terms.map((t, i) => [t, i]));
  return (M = d);
}

export async function predictProba(text) {
  const m = await load();
  const toks = (text.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu)) || [];
  const grams = [...toks];
  for (let i = 0; i < toks.length - 1; i++) grams.push(toks[i] + " " + toks[i + 1]);
  const tf = new Map();
  for (const g of grams) { const j = m.index.get(g); if (j !== undefined) tf.set(j, (tf.get(j) || 0) + 1); }
  let norm = 0; const w = [];
  for (const [j, c] of tf) { const x = (1 + Math.log(c)) * m.idf[j]; w.push([j, x]); norm += x * x; }
  norm = Math.sqrt(norm) || 1;
  const z = m.classes.map((_, k) => { let s = m.intercept[k]; for (const [j, x] of w) s += (x / norm) * m.coef[k][j]; return s; });
  const mx = Math.max(...z); const e = z.map((v) => Math.exp(v - mx)); const sum = e.reduce((a, b) => a + b, 0);
  return { classes: m.classes, p: e.map((v) => v / sum) };
}
