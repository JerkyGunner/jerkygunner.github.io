// Turns recipe text copied from a website, email or document into {name, serves, ingredients, notes}. It works by layout and wording, so people check the result.
const UNIT = 'kg|g|grams?|kilograms?|ml|millilit(?:re|er)s?|l|lit(?:re|er)s?|tbsps?|tbs|tablespoons?|tsps?|teaspoons?|cups?|oz|ounces?|lbs?|pounds?|pints?|tins?|cans?|jars?|packs?|packets?|sachets?|cartons?|bags?|cloves?|slices?|sticks?|stalks?|sprigs?|bunch(?:es)?|handfuls?|pinch(?:es)?|knobs?|dash|splash|drizzle|cubes?|heads?|fillets?|rashers?';
const NUM = '(?:\\d|[½¼¾⅓⅔⅛])';
const QTY = new RegExp(`^(?:${NUM}|(?:an?|one|two|three|four|half an?|small|large|big|good)\\s+(?:small |large |big |good )?(?:${UNIT})\\b)`, 'i');
const ONLY_QTY = new RegExp(`^${NUM}[\\d\\s./½¼¾⅓⅔⅛–-]*(?:${UNIT})?\\.?$`, 'i');
const ING = /^(?:the )?(?:ingredients?|you(?:'|’)?(?: wi)?ll need|you will need|what you(?:'|’)?ll need|what you need|shopping list)\b[^.]{0,30}$/i;
const METHOD = /^(?:the )?(?:method|instructions?|directions?|preparation(?: method)?|steps|how to (?:make|cook|prepare)\b.*|what to do|cooking instructions?)\s*:?\s*$/i;
const END = /^(?:nutrition(?:al)?\b.*|notes?|(?:recipe |cook(?:'|’)s |chef(?:'|’)s |top )?(?:tips?|notes)|reviews?.*|comments?.*|ratings?.*|related\b.*|you (?:may|might) also (?:like|enjoy).*|more (?:recipes|like this|from)\b.*|leave a (?:reply|comment).*|did you (?:make|try) this.*|equipment|video|share(?: this)?.*|storage|faqs?|frequently asked.*|goes well with|recipe from\b.*|keywords?\b.*|advertisement|similar recipes.*|per serving.*|see how we calculate.*|email me this.*|last step:.*|filed under.*|tagged:?.*)\s*:?\s*$/i;
const JUNK = /^(?:print|save|share|pin|rate|jump to\b.*|add to google.*|pin|wine pairing.*|save recipe|print recipe|rate the recipe|read (?:the )?reviews|\*?check labels.*|skip to\b.*|advertisement|ad|home|recipes?|menu|search|log ?in|sign (?:in|up).*|subscribe.*|cook mode\b.*|deselect all|select all|add to (?:shopping |basket|list|cart).*|1x\s*2x\s*3x|[123]x|us customary.*|metric|cups?\s*[-|]\s*metric|by [\p{L} .'-]+|posted\b.*|updated\b.*|published\b.*|\d+(?:\.\d+)? ?(?:stars?|ratings?|reviews?|votes?|comments?)\b.*|\d+(?:\.\d+)? (?:from|out of) .*|(?:prep|cook|cooking|total|resting|preparation|ready in|time|difficulty|skill|course|cuisine|serves?|servings?|makes|yield|calories|kcal|author|level|diet|easy|medium|hard|more effort|a challenge)\b.{0,60}|[★☆⭐•|\s]+)$/iu;

function tidy(s) {
  return s.replace(/[\u00a0\u2009\u202f]/g, ' ').replace(/^[\s▢☐□✓✔•·●▪◦*–—-]+(?=\S)/, '').replace(/^\[[ x]?\]\s*/i, '').replace(/^#+\s*/, '').replace(/\*\*|__/g, '').replace(/\s+/g, ' ').trim();
}
const FR = {'½': .5, '¼': .25, '¾': .75, '⅓': .33, '⅔': .67};
const value = q => q.trim().replace(/([½¼¾⅓⅔])/g, ' $1').trim().split(/\s+/).reduce((t, x) => t + (FR[x] ?? (x.includes('/') ? x.split('/')[0] / x.split('/')[1] : +x)), 0);
// American weights become grams, so they add up with everything else. Cups and spoons stay as they are.
const metric = s => s.replace(/^([\d½¼¾⅓⅔./ ]+?)\s*-?(lbs?|pounds?|oz|ounces?|fl\.? ?oz)\b\.?\s*/i, (all, q, u) => {
  const n = value(q); if (!(n > 0)) return all;
  const w = /^fl/i.test(u) ? n * 30 : /^(lb|pound)/i.test(u) ? n * 454 : n * 28.35, step = w >= 100 ? 10 : 5;
  return `${Math.max(step, Math.round(w / step) * step)} ${/^fl/i.test(u) ? 'ml' : 'g'} `;
});
function ingredient(s) {
  const TIN = '(?:tins?|cans?|jars?|packs?|packets?|packages?|pkgs?|cartons?|bags?|containers?)';
  return metric(s.replace(/⅛/g, '0.125').replace(/\*+/g, '')
    .replace(/,?\s*[£$€]\s?\d[\d.]*/g, '').replace(/\(\s*\)/g, '') // prices
    // "1 (15 oz.) can", "1 15 oz can", "15 oz. can" and "1/2 can, 8 oz": count the cans, not the ounces
    .replace(new RegExp(`^([\\d½¼¾⅓⅔./ ]+?)\\s*(?:x\\s*)?[( ]\\s*[\\d.½¼¾⅓⅔]+(?:\\s?-?\\s?|\\s+to\\s+)(?:oz|ounces?|g|ml|lbs?)\\.?\\s*\\)?\\s*(?=${TIN}\\b)`, 'i'), '$1 ')
    .replace(new RegExp(`^[\\d.½¼¾⅓⅔]+[ -]?(?:oz|ounces?|g|ml|lbs?)\\.?\\s+(?=${TIN}\\b)`, 'i'), '1 ')
    .replace(/^([\d½¼¾⅓⅔./ ]+\s*(?:cans?|tins?)),\s*[\d.]+\s?(?:oz|g)\b\.?/i, '$1')
    .replace(/\b(?:packages?|pkgs?|containers?)\b/i, 'pack')
    // two measures for one thing: keep the metric one
    .replace(/^([\d.½¼¾⅓⅔]+\s?(?:kg|g|ml|l|litres?))\s*[/|]\s*[\d½¼¾⅓⅔.⁄/ –-]*\s?(?:fl\s?oz|oz|lbs?|pints?|cups?|in)\b\.?(?:\s*[\d½¼¾⅓⅔]+\s?(?:fl\s?)?oz\b)?/i, '$1')
    .replace(/^([\d.½¼¾⅓⅔⁄/ -]+(?:cups?|oz|ounces?|lbs?|pounds?|sticks?|pints?))\s*\(\s*(?:about |approx\.? |around )?([\d.]+\s?(?:kg|g|ml|l))\b[^)]*\)/i, '$2')
    .replace(/⁄/g, '/').replace(/^(\d+\s*x\s*[\d.]+\s?(?:g|ml))\s*\/[^ ]+\s/i, '$1 ')
    .replace(/\((?:optional|see notes?[^)]*|note \d+|about[^)]*|approx[^)]*|[\d.,\s/–-]*(?:g|kg|ml|l|oz|ounces?|lbs?|grams?|inch(?:es)?|cm)\b[^)]*|[£$€][^)]*)\)/gi, ' ')
    .replace(/\s*\(([^()]*)\)\s*$/, ', $1')
    .replace(/,?\s*(?:to taste|to serve|optional|plus (?:extra|more)\b.*|or to taste|as needed|for (?:frying|greasing|dusting|garnish|serving|drizzling|brushing)|to garnish)\s*$/i, '')
    .replace(/\s+,/g, ',').replace(/,\s*(?=,|$)/g, '').replace(/\s+/g, ' ').trim());
}
const words = s => s.split(/\s+/).length;
const isStep = s => words(s) > 9 && /[.!]$/.test(s) || words(s) > 16;

export default function read(text, titles = []) { // titles: headings from the copied page, when the browser gives them
  const link = (text.match(/https:\/\/[^\s<>")]+/) || [])[0] || '';
  let all = String(text).slice(0, 60000).split(/\r?\n/).map(tidy).filter(s => /[\p{L}\d]/u.test(s) && !/^https?:\/\/\S+$/.test(s));
  const servesIn = l => { for (const s of l) { const m = /\b(?:serves|servings?|feeds|makes|yields?)\b\D{0,14}(\d{1,2})\b/i.exec(s) || /\b(\d{1,2})\s*(?:servings|people|portions)\b/i.exec(s) || /\bfor (\d{1,2}) people\b/i.exec(s); if (m && +m[1] > 0 && +m[1] <= 30) return +m[1]; } return 0; };
  // Some sites put a heading's value on the next line: "Serves" then "4".
  all.forEach((s, i) => { if (/^(serves|servings?|yield|makes)\s*:?$/i.test(s) && /^\d/.test(all[i + 1] || '')) { all[i] += ' ' + all[i + 1]; all[i + 1] = ''; } });
  all = all.filter(Boolean);
  const serves = servesIn(all);

  // Contents lists repeat the headings, so take the "Ingredients" that is followed by the most amounts.
  let at = -1, most = 0;
  all.forEach((s, i) => { if (ING.test(s)) { const next = all.slice(i + 1, i + 13), to = next.findIndex(x => ING.test(x)), n = (to < 0 ? next : next.slice(0, to)).filter(x => QTY.test(x)).length; if (n && n >= most) { most = n; at = i; } } });
  if (at < 0) { const f = all.findIndex((s, i) => QTY.test(s) && !isStep(s) && all.slice(i, i + 5).filter(x => QTY.test(x) && !isStep(x)).length >= 2); at = f < 0 ? -1 : f - 1; }
  const start = at + 1;
  let stop = all.findIndex((s, i) => i >= start && METHOD.test(s)), plain = false;
  if (stop < 0 || (at < 0 && !most)) { const f = all.findIndex((s, i) => i >= start && isStep(s)); if (stop < 0 || f >= 0 && f < stop) { stop = f; plain = true; } }
  if (stop < 0) stop = all.length;

  const found = at < 0 && !all.slice(start, stop).some(s => QTY.test(s)) ? [] : all.slice(start, stop), list = [];
  for (let i = 0; i < found.length; i++) {
    let s = found[i];
    if (END.test(s)) break;
    if (JUNK.test(s) && !QTY.test(s) || /:$/.test(s) || /^(?:for|to make) the\b/i.test(s) || ING.test(s)) continue;
    if (ONLY_QTY.test(s) && found[i + 1] && !QTY.test(found[i + 1])) s += ' ' + found[++i]; // the amount and the food on separate lines
    if (words(s) > 22) continue;
    s = ingredient(s);
    if (/\p{L}{2}/u.test(s)) list.push(s);
  }

  const steps = [];
  for (const s of all.slice(plain ? stop : stop + 1)) {
    if (END.test(s)) { if (steps.length) break; continue; }
    if (/^(?:step\s*)?\d+[.):]?$/i.test(s) || JUNK.test(s) && words(s) < 6 || METHOD.test(s)) continue;
    const t = s.replace(/^(?:step\s*\d+[.):]?\s*|\d+[.)]\s+)/i, '');
    if (words(t) > 2) steps.push(t);
  }

  // The title: sounds like the ingredients, is repeated on the page, or sits just above a rating or an author. Menus do none of these.
  const good = s => s.length > 2 && s.length < 90 && words(s) < 14 && !/[»›>@©]/.test(s) && !JUNK.test(s) && !END.test(s) && !ING.test(s) && !METHOD.test(s) && !QTY.test(s) && !/^\d/.test(s) && !isStep(s) && !/[.!?:]$/.test(s);
  const low = s => s.toLowerCase(), stem = w => w.replace(/(?:es|s|y|ies)$/, ''), food = new Set(list.flatMap(s => low(s).match(/\p{L}{4,}/gu) || []).map(stem));
  const before = all.slice(0, most ? at : Math.max(start, 1)), seen = {};
  for (const s of all) seen[low(s)] = (seen[low(s)] || 0) + 1;
  let name = '', top = 0;
  const weigh = (s, extra) => { if (!good(s)) return; const w = extra + Math.min(3, (low(s).match(/\p{L}{4,}/gu) || []).filter(x => food.has(stem(x))).length) * 1.5 + Math.min(1, seen[low(s)] - 1 || 0) + (words(s) > 1 ? .5 : 0); if (w > top) { top = w; name = s; } };
  titles.map(tidy).forEach((s, i) => weigh(s, i ? 2 : 5));
  before.forEach((s, i) => weigh(s, (before.slice(i + 1, i + 4).some(x => /^by \p{L}|\bvotes?\b|\bratings?\b|^(?:serves|servings|yield)\b/iu.test(x)) ? 2 : 0) + (i === 0 ? 1.5 : 0) + (before.length - i < 45 ? 1.5 : 0)));
  name = name.replace(/\s*[|–—]\s*[^|–—]*$/, '').replace(/\s*\{[^}]*\}/g, '').replace(/\s+recipe$/i, '').trim();
  if (name && name === name.toUpperCase()) name = name[0] + low(name.slice(1));
  // How long it takes, kept as a line in the notes so that quick meals can go on busy days
  const time = text.match(/\btotal(?: time)?\b:?\s*(?:(\d+)\s*(?:hours?|hrs?|h)\b\s*(?:hrs?\b)?\s*)?(?:(\d+)\s*(?:minutes?|mins?|m)\b)?/i);
  const takes = time && (time[1] || time[2]) ? 'Total time: ' + [time[1] && time[1] + (time[1] === '1' ? ' hour' : ' hours'), time[2] && time[2] + ' minutes'].filter(Boolean).join(' ') : '';
  return {name, serves, ingredients: list.slice(0, 60).join('\n'), count: list.length, steps: steps.length, notes: [link, takes, steps.map((s, i) => `${i + 1}. ${s}`).join('\n')].filter(Boolean).join('\n\n')};
}
