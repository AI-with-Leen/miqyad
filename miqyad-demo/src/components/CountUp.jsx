import { useEffect, useState } from "react";

// Counts a number up once when it appears. Accepts "12,726", "22.1%", 9.
export default function CountUp({ value, ms = 1100 }) {
  const str = String(value);
  const num = parseFloat(str.replace(/,/g, ""));
  const dec = (str.split(".")[1] || "").replace(/\D/g, "").length;
  const suffix = str.replace(/[0-9.,]/g, "");
  const comma = str.includes(",");
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(num); return; }
    let raf, t0;
    const tick = (t) => {
      t0 ??= t;
      const p = Math.min(1, (t - t0) / ms);
      setV(num * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [num, ms]);
  const txt = v.toFixed(dec);
  return <>{comma ? Number(txt).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : txt}{suffix}</>;
}
