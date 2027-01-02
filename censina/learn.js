// How well each meal suits a day, learned from what the family cooks, swaps out and skips.
// Everything is worked out on the device from the family's own plan and meals. Nothing here is saved or sent.
const DAY = 864e5, num = s => Date.parse(s + 'T12:00Z') / DAY, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export const days = (a, b) => Math.round(num(b) - num(a)); // from date a to date b
const weekday = s => (new Date(s + 'T12:00Z').getUTCDay() + 6) % 7; // Monday is 0
const WEEK = ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'];

const text = m => (m.name + '\n' + m.ingredients).toLowerCase();
export const kind = m => {
  const t = text(m).replace(/(chicken|beef|fish|vegetable) (stock|broth|gravy)( cubes?)?/g, '');
  return /chicken|turkey/.test(t) ? 'chicken' : /salmon|tuna|cod\b|prawn|shrimp|fish|haddock/.test(t) ? 'fish' : /beef|pork|sausage|bacon|ham\b|lamb|mince|chorizo/.test(t) ? 'meat' : 'veggie';
};
// The sort of dish. The name decides; the ingredients only settle pasta and rice.
const STYLES = {pasta: /pasta|spaghetti|lasagne|lasagna|macaroni|mac (and|&|n) ?cheese|linguine|penne|tagliatelle|ravioli|gnocchi|carbonara|bolognese/, curry: /curry|dal\b|dhal|korma|tikka|masala|balti/, noodles: /noodle|stir[- ]?fry|ramen|chow mein|pad thai/, wraps: /taco|wrap|fajita|quesadilla|burrito|enchilada|pitta|kebab|gyros/, soup: /soup|chowder|broth/, stew: /stew|casserole|tagine|chilli|chili|goulash|hotpot|hot pot|ragu/, pie: /\bpies?\b|pasty|pasties/, roast: /roast|traybake|sheet pan|tray bake/, salad: /salad|slaw/, pizza: /pizza/, burgers: /burger|hot dog|barbecue|bbq/, 'rice dishes': /risotto|paella|fried rice|rice bowl|pilaf|biryani|\bbowls?\b/, eggs: /omelette|frittata|shakshuka|quiche|\beggs?\b/};
export const styles = m => {
  const n = m.name.toLowerCase(), l = Object.keys(STYLES).filter(k => STYLES[k].test(n));
  return l.length ? l : STYLES.pasta.test(m.ingredients.toLowerCase()) ? ['pasta'] : [];
};
const DISH = {pasta: 'pasta', curry: 'curries', noodles: 'noodle dishes', wraps: 'wraps and tacos', soup: 'soup', stew: 'stews', pie: 'pies', roast: 'roasts and traybakes', salad: 'salads', pizza: 'pizza', burgers: 'burgers', 'rice dishes': 'rice dishes', eggs: 'egg dishes', chicken: 'chicken', fish: 'fish', meat: 'meat dishes', veggie: 'veggie meals'};

// Quick: marked so, or the method says 30 minutes or less. Unknown is null.
export const quick = m => {
  if (m.tags?.length) return m.tags.includes('Quick');
  const t = (m.notes || '').toLowerCase(), total = t.match(/total time:? *(?:(\d+) *h\w*)? *(?:(\d+) *m\w*)?/);
  if (total && (total[1] || total[2])) return (+total[1] || 0) * 60 + (+total[2] || 0) <= 35;
  if (/\bhours?\b|\bhrs?\b|overnight|slow cook/.test(t)) return false;
  const l = [...t.matchAll(/(\d+)(?: *(?:-|–|to) *(\d+))? *(?:minutes?|mins?)\b/g)].map(x => +(x[2] || x[1]));
  return l.length ? l.reduce((a, b) => a + b) <= 25 : null;
};

const WARMING = ['stew', 'soup', 'pie', 'roast', 'curry'], LIGHT = ['salad', 'burgers', 'wraps'];
const SEASONAL = [[/asparagus|new potato|radish/, 4, 6], [/courgette|zucchini|aubergine|eggplant|sweetcorn|corn on the cob|runner bean/, 6, 9], [/squash|pumpkin|beetroot/, 9, 12], [/leek|parsnip|swede|sprout|kale|cabbage|celeriac/, 10, 3]];
export const season = (m, date) => { // for a northern country with cold winters
  const mo = +date.slice(5, 7), cold = {11: 1, 12: 1, 1: 1, 2: 1, 10: .5, 3: .5}[mo] || 0, hot = {6: 1, 7: 1, 8: 1, 5: .5, 9: .5}[mo] || 0, s = styles(m), t = text(m);
  const veg = SEASONAL.some(([re, a, b]) => re.test(t) && (a <= b ? mo >= a && mo <= b : mo >= a || mo <= b));
  return (s.some(x => WARMING.includes(x)) ? .35 * (cold - hot) : 0) + (s.some(x => LIGHT.includes(x)) ? .35 * hot - .15 * cold : 0) + (veg ? .2 : 0);
};

// Swaps fade: one counts half as much after two months.
export const passes = (l, today) => l?.n ? l.n * .5 ** (Math.max(0, days(l.t, today)) / 60) : 0;

/* data: {plan, meals, ideas, no: ids marked "not for us", passed: {id: {n, t}}, today, keys(meal): its main ingredients} */
export function learn({plan, meals, ideas, no, passed, today, keys}) {
  meals = meals.filter(m => !m.side); plan = plan.filter(p => !p.side); // side dishes say nothing about what makes a good meal
  const all = new Map([...ideas, ...meals].map(m => [m.id, m])), cooked = {}, missed = {}, by = [...Array(7)].map(() => ({}));
  const past = plan.filter(p => p.date < today && p.mealId && !p.out), done = plan.filter(p => p.cooked && p.mealId);
  for (const p of done) (cooked[p.mealId] ||= []).push(p.date);
  // A planned meal that was not made only means something in a family that presses "We made it".
  if (done.length >= 4 && past.filter(p => p.cooked).length >= past.length / 2) for (const p of past) if (!p.cooked) missed[p.mealId] = (missed[p.mealId] || 0) + 1;
  // What each weekday's dinner tends to be
  for (const p of done) if (p.slot === 'dinner' && all.has(p.mealId)) { const d = by[weekday(p.date)]; d.n = (d.n || 0) + 1; for (const s of new Set([p.mealId, ...styles(all.get(p.mealId))])) d['=' + s] = (d['=' + s] || 0) + 1; }
  const own = m => clamp(.5 * Math.log2(1 + Math.max(+m.made || 0, cooked[m.id]?.length || 0)), 0, 1.5) + (m.fav ? .6 : 0)
    - Math.min(1.2, .4 * passes(passed[m.id], today)) - Math.min(.6, .2 * (missed[m.id] || 0));
  // Likes and dislikes spread to similar meals: the same sort of dish, or the same main ingredients
  const like = {}, parts = m => ({dish: [kind(m), ...styles(m)], food: keys(m)});
  for (const m of all.values()) {
    const w = no.includes(m.id) ? -.8 : own(m); if (!w) continue;
    const {dish, food} = parts(m); for (const f of new Set([...dish, ...food.map(x => '~' + x)])) { const e = like[f] ||= {sum: 0, n: 0}; e.sum += w; e.n++; }
  }
  const aff = f => like[f] ? like[f].sum / (like[f].n + 2) : 0, mean = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0;
  const similar = m => { const {dish, food} = parts(m); return clamp(.7 * mean(dish.map(aff)) + .7 * mean(food.map(x => aff('~' + x))), -.7, .7); };
  // How long the family leaves it before having a meal again. Three weeks until we know better.
  const rest = m => { const l = [...new Set(cooked[m.id] || [])].sort(); return l.length < 3 ? 21 : clamp(days(l[0], l.at(-1)) / (l.length - 1) * .8, 5, 21); };
  const habit = (m, date) => { const wd = weekday(date), d = by[wd]; if (!(d.n >= 3)) return null; const f = [m.id, ...styles(m)].find(s => d['=' + s] >= 3 && d['=' + s] / d.n >= .5); return f && {f, day: WEEK[wd], dish: DISH[f]}; };
  const lastHad = (m, date) => Math.min(...[m.last, ...(cooked[m.id] || [])].filter(Boolean).map(d => Math.abs(days(d, date))), 90);

  // The score for having this meal that day, and the reasons, strongest first. busy: is it a busy day?
  function fit(m, date, slot, busy) {
    const why = [], h = slot === 'dinner' && habit(m, date), o = own(m), s = similar(m), ago = lastHad(m, date), r = rest(m), q = quick(m), se = season(m, date), made = Math.max(+m.made || 0, cooked[m.id]?.length || 0);
    let n = o + s + se + (ago < r ? -1.5 * (1 - ago / r) - .5 : m.idea ? -.3 : Math.min(ago, 60) / 80);
    if (h) { n += .8; why.push([.8, h.dish ? `You often have ${h.dish} on ${h.day}` : `You often have this on ${h.day}`]); }
    if (busy) { n += q ? 1.2 : q === null ? -.3 : -1.2; if (q) why.push([1.2, 'Quick, for a busy day']); }
    if (made > 1) why.push([.5, `You’ve made it ${made === 2 ? 'twice' : made + ' times'}`]); else if (m.fav) why.push([.5, 'A family favourite']);
    if (m.idea && s > .15) { const best = [...styles(m), kind(m)].sort((a, b) => aff(b) - aff(a))[0]; if (aff(best) > .15) why.push([.45, `You seem to like ${DISH[best]}`]); }
    if (se > .3) why.push([.2, 'Suits the time of year']);
    return {n, why};
  }
  const top = Object.entries(like).filter(([f, e]) => f[0] !== '~' && e.n > 1).map(([f]) => [DISH[f], aff(f)]).sort((a, b) => b[1] - a[1]);
  return {fit, rest, lastHad, likes: top.filter(x => x[1] > .2).slice(0, 4).map(x => x[0]), dislikes: top.filter(x => x[1] < -.15).reverse().slice(0, 4).map(x => x[0]),
    habits: by.flatMap((d, i) => { const f = Object.keys(d).filter(k => k[0] === '=' && d.n >= 3 && d[k] >= 3 && d[k] / d.n >= .5).sort((a, b) => d[b] - d[a] || (DISH[b.slice(1)] ? -1 : 1))[0]; const k = f?.slice(1); return k ? [`${DISH[k] || all.get(k)?.name} on ${WEEK[i]}`] : []; })};
}
