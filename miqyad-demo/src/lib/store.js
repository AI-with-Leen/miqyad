// Demo storage for submissions. Kept in this browser only (no server needed).
import { useEffect, useState } from "react";

const KEY = "miqyad_submissions_v1";
let mem = [];
const read = () => { try { const v = window.localStorage.getItem(KEY); return v ? JSON.parse(v) : mem; } catch { return mem; } };
const write = (l) => { mem = l; try { window.localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* ignore */ } window.dispatchEvent(new Event("miqyad-subs")); };
export const stamp = () => new Date().toISOString().slice(0, 16).replace("T", " ");

export const listSubs = () => read();
export function addSub(s) {
  const l = read();
  const id = "SUB-" + String(l.length + 1).padStart(4, "0");
  const sub = { id, ...s, status: "Submitted", unread: true, submittedAt: stamp(), log: [{ time: stamp(), by: "Operator", text: "Report submitted" }] };
  write([sub, ...l]);
  return sub;
}
export function updateSub(id, fn) { write(read().map((x) => (x.id === id ? fn({ ...x }) : x))); }
export const clearSubs = () => write([]);

export function useSubs() {
  const [list, setList] = useState(read);
  useEffect(() => {
    const h = () => setList(read());
    window.addEventListener("miqyad-subs", h); window.addEventListener("storage", h);
    return () => { window.removeEventListener("miqyad-subs", h); window.removeEventListener("storage", h); };
  }, []);
  return list;
}

const SPECIAL = { "MOTIONAL AD": "Motional", "AIMOTIVE": "aiMotive", "EASYMILE": "EasyMile", "IMAGRY": "Imagry", "QUALCOMM": "Qualcomm" };
export const nice = (s) => SPECIAL[s] || s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
