// Small SVG charts, no library needed.
export function LineChart({ labels, series, height = 240, yLabel = "" }) {
  const W = 760, H = height, L = 46, R = 16, T = 14, B = 34;
  const all = series.flatMap((s) => s.values.filter((v) => v != null));
  const max = Math.ceil(Math.max(...all) / 100) * 100 || 100;
  const x = (i) => L + (i * (W - L - R)) / Math.max(1, labels.length - 1);
  const y = (v) => T + (1 - v / max) * (H - T - B);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f));
  const step = Math.ceil(labels.length / 8);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={yLabel}>
      {ticks.map((t) => (
        <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="chart__grid" /><text x={L - 8} y={y(t) + 4} textAnchor="end" className="chart__tick">{t}</text></g>
      ))}
      {labels.map((l, i) => (i % step === 0 ? <text key={l} x={x(i)} y={H - 10} textAnchor="middle" className="chart__tick">{l}</text> : null))}
      {series.map((s) => (
        <g key={s.name}>
          <polyline pathLength="1" className={s.dash ? "" : "chart__draw"} fill="none" stroke={s.color} strokeWidth={s.width || 2.5} strokeDasharray={s.dash || ""} strokeLinejoin="round"
            points={s.values.map((v, i) => (v == null ? null : `${x(i)},${y(v)}`)).filter(Boolean).join(" ")} />
          {s.dots && s.values.map((v, i) => (v == null ? null : <circle key={i} cx={x(i)} cy={y(v)} r="3.5" fill={s.color} />))}
        </g>
      ))}
    </svg>
  );
}

export function Legend({ items }) {
  return <div className="legend">{items.map((i) => <span key={i.name}><i style={{ background: i.color }} />{i.name}</span>)}</div>;
}
