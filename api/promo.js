// Публичный список акций для сайта. Отдаёт только включённые и ещё не закончившиеся.
// Начало и конец сайт проверяет сам по часам покупателя, поэтому акция включается и выключается вовремя.
import { kvOn, getPromos } from "./_kv.js";
import { sanitize, toMs } from "./_promo.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=10, stale-while-revalidate=30");
  if (!kvOn()) return res.status(200).json([]);
  try {
    const now = Date.now();
    const out = [];
    for (const raw of await getPromos()) {
      const p = sanitize(raw);
      if (!p || !p.enabled) continue;
      const endsAt = p.end ? toMs(p.end) : null;
      if (endsAt != null && endsAt <= now) continue;
      out.push({ id: p.id, title: p.title, text: p.text, scope: p.scope, models: p.models, mode: p.mode, value: p.value, banner: p.banner, startsAt: p.start ? toMs(p.start) : null, endsAt });
    }
    return res.status(200).json(out);
  } catch (e) { return res.status(200).json([]); }
}
