// Example rules applied to ONE submitted report. Same idea and same example thresholds as the alerts on the operators.
// They are not TGA criteria. They only point a reviewer to what to read first.
const SYSTEM = ["Perception", "Prediction", "Planning", "Control", "Localization / Mapping", "Software / Hardware"];
const MIN_RECORDS = 30, MAX_UNEXPLAINED = 50, MAX_TOP_CAUSE = 50;
const r1 = (x) => Math.round(x * 10) / 10;

export function runChecks(res) {
  const total = res.total, s = res.summary;
  const unclearPct = ((s["Other / Unclear"] || 0) / total) * 100;
  const sys = Object.entries(s).filter(([c]) => SYSTEM.includes(c)).sort((a, b) => b[1] - a[1]);
  const top = sys[0] || ["None", 0]; const topPct = (top[1] / total) * 100;
  const few = total < MIN_RECORDS, unclear = unclearPct >= MAX_UNEXPLAINED;
  const cannot = few || unclear;
  const checks = [
    { name: "Records in the report", value: String(total), criterion: `At least ${MIN_RECORDS}`, status: few ? "cannot" : "ok" },
    { name: "Records without a stated cause", value: r1(unclearPct) + "%", criterion: `Below ${MAX_UNEXPLAINED}%`, status: unclear ? "cannot" : "ok" },
    { name: "Share of the main system cause", value: `${top[0]} ${r1(topPct)}%`, criterion: `Below ${MAX_TOP_CAUSE}%`, status: cannot ? "skipped" : topPct >= MAX_TOP_CAUSE ? "alert" : "ok" },
    { name: "Descriptions that need a person", value: String(res.needs_review), criterion: "Confidence below 0.5", status: res.needs_review > 0 ? "info" : "ok" },
  ];
  const alerts = [];
  if (few) alerts.push(`Only ${total} records in the report (at least ${MIN_RECORDS} are needed)`);
  if (unclear) alerts.push(`${r1(unclearPct)}% of the records do not state a cause`);
  if (!cannot && topPct >= MAX_TOP_CAUSE) alerts.push(`One cause makes up most of the records: ${top[0]} (${r1(topPct)}%)`);
  const result = cannot ? "CANNOT ASSESS" : alerts.length ? "ALERTS RAISED" : "NO ALERTS RAISED";
  return { checks, alerts, result };
}
