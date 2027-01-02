// Turns a pasted shopping list, in whatever style it was written, into lines such as "2 l milk".
const UNITS = '(?:kg|g|ml|l|lit(?:re|er)s?|pints?|oz|lbs?|tins?|cans?|packs?|packets?|jars?|bags?|bottles?|loaf|loaves|bunch(?:es)?|cartons?|box(?:es)?|slices?|cloves?|tubs?)';
const NUMBER = '(?:\\d+(?:[.,]\\d+)?|\\d+\\/\\d+|\\d*[½¼¾⅓⅔])';
const AMOUNT = new RegExp(`^(?:x\\s*)?(${NUMBER}(?:\\s*[-–]\\s*${NUMBER})?)\\s*(?:x(?=\\s|$))?\\s*(${UNITS})?\\.?$`, 'i');
const BULLET = /^\s*(?:[-–—•*·▪◦‣○●□☐▢✓✔☑✅>]+|\[[ x✓✔]?\]|\(\s?\))\s*/i;
const TICKED = /^\s*(?:[-*•]\s*)?(?:\[[x✓✔]\]|☑|✅|✓|✔)/i;
// Words that describe the thing before the comma, as in "tomatoes, chopped"
const DESCRIBES = /^(?:finely |roughly |thinly )?(?:chopped|sliced|diced|grated|tinned|canned|frozen|fresh|dried|large|medium|small|ripe|ground|minced|peeled|cooked|smoked|unsalted|salted|organic|plain|whole|skinless|boneless|semi[- ]skimmed|skimmed|full[- ]fat|low[- ]fat|free[- ]range|any|if|or|not|for|the)\b/i;
const HEADING = /^(?:my |our |the |weekly )?(?:shopping(?: list)?|groceries|grocery list|to buy|fruit|veg(?:etables|gies)?|fruit (?:and|&|\+) veg(?:etables|gies)?|produce|meats?|meat (?:and|&) fish|fish|dairy|dairy (?:and|&) eggs|chilled|fridge|bakery|cupboard|pantry|store cupboard|tins|frozen(?: food)?|freezer|household|cleaning|toiletries|drinks|snacks|other|misc(?:ellaneous)?|in the trolley)$/i;

export default function read(text) {
  const raw = String(text || '').replace(/\r/g, '').replace(/[\u200b-\u200f\ufeff\u202a-\u202e]/g, '').split(/\n|\t|;|\s\|\s/).map(s => s.trim());
  const full = raw.filter(Boolean), bullets = full.filter(s => BULLET.test(s) || /^\d+[.)]\s/.test(s)).length > full.length / 2;
  // "1. Milk 2. Bread" counts the lines. "1.5 l milk" does not.
  const numbered = full.length > 1 && full.filter(s => /^\d+[.)]\s+\D/.test(s)).length > full.length / 2;
  const isHead = (s, i) => HEADING.test(s) && (i > 0 && !raw[i - 1] || /shopping|grocer|&| and /i.test(s)), heads = raw.some((s, i) => i > 0 && isHead(s, i));
  const skip = full.some(s => !TICKED.test(s)); // a list with every line ticked just uses ticks as bullets
  const out = []; let ticked = 0;
  raw.forEach((line, i) => {
    if (!line || /^https?:\/\/\S+$/.test(line)) return;
    if (skip && TICKED.test(line) && !/:$/.test(line)) { ticked++; return; }
    const marked = BULLET.test(line) || numbered && /^\d+[.)]\s/.test(line);
    let s = line.replace(BULLET, '').replace(BULLET, ''); if (numbered) s = s.replace(/^\d+[.)]\s+/, '');
    s = s.replace(/\p{Extended_Pictographic}\ufe0f?/gu, ' ').replace(/[*_]{2,}/g, '').replace(/[£$€]\s?\d+(?:[.,]\d\d?)?/g, '').replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').trim();
    if (/^[^,]*:$/.test(s)) return; // "Fruit:"
    s = s.replace(/^#+\s*/, '').replace(/^(\p{L}[\p{L} &]{1,24}):\s+/u, ''); // "Aldi: milk, bread"
    const next = raw.slice(i + 1).find(Boolean);
    if (HEADING.test(s) && full.length > 1 && next !== undefined && (bullets ? !marked : isHead(s, i) || i === 0 && heads)) return;
    // Commas between things, but not inside brackets, in numbers, or before a description
    const parts = [];
    for (const x of s.split(/,(?!\d)(?![^(]*\))/).map(x => x.trim()).filter(Boolean)) parts.length && (DESCRIBES.test(x) || AMOUNT.test(x)) ? parts[parts.length - 1] += AMOUNT.test(x) ? ' ' + x : ', ' + x : parts.push(x);
    const last = parts.at(-1); // "milk, eggs and bread"
    if (parts.length > 1) { const m = last.match(/^(?:and |& )(.+)$/i) || (parts.length > 2 || full.length === 1 ? last.match(/^(.+) (?:and|&) (.+)$/i) : null); if (m) parts.splice(-1, 1, ...m.slice(1)); }
    for (const x of parts) { const item = front(x); if (/\p{L}/u.test(item)) out.push(item); }
  });
  return {items: out, ticked};
}

// Puts the amount first: "Milk (2 l)", "Milk - 2 l", "Eggs x6" and "Milk 2 l" become "2 l Milk"
function front(s) {
  s = s.replace(/^(\d+)\s*[x×]\s*(?=[^\d\s])/i, '$1 ').replace(/\b(half a|an?|\d+) dozen\b/i, (_, n) => /half/i.test(n) ? 6 : (+n || 1) * 12).replace(/×/g, 'x').replace(/[.;,]+$/, '').trim();
  if (new RegExp(`^(?:x\\s*)?${NUMBER}`, 'i').test(s)) return s.replace(/^x\s*/i, '');
  const m = s.match(/^(.*?)\s*\(([^()]*)\)$/) || s.match(/^(.*?)\s*(?:[-–—:=]|\s)\s*((?:x\s*)?[\d½¼¾⅓⅔][^\p{L}]*\p{L}*\.?)$/iu), a = m && m[1] && AMOUNT.exec(m[2].trim());
  if (!a) return s;
  return `${a[1].replace(/(\d),(\d)/, '$1.$2')} ${a[2] ? a[2] + ' ' : ''}${m[1].replace(/\s*[-–—:=]$/, '')}`;
}
