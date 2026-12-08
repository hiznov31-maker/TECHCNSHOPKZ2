// Общие правила для акций. Время вводится по Казахстану (UTC+5, Петропавловск).
export const MODES = ["pct_off", "fix_off", "pct_up", "fix_up"];
const DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
export const toMs = (s) => { if (!DT.test(s || "")) return null; const t = Date.parse(s + ":00+05:00"); return Number.isFinite(t) ? t : null; };
const clean = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001F<>]/g, "").trim().slice(0, n);

// Приводит одну акцию к безопасному виду. Возвращает null, если акция некорректна.
export function sanitize(p) {
  if (!p || typeof p !== "object") return null;
  const id = /^[a-z0-9]{4,24}$/.test(String(p.id || "")) ? String(p.id) : null;
  const title = clean(p.title, 60);
  if (!id || !title) return null;
  const mode = MODES.includes(p.mode) ? p.mode : null;
  let value = Number(p.value);
  if (!mode || !Number.isFinite(value) || value <= 0) return null;
  if (mode === "pct_off") value = Math.min(value, 90);
  else if (mode === "pct_up") value = Math.min(value, 100);
  else value = Math.min(value, 5000000);
  value = Math.round(value * 100) / 100;
  const scope = p.scope === "models" ? "models" : "all";
  let models = [];
  if (scope === "models") {
    models = (Array.isArray(p.models) ? p.models : []).map(String).filter((x) => /^[a-z0-9]{2,20}$/.test(x));
    models = models.filter((x, i) => models.indexOf(x) === i).slice(0, 60);
    if (!models.length) return null;
  }
  const start = toMs(p.start) != null ? p.start : "";
  const end = toMs(p.end) != null ? p.end : "";
  if (start && end && toMs(end) <= toMs(start)) return null;
  return { id, title, text: clean(p.text, 140), scope, models, mode, value, start, end, enabled: p.enabled !== false, banner: p.banner !== false };
}
