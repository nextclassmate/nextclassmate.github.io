/* NextClassmate – Heute: Himmel mit Tageszeit und Wetter, Schultag, Schulranzen, Tests, Ziel 100 Nutzer.
   Wird vor app.js geladen; die Funktionen laufen erst, wenn app.js fertig ist. */
'use strict';

/* ---------- Ferien im eigenen Bundesland ---------- */
function holidayOn(date) {
  if (state.profile?.school === 'Uni / Hochschule') return null;
  const list = FERIEN[LAND_CODES[state.profile?.land]] || [];
  const h = list.find(([start, end]) => start <= date && date <= end);
  return h ? { start: h[0], end: h[1], name: h[2] } : null;
}
// Nächster Schultag: Wochenenden und Ferien werden übersprungen
function nextSchoolDay(d) {
  let x = addDays(d, 1);
  for (let i = 0; i < 80 && (weekdayIndex(x) >= state.settings.days || holidayOn(iso(x))); i++) x = addDays(x, 1);
  return x;
}

const dayWhen = (d) => dayName(d).replace(/^(Heute|Morgen)$/, (x) => x.toLowerCase()); // „für morgen“, aber „für Montag“

/* ---------- Symbol je Fach ---------- */
const SUBJECT_ICONS = [
  [/mathe|algebra|geometrie|rechnen/, 'sigma'], [/deutsch|literatur/, 'book-open'], [/engl|franz|span|ital|russ|chin|sprach/, 'languages'], [/latein|griech/, 'landmark'],
  [/bio/, 'leaf'], [/chem/, 'flask-conical'], [/phys/, 'atom'], [/info|computer|medien/, 'laptop'], [/astro/, 'telescope'],
  [/gesch/, 'scroll-text'], [/geo|erdk/, 'globe'], [/polit|sozial|sowi|gemeinsch|wirtschaft|recht/, 'scale'], [/reli|ethik|philo|werte/, 'hand-heart'],
  [/kunst|zeichn|gestalt/, 'palette'], [/musik|chor|orchester/, 'music'], [/sport/, 'dumbbell'], [/schwimm/, 'waves'], [/theater|darstell/, 'drama'],
  [/technik|werk/, 'wrench'], [/hausw|koch/, 'chef-hat'], [/sach/, 'compass'], [/klassen|tutor|ag\b/, 'users'],
];
function subjectIcon(name) {
  const s = (name || '').toLowerCase();
  return (SUBJECT_ICONS.find(([re]) => re.test(s)) || [0, 'book'])[1];
}

/* ---------- Himmel über der Schule ---------- */
// Farben je Tageszeit: oben, Mitte, Horizont, Licht auf den Hügeln
const SKIES = {
  night: ['#0b1435', '#1b2a5c', '#3d4a80', .42],
  dawn: ['#34437f', '#8d6a96', '#f0a987', .72],
  day: ['#1f66ad', '#4b93d1', '#a9d3ee', 1],
  grey: ['#465a70', '#71869a', '#b3c0ca', .84],
  dusk: ['#2b2a63', '#8a4f86', '#f08a5d', .6],
};
const GROUND = {
  winter: ['#dfeaf4', '#c4d6e6', '#f6fafd', '#8fa9bd'],
  spring: ['#7fb36a', '#5f9a55', '#98c97a', '#4f8a4c'],
  summer: ['#6aa757', '#4d8c47', '#86bd66', '#3f7a40'],
  autumn: ['#c29a4d', '#9d7a3c', '#d6b063', '#7a6233'],
};
let skyId = 0;
function skyScene({ hour, month, code = null, holiday = null }) {
  const id = `sk${++skyId}`;
  const snowing = code >= 71 && code <= 77 || code === 85 || code === 86, raining = code >= 51 && code <= 67 || code >= 80 && code <= 82 || code >= 95;
  const winterStart = { 11: 7.9, 0: 8, 1: 7.4 }[month] ?? 6.4, winterEnd = { 10: 16.6, 11: 16.3, 0: 16.8, 1: 17.7 }[month] ?? (month > 3 && month < 9 ? 20.8 : 18.8);
  const t = hour < winterStart - .7 || hour > winterEnd + .7 ? 'night' : hour < winterStart + .9 ? 'dawn' : hour > winterEnd - .9 ? 'dusk' : raining || snowing || code === 3 || (code >= 45 && code <= 48) ? 'grey' : 'day';
  const season = /Weihnacht|Winter|Halbjahr/.test(holiday || '') || snowing || month === 11 || month < 2 ? 'winter' : month < 5 ? 'spring' : month < 8 ? 'summer' : 'autumn';
  const beach = holiday === 'Sommerferien';
  const [top, mid, low, light] = SKIES[t], g = GROUND[season], night = t === 'night', lit = night || t === 'dusk' || t === 'dawn';
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; // fester Zufall, damit alles an seinem Platz bleibt
  const stars = night ? Array.from({ length: 42 }, () => `<circle cx="${(rnd() * 800).toFixed(0)}" cy="${(rnd() * 190).toFixed(0)}" r="${(.6 + rnd() * 1.1).toFixed(1)}" opacity="${(.35 + rnd() * .6).toFixed(2)}"/>`).join('') : '';
  const cloud = (x, y, s, o, dur) => `<g class="sky-cloud" style="--d:${dur}s" opacity="${o}"><g transform="translate(${x} ${y}) scale(${s})" filter="url(#${id}b)"><ellipse cx="0" cy="12" rx="78" ry="17"/><circle cx="-34" cy="0" r="23"/><circle cx="2" cy="-13" r="32"/><circle cx="38" cy="0" r="22"/></g></g>`;
  const fir = (x, y, s) => { const snow = season === 'winter'; const c = snow ? '#3f6a62' : '#2f6b4a';
    const tier = (yy, w, h) => `<path d="M0 ${yy - h} L${w} ${yy} Q0 ${yy + 7} ${-w} ${yy}Z" fill="${c}"/><path d="M0 ${yy - h} L${w} ${yy} Q${w * .4} ${yy + 5} ${w * .15} ${yy + 4}Z" fill="#000" opacity=".16"/>${snow ? `<path d="M0 ${yy - h} L${w * .62} ${yy - h * .38} Q${w * .3} ${yy - h * .3} ${w * .12} ${yy - h * .44} Q${-w * .2} ${yy - h * .25} ${-w * .55} ${yy - h * .43}Z" fill="#fff" opacity=".93"/>` : ''}`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-4" width="8" height="14" fill="#5b4334"/>${tier(0, 32, 40)}${tier(-22, 26, 36)}${tier(-42, 19, 32)}</g>`; };
  const leaf = { spring: ['#8cc46a', '#6eab55'], summer: ['#5fa04c', '#46853d'], autumn: ['#d98436', '#b9622a'], winter: ['#dbe7f0', '#c1d2df'] }[season];
  const tree = (x, y, s) => season === 'winter' ? fir(x, y, s) : `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 8 L-3 -34 L4 -34 L6 8Z" fill="#6b4a35"/><circle cx="-15" cy="-48" r="21" fill="${leaf[1]}"/><circle cx="16" cy="-46" r="20" fill="${leaf[1]}"/><circle cx="0" cy="-62" r="25" fill="${leaf[0]}"/><circle cx="-8" cy="-70" r="11" fill="#fff" opacity=".13"/></g>`;
  const win = lit ? '#ffd98a' : '#7fa3c0';
  const windows = (x0, y0, nx, ny, dx, dy, w, h) => Array.from({ length: nx * ny }, (_, i) => `<rect x="${x0 + (i % nx) * dx}" y="${y0 + Math.floor(i / nx) * dy}" width="${w}" height="${h}" rx="1.5" fill="${lit && (i * 7) % 5 === 0 ? '#62708f' : win}"/>`).join('');
  const roof = season === 'winter' ? '#eef4f9' : '#a4493d';
  const school = `<g transform="translate(560 262)"><rect x="-78" y="-52" width="156" height="60" fill="#e9d9c4"/><rect x="0" y="-52" width="78" height="60" fill="#000" opacity=".06"/><path d="M-86 -52 L-70 -72 L70 -72 L86 -52Z" fill="${roof}"/>
    <rect x="-20" y="-78" width="40" height="86" fill="#f2e6d5"/><path d="M-26 -78 L0 -102 L26 -78Z" fill="${roof}"/><circle cx="0" cy="-62" r="8" fill="#fff" stroke="#8a6f57" stroke-width="2"/><path d="M0 -62 V-67 M0 -62 H4" stroke="#4a3a2e" stroke-width="1.6" stroke-linecap="round"/>
    ${windows(-68, -42, 3, 2, 16, 24, 10, 14)}${windows(27, -42, 3, 2, 16, 24, 10, 14)}<rect x="-8" y="-14" width="16" height="22" rx="8" fill="#7a5540"/><rect x="-8" y="-4" width="16" height="12" fill="#7a5540"/></g>`;
  const cabin = `<g transform="translate(566 262)"><rect x="-46" y="-36" width="92" height="44" fill="#8a5c3f"/><path d="M-46 -26 H46 M-46 -16 H46 M-46 -6 H46" stroke="#000" opacity=".16" stroke-width="2"/><path d="M-60 -32 L0 -82 L60 -32 L50 -30 L0 -70 L-50 -30Z" fill="#f4f8fb"/><path d="M-46 -34 L0 -70 L46 -34Z" fill="#7a4f36"/><rect x="24" y="-80" width="11" height="26" fill="#6d5548"/><rect x="22" y="-84" width="15" height="6" fill="#fff"/>
    <g class="sky-smoke" fill="#fff"><circle cx="30" cy="-94" r="6" opacity=".35"/><circle cx="36" cy="-108" r="8" opacity=".24"/><circle cx="46" cy="-124" r="11" opacity=".14"/></g><rect x="-32" y="-22" width="20" height="17" rx="2" fill="#ffd98a"/><path d="M-22 -22 V-5 M-32 -14 H-12" stroke="#6d472f" stroke-width="2"/><rect x="8" y="-24" width="19" height="32" rx="2" fill="#5c3a27"/></g>`;
  const land = beach
    ? `<rect x="0" y="236" width="800" height="70" fill="#1d7fa8"/><rect x="0" y="236" width="800" height="26" fill="#4fb0cf" opacity=".6"/><g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55" class="sky-wave"><path d="M90 262 q18 -7 36 0 M300 254 q14 -6 28 0 M420 274 q20 -7 40 0 M640 258 q16 -6 32 0"/></g>
      <g transform="translate(300 246)"><path d="M-22 0 H24 L16 10 H-14Z" fill="#fff"/><path d="M0 -2 V-46 L24 -6Z" fill="#fff"/><path d="M-3 -4 V-36 L-18 -6Z" fill="#ff8a5c"/></g>
      <path d="M0 312 Q180 276 420 300 T800 284 V400 H0Z" fill="#f0d9a8"/><path d="M0 312 Q180 276 420 300 T800 284 V294 Q600 304 420 310 T0 322Z" fill="#fff" opacity=".55"/>
      <g transform="translate(596 316)"><path d="M0 0 Q-10 -60 14 -118" stroke="#8a623f" stroke-width="11" fill="none" stroke-linecap="round"/><g fill="#2f8f5b"><path d="M14 -118 Q-34 -140 -62 -98 Q-24 -116 14 -118Z"/><path d="M14 -118 Q62 -146 92 -104 Q52 -118 14 -118Z"/><path d="M14 -118 Q-4 -166 -48 -158 Q-14 -144 14 -118Z"/><path d="M14 -118 Q36 -164 78 -152 Q40 -140 14 -118Z"/></g><circle cx="10" cy="-110" r="6" fill="#6d472f"/><circle cx="21" cy="-109" r="6" fill="#7d553a"/></g>
      <g transform="translate(690 318)"><path d="M0 14 V-52" stroke="#f7f3ea" stroke-width="4"/><path d="M-46 -40 Q0 -88 46 -40Z" fill="#ff6f59"/><path d="M-16 -40 Q0 -88 16 -40Z" fill="#fff"/></g>`
    : `<path d="M0 236 Q110 190 240 222 T470 206 T800 214 V400 H0Z" fill="${g[3]}" opacity=".7"/><path d="M0 262 Q160 222 330 252 T640 244 T800 238 V400 H0Z" fill="${g[1]}"/>
      ${fir(60, 262, .55)}${fir(92, 258, .7)}${fir(128, 258, .5)}${tree(360, 262, .5)}${tree(700, 256, .62)}
      <path d="M0 296 Q200 250 430 272 T800 262 V400 H0Z" fill="${g[0]}"/><path d="M0 296 Q200 250 430 272 T800 262 V270 Q620 276 430 282 T0 308Z" fill="${g[2]}" opacity=".8"/>
      ${holiday ? cabin : school}${tree(455, 282, .72)}${tree(672, 282, .88)}${fir(730, 284, 1)}
      <path d="M560 270 Q540 300 470 330 T420 400 H560 Q560 340 590 300 T576 270Z" fill="${season === 'winter' ? '#fff' : '#e3d3b4'}" opacity=".65"/>
      ${season === 'spring' ? Array.from({ length: 22 }, () => `<circle cx="${(rnd() * 800).toFixed(0)}" cy="${(312 + rnd() * 60).toFixed(0)}" r="3" fill="${['#ffd84d', '#fff', '#f08cae'][Math.floor(rnd() * 3)]}"/>`).join('') : ''}`;
  const fall = (snowing || (holiday && season === 'winter')) ? 'snow' : raining ? 'rain' : season === 'autumn' && holiday ? 'leaves' : '';
  const drops = !fall ? '' : `<g class="sky-fall ${fall}">${Array.from({ length: fall === 'leaves' ? 12 : 34 }, () => { const x = (rnd() * 800).toFixed(0), dl = (-rnd() * 9).toFixed(1), du = (fall === 'rain' ? .8 + rnd() * .5 : 6 + rnd() * 6).toFixed(1); const st = `style="animation-delay:${dl}s;animation-duration:${du}s"`;
    return fall === 'snow' ? `<circle ${st} cx="${x}" cy="-8" r="${(1.6 + rnd() * 2.6).toFixed(1)}" fill="#fff" opacity=".9"/>` : fall === 'rain' ? `<path ${st} d="M${x} -20 l-3 16" stroke="#dbe9f5" stroke-width="1.6" opacity=".6"/>` : `<path ${st} d="M${x} -10 q8 -8 14 0 q-6 8 -14 0" fill="${['#d98436', '#c9542f', '#e2b04a'][Math.floor(rnd() * 3)]}"/>`; }).join('')}</g>`;
  const sun = night ? `<circle cx="640" cy="78" r="60" fill="url(#${id}m)"/><circle cx="640" cy="78" r="23" fill="#f5f1de"/><g fill="#d6d0b8" opacity=".7"><circle cx="633" cy="72" r="5"/><circle cx="647" cy="84" r="3.6"/><circle cx="645" cy="68" r="2.4"/></g>`
    : t === 'grey' ? '' : (() => { const p = Math.min(1, Math.max(0, (hour - winterStart) / (winterEnd - winterStart))), x = 430 + p * 300, y = 205 - Math.sin(p * Math.PI) * 135; return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="120" fill="url(#${id}m)"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="25" fill="#fff6d8"/>`; })();
  const cl = t === 'grey' ? 1 : code === 0 ? 0 : .8;
  return `<svg class="sky" viewBox="0 0 800 400" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs>
    <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".42" stop-color="${mid}"/><stop offset=".72" stop-color="${low}"/></linearGradient>
    <radialGradient id="${id}m"><stop offset="0" stop-color="#fff3cf" stop-opacity="${night ? .4 : .75}"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}t" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#0a1230" stop-opacity=".5"/><stop offset=".75" stop-color="#0a1230" stop-opacity="0"/></linearGradient>
    <filter id="${id}b" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="5"/></filter></defs>
    <rect width="800" height="400" fill="url(#${id}s)"/><g fill="#fff">${stars}</g>${sun}
    <g fill="${night ? '#5a689a' : t === 'grey' ? '#dfe6ec' : t === 'day' ? '#fff' : '#f7d3c8'}">${cl ? cloud(470, 74, .95, .8 * cl, 60) + cloud(700, 128, .7, .7 * cl, 80) + (t === 'grey' ? cloud(330, 110, 1.2, .8, 70) + cloud(600, 60, 1.3, .7, 90) : '') : ''}</g>
    ${land}<rect width="800" height="400" y="200" fill="#0a1230" opacity="${((1 - light) * .75).toFixed(2)}"/>${lit && !beach ? `<ellipse cx="562" cy="246" rx="95" ry="44" fill="url(#${id}m)" opacity=".5"/>` : ''}
    ${drops}<rect width="800" height="400" fill="url(#${id}t)"/></svg>`;
}

/* ---------- Kopfkarte ---------- */
// Was ist gerade los? Liefert Überschrift, Text, Restzeit und Fortschritt
function dayStatus(now) {
  const mins = nowMinutes(), ds = iso(now), wd = weekdayIndex(now);
  const hol = holidayOn(ds);
  const firstOf = (d) => { const l = lessonsOfDay(weekdayIndex(d), weekOf(d)).find((x) => changeOf(iso(d), x)?.type !== 'ausfall'); return l && { l, start: lessonTimes(l).start, s: l.cell.subject }; };
  const nd = nextSchoolDay(now), first = firstOf(nd);
  const start = first ? `${dayName(nd)} geht es um ${first.start} Uhr mit ${first.s} los.` : '';
  if (hol) {
    const total = daysBetween(hol.start, hol.end) + 1, day = daysBetween(hol.start, ds) + 1, left = total - day + 1;
    return { hol, k: 'Ferien', v: hol.name, d: left === 1 ? 'Heute ist der letzte Ferientag.' : `Erster Schultag: ${nd.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}`, big: left, unit: left === 1 ? 'Tag frei' : 'Tage frei', pct: day / total, foot: [`Tag ${day} von ${total}`, `${Math.round(day / total * 100)} %`], color: 'var(--green)', icon: hol.name === 'Sommerferien' ? 'palmtree' : /Weih|Wint/.test(hol.name) ? 'snowflake' : 'tent' };
  }
  const lessons = wd < state.settings.days ? lessonsOfDay(wd, weekOf(now)) : [];
  const held = lessons.filter((l) => changeOf(ds, l)?.type !== 'ausfall');
  if (!held.length) return { k: wd > 4 ? 'Wochenende' : 'Heute', v: lessons.length ? 'Alles fällt aus' : wd > 4 ? 'Schulfrei' : Object.keys(state.timetable).length ? 'Kein Unterricht' : 'Dein Stundenplan fehlt noch', d: start || (Object.keys(state.timetable).length ? 'Genieß den Tag!' : 'Trag ihn einmal ein, dann siehst du hier immer, was als Nächstes kommt.'), icon: wd > 4 ? 'coffee' : 'calendar-days', color: 'var(--orange)', setup: !Object.keys(state.timetable).length };
  const subj = (l) => { const c = changeOf(ds, l); return (c?.type === 'vertretung' && c.subject) || l.cell.subject; };
  const room = (l) => { const c = changeOf(ds, l); const r = (c?.type === 'vertretung' && c.room) || l.cell.room; return r && (/^(raum|halle)/i.test(r) ? r : `Raum ${r}`); };
  const T = (l) => { const t = lessonTimes(l); return [toMinutes(t.start), toMinutes(t.end), t.start, t.end]; };
  const cur = held.find((l) => { const [a, b] = T(l); return mins >= a && mins < b; });
  const next = held.find((l) => T(l)[0] > mins);
  const then = next && `Danach ${subj(next)} um ${T(next)[2]}`;
  if (cur) {
    const [a, b, , end] = T(cur), parts = lessonParts(cur), inPart = parts.find((p) => mins >= toMinutes(p.start) && mins < toMinutes(p.end));
    if (!inPart) { const p = parts.find((x) => toMinutes(x.start) > mins), left = toMinutes(p.start) - mins; return { k: 'Pause', v: subj(cur), d: `Weiter um ${p.start} Uhr`, big: left, unit: 'Min. Pause', color: 'var(--orange)', icon: 'coffee' }; }
    const left = parts.reduce((n, p) => n + Math.max(0, toMinutes(p.end) - Math.max(mins, toMinutes(p.start))), 0); // Pausen im Block zählen nicht
    return { k: 'Jetzt', v: subj(cur), d: [room(cur), `bis ${end} Uhr`].filter(Boolean).join(' · '), big: left, unit: 'Min.', pct: (mins - a) / (b - a), foot: [then || 'Letzte Stunde für heute'], color: subjectColor(subj(cur)), icon: subjectIcon(subj(cur)) };
  }
  if (next) {
    const [a, , s] = T(next), left = a - mins, running = held.some((l) => T(l)[1] <= mins);
    return { k: running ? 'Pause' : 'Erste Stunde', v: subj(next), d: [`um ${s} Uhr`, room(next)].filter(Boolean).join(' · '), big: left < 100 ? left : Math.floor(left / 60), unit: left < 100 ? 'Min.' : 'Std.', color: subjectColor(subj(next)), icon: subjectIcon(subj(next)) };
  }
  const nh = holidayOn(iso(addDays(now, 1)));
  return { k: 'Geschafft', v: nh ? `Ab morgen ${nh.name}!` : 'Schluss für heute', d: nh ? `Frei bis ${formatDate(nh.end, false)}` : start || 'Zeit für dich.', icon: nh ? 'party-popper' : 'check-check', color: 'var(--green)' };
}
function renderHero(now) {
  const h = now.getHours(), name = state.profile?.name, week = weekOf(now), hol = holidayOn(iso(now));
  const greet = h < 5 ? 'Noch wach' : h < 11 ? 'Guten Morgen' : h < 17 ? 'Hallo' : 'Guten Abend';
  const wx = weatherNow();
  loadWeather();
  const s = dayStatus(now);
  const box = $('#today-hero');
  // Himmel nur neu zeichnen, wenn sich etwas ändert, sonst springen die Wolken
  const key = [h, now.getMonth(), wx?.code, hol?.name].join('|');
  let sky = $('.sky-wrap', box);
  if (!sky || sky.dataset.key !== key) { sky = el('div', { class: 'sky-wrap', 'data-key': key }); sky.innerHTML = skyScene({ hour: h + now.getMinutes() / 60, month: now.getMonth(), code: wx?.code ?? null, holiday: hol?.name }); }
  const text = el('div', { class: 'td-hello' },
    el('p', {}, now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }) + (week ? ` · ${week}-Woche` : '')),
    el('h2', {}, `${greet}${name ? `, ${name}` : ''}`),
    wx && el('p', { class: 'td-wx', title: `Wetter in ${wx.place}` }, uiIcon(wx.ui), el('b', {}, `${wx.temp}°`), ` ${wx.text}`, el('span', {}, `${wx.min}° bis ${wx.max}°${wx.rain >= 60 ? ' · Regenjacke mitnehmen' : ''}`)));
  const panel = el('div', { class: 'td-now', style: `--c:${s.color}` },
    el('div', { class: 'td-now-row' }, uiTile(s.icon, s.color, 'big'),
      el('div', { class: 'td-now-t' }, el('span', {}, s.k), el('b', {}, s.v), el('small', {}, s.d)),
      s.big != null && el('div', { class: 'td-now-n' }, el('b', { class: 'ui-num' }, s.big), el('span', {}, s.unit))),
    s.pct != null && el('div', { class: 'ui-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(s.pct * 100)) }, el('i', { style: `width:${Math.max(3, s.pct * 100)}%` })),
    s.foot && el('div', { class: 'td-now-foot' }, s.foot.map((f) => el('span', {}, f))),
    s.setup && el('button', { class: 'btn primary', onclick: () => showView('timetable') }, 'Stundenplan eintragen'));
  box.replaceChildren(el('div', { class: 'td-sky' }, sky, text), panel);
}

/* ---------- Schnellzugriff und Zahlen ---------- */
function renderTiles() {
  const now = new Date();
  const quick = [['notebook-pen', 'Aufgabe', 'var(--blue)', () => openHomework()], ['file-text', 'Test', 'var(--orange)', () => openEvent()], ['timer', 'Fokus', 'var(--purple)', () => openFocusPicker()], ['layers', 'Karten', 'var(--mint)', () => showView('cards')]];
  $('#today-quick').replaceChildren(...quick.map(([ic, t, c, go]) => el('button', { class: 'td-quick', onclick: go }, uiTile(ic, c, 'big'), el('span', {}, t))));
  const open = state.homework.filter((x) => !x.done && x.due >= todayIso());
  const nd = nextSchoolDay(now), soon = open.filter((x) => x.due <= iso(nd)).length;
  const nextTest = state.events.filter((e) => e.date >= todayIso() && ['test', 'klassenarbeit', 'klausur', 'referat'].includes(e.type)).sort((a, b) => a.date.localeCompare(b.date))[0];
  const due = state.decks.reduce((n, d) => n + dueCards(d).length, 0), st = streak(), lv = levelInfo(state.rewards.total);
  const tDays = nextTest ? daysBetween(todayIso(), nextTest.date) : null;
  const tile = (ic, c, big, label, sub, go) => el('button', { class: 'td-stat', style: `--c:${c}`, onclick: go },
    el('span', { class: 'td-stat-top' }, uiIcon(ic), el('b', { class: 'ui-num' }, big)), el('span', { class: 'td-stat-l' }, label), el('small', {}, sub));
  $('#today-tiles').replaceChildren(
    tile('notebook-pen', 'var(--blue)', open.length, open.length === 1 ? 'Aufgabe offen' : 'Aufgaben offen', soon ? `${soon} bis ${dayWhen(nd)}` : 'Nichts Dringendes', () => showView('homework')),
    tile('file-text', 'var(--orange)', nextTest ? (tDays || '!') : 0, !nextTest ? 'Tests' : tDays === 0 ? 'Test heute' : tDays === 1 ? 'Tag bis zum Test' : 'Tage bis zum Test', nextTest ? nextTest.subject || nextTest.title : 'Keiner eingetragen', () => (nextTest ? viewTest(nextTest) : openEvent())),
    tile('layers', 'var(--mint)', due, due === 1 ? 'Karte fällig' : 'Karten fällig', due ? 'Jetzt lernen' : 'Alles gelernt', () => showView('cards')),
    tile('flame', 'var(--red)', st, st === 1 ? 'Tag in Folge' : 'Tage in Folge', `Level ${lv.level}, ${lv.name}`, () => showView('rewards')));
}

/* ---------- Eine Hausaufgabe zum Abhaken ---------- */
function miniHomework(h, showSubject = false) {
  return el('li', { class: `mini-hw clickable ${h.done ? 'done' : ''}`, onclick: () => openHomework(h) },
    el('button', { class: `check small ${h.done ? 'on' : ''}`, 'aria-label': h.done ? 'Als offen markieren' : 'Als erledigt markieren', onclick: (e) => { e.stopPropagation(); toggleHomework(h.id); } }, h.done ? '✓' : ''),
    el('div', { class: 'main' },
      showSubject && el('span', { class: 'hw-subject', style: `color:color-mix(in srgb, ${subjectColor(h.subject)} 80%, var(--text))` }, h.subject || 'Ohne Fach'),
      el('span', { class: 'title' }, h.text || '(ohne Text)')));
}

/* ---------- Der Schultag als Zeitleiste ---------- */
function lessonRow(l, date, isToday, mins) {
  const t = lessonTimes(l), subject = l.cell.subject, ch = changeOf(date, l);
  const a = toMinutes(t.start), b = toMinutes(t.end), off = ch?.type === 'ausfall';
  const isNow = isToday && mins >= a && mins < b && !off, past = isToday && mins >= b;
  const newSubj = ch?.type === 'vertretung' && ch.subject && !sameSubject(ch.subject, subject) ? ch.subject : null;
  const shown = newSubj || subject, room = (ch?.type === 'vertretung' && ch.room) || l.cell.room, teacher = (ch?.type === 'vertretung' && ch.teacher) || l.cell.teacher;
  const hw = state.homework.filter((h) => h.due === date && sameSubject(h.subject, subject));
  return el('li', { class: `tl ${isNow ? 'now' : ''} ${past ? 'past' : ''} ${off ? 'off' : ''}`, style: `--c:${subjectColor(shown)}` },
    el('div', { class: 'tl-time' }, el('b', {}, t.start), el('span', {}, t.end)),
    el('div', { class: 'tl-card' },
      el('button', { class: 'tl-main', 'aria-label': `${shown}, ${t.start} bis ${t.end}. Ausfall oder Vertretung eintragen`, onclick: () => openChange(l, date) },
        uiTile(subjectIcon(shown), subjectColor(shown)),
        el('span', { class: 'tl-t' }, el('b', {}, shown, newSubj && el('s', {}, subject)), el('small', {}, [room, teacher].filter(Boolean).join(' · ') || `${lessonLabel(l)} Stunde`)),
        off && el('span', { class: 'ui-chip', style: '--c:var(--red)' }, 'Fällt aus'), ch?.type === 'vertretung' && el('span', { class: 'ui-chip', style: '--c:var(--orange)' }, 'Vertretung')),
      el('button', { class: 'tl-add', 'aria-label': `Hausaufgabe für ${subject} eintragen`, title: 'Hausaufgabe eintragen', onclick: () => openHomework(null, { subject, due: nextLessonDate(subject, parseIso(date)) || iso(addDays(parseIso(date), 1)) }) }, uiIcon('plus')),
      isNow && el('div', { class: 'ui-bar tl-bar' }, el('i', { style: `width:${(mins - a) / (b - a) * 100}%` })),
      ch?.note && el('p', { class: 'tl-note' }, ch.note),
      hw.length > 0 && el('ul', { class: 'tl-hw' }, hw.map((h) => miniHomework(h)))));
}
function renderToday() {
  const now = new Date(), mins = nowMinutes();
  renderHero(now); renderTiles(); renderUserGoal();
  // Nach Schulschluss, am Wochenende und in den Ferien zählt der nächste Schultag
  let day1 = new Date(now);
  const lastEnd = lastLessonEnd(weekdayIndex(day1), weekOf(day1));
  if (weekdayIndex(day1) >= state.settings.days || holidayOn(iso(now)) || (lastEnd !== null && mins > lastEnd)) day1 = nextSchoolDay(now);
  const d1 = iso(day1), isToday = d1 === iso(now), hasPlan = Object.keys(state.timetable).length > 0;
  const packDay = isToday ? nextSchoolDay(now) : day1, d2 = iso(packDay);
  const w1 = weekOf(day1), lessons = lessonsOfDay(weekdayIndex(day1), w1), far = daysBetween(iso(now), d1) > 3;

  /* Schultag */
  const rows = [];
  lessons.forEach((l, i) => {
    const prev = lessons[i - 1];
    if (prev) { const gap = toMinutes(lessonTimes(l).start) - toMinutes(lessonTimes(prev).end); if (gap >= 15) rows.push(el('li', { class: 'tl-gap' }, el('span', {}, gap >= 60 ? 'Freistunde' : 'Pause'), el('small', {}, `${gap} Min.`))); }
    rows.push(lessonRow(l, d1, isToday, mins));
  });
  const extra = state.homework.filter((h) => h.due === d1 && !lessons.some((l) => sameSubject(l.cell.subject, h.subject)));
  const dayTitle = isToday ? 'Dein Schultag' : far ? `Erster Schultag, ${formatDate(d1, false)}` : `${dayName(day1)}`;
  $('#today-day').replaceChildren(el('div', { class: 'card td-day' },
    el('div', { class: 'ui-head' }, el('h2', {}, dayTitle), el('span', { class: 'muted small' }, [lessons.length && `${lessonTimes(lessons[0]).start} bis ${lessonTimes(lessons[lessons.length - 1]).end}`, w1 && `${w1}-Woche`].filter(Boolean).join(' · '))),
    el('div', { class: 'test-list' }, state.events.filter((e) => e.date === d1).map((e) => testItem(e))),
    rows.length ? el('ul', { class: 'tl-list' }, rows)
      : el('div', { class: 'td-empty' }, uiTile('calendar-days', 'var(--gray)', 'big'), el('p', {}, hasPlan ? `Für ${dayWhen(day1)} ist kein Unterricht eingetragen.` : 'Trag deinen Stundenplan ein, dann steht hier dein ganzer Tag.'), el('button', { class: 'btn', onclick: () => showView('timetable') }, 'Zum Stundenplan')),
    extra.length > 0 && el('div', {}, el('h3', { class: 'mini' }, 'Weitere Aufgaben'), el('ul', { class: 'list compact' }, extra.map((h) => miniHomework(h, true)))),
    rows.length > 0 && el('p', { class: 'td-hint' }, 'Tippe auf eine Stunde, um Ausfall oder Vertretung einzutragen.')));

  /* Schulranzen, Aufgaben für den nächsten Schultag, Überfälliges */
  $('#today-pack').replaceChildren(packCard(packDay));
  const overdue = state.homework.filter((h) => !h.done && h.due < todayIso()).sort((a, b) => a.due.localeCompare(b.due));
  const hw2 = d2 === d1 ? [] : state.homework.filter((h) => h.due === d2).sort((a, b) => Number(a.done) - Number(b.done));
  $('#today-hw').replaceChildren(...(overdue.length || hw2.length ? [el('div', { class: 'card' },
    el('div', { class: 'ui-head' }, el('h2', {}, 'Aufgaben'), el('button', { class: 'btn small-btn', onclick: () => showView('homework') }, 'Alle')),
    overdue.length > 0 && el('h3', { class: 'mini danger-title' }, 'Überfällig'), overdue.length > 0 && el('ul', { class: 'list compact' }, overdue.map((h) => miniHomework(h, true))),
    hw2.length > 0 && el('h3', { class: 'mini' }, `Für ${dayWhen(packDay)}`), hw2.length > 0 && el('ul', { class: 'list compact' }, hw2.map((h) => miniHomework(h, true))))] : []));

  renderTodayTests();
  $('#today-quests').replaceChildren(questsCard(true));
  $('#today-week').replaceChildren(weekCard());
  $('#today-quote').replaceChildren(el('blockquote', { class: 'td-quote' }, `„${dailyQuote(now)}“`));
}

/* ---------- Tests mit Lernplan ---------- */
let openPlan = null; // welcher Lernplan aufgeklappt ist
function renderTodayTests() {
  const tests = state.events.filter((e) => e.date >= todayIso()).sort((a, b) => a.date.localeCompare(b.date));
  const limit = iso(addDays(new Date(), 21));
  const plans = new Map(tests.filter((e) => PLAN_TYPES.includes(e.type) && e.date > todayIso() && e.date <= limit).map((e) => [e.id, studyPlan(e)]).filter(([, p]) => p));
  if (openPlan === null || (openPlan && !plans.has(openPlan))) openPlan = [...plans.keys()][0] || null;
  $('#today-testlist').replaceChildren(el('div', { class: 'card td-tests' },
    el('div', { class: 'ui-head' }, el('h2', {}, 'Tests und Lernplan'), el('button', { class: 'btn small-btn', onclick: () => openEvent() }, uiIcon('plus'), ' Test')),
    !tests.length && el('p', { class: 'muted' }, 'Trag deinen nächsten Test ein, dann bekommst du einen Lernplan für jeden Tag davor.'),
    ...tests.slice(0, 8).map((e) => {
      const n = daysBetween(todayIso(), e.date), plan = plans.get(e.id), on = plan && openPlan === e.id;
      return el('div', { class: `tp ${on ? 'open' : ''}`, style: `--c:${subjectColor(e.subject)}` },
        el('button', { class: 'tp-head', 'aria-expanded': plan ? String(!!on) : null, onclick: () => { if (!plan) return viewTest(e); openPlan = on ? '' : e.id; renderTodayTests(); } },
          el('span', { class: 'tp-n' }, el('b', {}, n || '!'), el('i', {}, n === 0 ? 'heute' : n === 1 ? 'Tag' : 'Tage')),
          el('span', { class: 'ui-row-t' }, el('b', {}, e.subject || e.title || 'Test'), el('small', {}, `${EVENT_TYPES[e.type] || 'Test'} · ${formatDate(e.date)}`)),
          el('span', { class: 'ui-chev' }, uiIcon(plan ? 'chevron-down' : 'chevron-right'))),
        on && planBody(e, plan));
    })));
}
function planBody(e, plan) {
  e.learned = Array.isArray(e.learned) ? e.learned : [];
  const today = todayIso(), day = plan.days[plan.todayIdx], done = e.learned.includes(today);
  const deck = state.decks.find((d) => sameSubject(d.subject, e.subject) && d.cards.length);
  return el('div', { class: 'tp-body' },
    el('div', { class: 'plan-days' }, plan.days.map((d) => el('span', { class: `pd ${d.date === today ? 'today' : ''} ${e.learned.includes(d.date) ? 'done' : ''} ${d.date < today && !e.learned.includes(d.date) ? 'missed' : ''}`, title: `${formatDate(d.date, false)}: ${d.topics.join(', ') || 'frei'}` },
      el('i', {}, DAY_SHORT[weekdayIndex(parseIso(d.date))]), el('span', {}, e.learned.includes(d.date) ? '✓' : d.topics.length ? '•' : '–')))),
    el('p', { class: 'tp-today' }, el('b', {}, 'Heute: '), day?.topics.length ? day.topics.join(', ') : 'Nichts geplant. Wer mag, wiederholt kurz.'),
    el('div', { class: 'tp-act' },
      el('button', { class: `btn small-btn ${done ? '' : 'primary'}`, disabled: done, onclick: () => { e.learned.push(today); track('plan'); save(); earn(5, 'Für den Test gelernt', 'plan'); render(); } }, done ? 'Heute gelernt ✓' : 'Heute gelernt'),
      deck && el('button', { class: 'btn small-btn', onclick: () => startQuiz(deck) }, 'Quiz'),
      el('button', { class: 'btn small-btn', onclick: () => viewTest(e) }, 'Themen')));
}

/* ---------- Schulranzen: antippen, und es wandert in die Tasche ---------- */
function packItems(date, subjects) {
  const items = [];
  subjects.forEach((s) => {
    if (!/^(sport|schwimm)/i.test(s)) items.push({ key: `s:${s}`, subject: s, text: s, book: true });
    const own = state.subjects[s]?.bring;
    splitBring(own != null && own !== '' ? own : bringDefault(s)).forEach((t) => items.push({ key: `b:${s}:${t.toLowerCase()}`, subject: s, text: t, icon: bringSymbol(t) }));
  });
  state.homework.filter((h) => h.due === date).forEach((h) => items.push({ key: `h:${h.id}`, subject: h.subject, text: h.kind === 'vortrag' ? `Vortrag ${h.subject}` : `Aufgabe ${h.subject}`, icon: h.kind === 'vortrag' ? 'megaphone' : 'file-text' }));
  state.events.filter((e) => e.date === date).forEach((e) => items.push({ key: `e:${e.id}`, subject: e.subject, text: `Stifte für ${e.subject || 'den Test'}`, icon: 'pencil-ruler' }));
  (state.pack?.[date]?.extra || []).forEach((t, i) => items.push({ key: `x:${i}:${t}`, text: t, extra: i, icon: bringSymbol(t) }));
  return items;
}
function bringSymbol(t) {
  const s = t.toLowerCase();
  return (([[/sport|trikot|turn|bade/, 'shirt'], [/schuh/, 'footprints'], [/flasche|trink|wasser/, 'droplets'], [/geld|euro/, 'wallet'], [/brief|zettel|unterschrift|formular/, 'file-text'], [/zirkel|geodrei|lineal/, 'pencil-ruler'], [/pinsel|farb|mal/, 'paintbrush'], [/schere/, 'scissors'], [/atlas|karte/, 'map'], [/rechner/, 'calculator'], [/laptop|ipad|tablet/, 'laptop'], [/brot|essen|obst/, 'apple'], [/schlüssel/, 'key'], [/flöte|gitarre|noten|instrument/, 'music'], [/handtuch/, 'waves']].find(([re]) => re.test(s))) || [0, 'package'])[1];
}
const BAG_SVG = `<svg viewBox="0 0 200 210" class="bag-svg" aria-hidden="true"><defs>
  <linearGradient id="bgA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f4f86"/><stop offset=".35" stop-color="#4a72b4"/><stop offset=".75" stop-color="#3c62a1"/><stop offset="1" stop-color="#28457a"/></linearGradient>
  <linearGradient id="bgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5580c4"/><stop offset="1" stop-color="#365a96"/></linearGradient></defs>
  <ellipse cx="100" cy="203" rx="72" ry="6" fill="#000" opacity=".12"/>
  <path d="M80 40 Q80 14 100 14 Q120 14 120 40" fill="none" stroke="#223a66" stroke-width="8" stroke-linecap="round"/>
  <path class="bag-in" d="M40 66 Q42 40 100 40 Q158 40 160 66 Z" fill="#1a2c4f"/>
  <g class="bag-books"></g>
  <path d="M30 78 Q30 62 48 62 H152 Q170 62 170 78 V176 Q170 200 146 200 H54 Q30 200 30 176Z" fill="url(#bgA)"/>
  <path d="M30 78 Q30 62 48 62 H152 Q170 62 170 78 V84 H30Z" fill="#000" opacity=".12"/>
  <path d="M22 108 Q14 110 14 122 V170 Q14 182 30 184 V104Z" fill="#28457a"/><path d="M178 108 Q186 110 186 122 V170 Q186 182 170 184 V104Z" fill="#223c6c"/>
  <path d="M50 126 Q50 116 60 116 H140 Q150 116 150 126 V178 Q150 190 138 190 H62 Q50 190 50 178Z" fill="url(#bgB)"/><path d="M50 134 H150" stroke="#1f3661" stroke-width="3"/><path d="M50 131 H150" stroke="#86a8dd" stroke-width="1" opacity=".7"/>
  <rect x="94" y="131" width="12" height="17" rx="4" fill="#d8dee9"/><rect x="97" y="134" width="6" height="8" rx="2" fill="#8f9bb0"/>
  <path d="M58 180 H142" stroke="#e8edf6" stroke-width="5" opacity=".75" stroke-linecap="round"/>
  <path d="M56 72 V108 M144 72 V108" stroke="#1f3661" stroke-width="9" stroke-linecap="round"/><rect x="49" y="92" width="14" height="10" rx="2.5" fill="#d8dee9"/><rect x="137" y="92" width="14" height="10" rx="2.5" fill="#d8dee9"/>
  <g class="bag-flap"><path d="M32 74 Q32 34 100 34 Q168 34 168 74 V96 Q168 106 156 106 H44 Q32 106 32 96Z" fill="url(#bgB)"/><path d="M40 98 H160" stroke="#fff" stroke-width="1.4" stroke-dasharray="5 4" opacity=".45"/><circle cx="100" cy="74" r="16" fill="#34c759"/><path d="M92 74 l6 6 l11 -12" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
let packEdit = false;
function packCard(day) {
  const date = iso(day), subjects = effectiveSubjects(lessonsOfDay(weekdayIndex(day), weekOf(day)), date), wait = daysBetween(todayIso(), date);
  const card = el('div', { class: 'card td-pack' });
  const title = el('div', { class: 'ui-head' }, el('h2', {}, 'Schulranzen'));
  const bag = el('div', { class: 'bag3d' }); bag.innerHTML = BAG_SVG;
  if (!subjects.length || wait > 3) {
    bag.classList.add('closed', 'free');
    card.append(title, el('div', { class: 'pk-free' }, bag, el('div', {}, el('b', {}, subjects.length ? 'Der Ranzen darf zubleiben' : 'Noch nichts zu packen'),
      el('p', { class: 'muted small' }, subjects.length ? `Gepackt wird erst wieder für ${formatDate(date)}.` : Object.keys(state.timetable).length ? `Für ${dayWhen(day)} ist kein Unterricht eingetragen.` : 'Mit deinem Stundenplan weiß die App, was in den Ranzen muss.'),
      !subjects.length && el('button', { class: 'btn small-btn', onclick: () => showView('timetable') }, 'Zum Stundenplan'))));
    return card;
  }
  state.pack = state.pack || {};
  const pk = state.pack[date] || (state.pack[date] = { checked: {}, extra: [] });
  const items = packItems(date, subjects), inBag = items.filter((i) => pk.checked[i.key]), all = inBag.length === items.length;
  bag.classList.toggle('closed', all);
  // Eingepackte Bücher schauen oben aus dem Ranzen heraus
  const books = inBag.filter((i) => i.book).slice(0, 8), bw = Math.min(17, 100 / Math.max(1, books.length));
  $('.bag-books', bag).innerHTML = books.map((b, i) => { const x = 100 - books.length * bw / 2 + i * bw, y = 24 + (i * 7) % 12; return `<g><rect x="${x.toFixed(1)}" y="${y}" width="${(bw - 1.5).toFixed(1)}" height="60" rx="2" fill="${subjectColor(b.subject)}"/><rect x="${(x + 2).toFixed(1)}" y="${y + 7}" width="${(bw - 5.5).toFixed(1)}" height="2.4" fill="#fff" opacity=".75"/><rect x="${x.toFixed(1)}" y="${y}" width="2.5" height="60" fill="#fff" opacity=".18"/></g>`; }).join('');
  const finish = () => { if (state.rewards.packed[date]) return; state.rewards.packed[date] = true; earn(5, 'Ranzen gepackt', 'pack'); confetti(30); };
  const toggle = (it, node) => {
    const on = !pk.checked[it.key]; pk.checked[it.key] = on; buzz(on ? [8, 40, 12] : 6); save();
    const done = () => { if (packItems(date, subjects).every((i) => pk.checked[i.key])) finish(); render(); };
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches || !node.animate) return done();
    const a = node.getBoundingClientRect(), b = bag.getBoundingClientRect(), fly = node.cloneNode(true);
    Object.assign(fly.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, margin: 0, zIndex: 90, pointerEvents: 'none' });
    document.body.append(fly); node.classList.add('on');
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height * .25 - a.top - a.height / 2;
    fly.animate([{ transform: 'none' }, { transform: `translate(${dx * .55}px, ${dy - 46}px) scale(.8) rotate(-8deg)`, offset: .6 }, { transform: `translate(${dx}px, ${dy}px) scale(.25) rotate(6deg)`, opacity: .4 }], { duration: 380, easing: 'cubic-bezier(.4,0,.5,1)' }).onfinish = () => { fly.remove(); done(); };
  };
  title.append(el('button', { class: 'btn small-btn', 'aria-expanded': String(packEdit), onclick: () => { packEdit = !packEdit; render(); } }, packEdit ? 'Fertig' : 'Anpassen'));
  card.append(title, el('div', { class: 'pk-top' }, bag, el('div', { class: 'pk-info' },
    el('b', {}, all ? 'Alles drin!' : `Für ${dayWhen(day)}`), el('span', { class: 'muted small' }, all ? `Du bist startklar für ${dayWhen(day)}.` : 'Tippe an, was du eingepackt hast.'),
    el('div', { class: 'ui-bar', style: '--c:var(--green)' }, el('i', { style: `width:${inBag.length / items.length * 100}%` })), el('span', { class: 'pk-n' }, `${inBag.length} von ${items.length}`))));
  if (packEdit) card.append(packEditor(date, subjects, pk));
  else card.append(el('div', { class: 'pk-items' }, items.map((it) => { const on = !!pk.checked[it.key];
    return el('button', { class: `pk-it ${on ? 'on' : ''} ${it.book ? 'book' : ''}`, role: 'checkbox', 'aria-checked': String(on), style: `--c:${it.subject ? subjectColor(it.subject) : 'var(--gray)'}`, onclick: (e) => toggle(it, e.currentTarget) },
      el('span', { class: 'pk-ic' }, uiIcon(on ? 'check' : it.book ? subjectIcon(it.subject) : it.icon)), el('span', {}, it.text)); })),
    !all && el('button', { class: 'btn pk-all', onclick: () => { items.forEach((i) => { pk.checked[i.key] = true; }); finish(); save(); render(); } }, 'Alles ist schon drin'));
  return card;
}
function packEditor(date, subjects, pk) {
  const extra = el('input', { placeholder: 'Zum Beispiel Elternbrief', 'aria-label': 'Etwas nur für diesen Tag', enterkeyhint: 'done' });
  const add = () => { const v = extra.value.trim(); if (!v) return; pk.extra.push(v); save(); render(); };
  extra.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
  return el('div', { class: 'pk-edit' },
    el('p', { class: 'muted small' }, 'Was brauchst du außer Buch und Heft? Mehreres mit Komma trennen. Es steht dann jedes Mal auf der Liste.'),
    ...subjects.map((s) => el('label', { class: 'pk-erow', style: `--c:${subjectColor(s)}` }, uiTile(subjectIcon(s), subjectColor(s)), el('span', {}, s),
      el('input', { value: state.subjects[s]?.bring || bringDefault(s), placeholder: 'Nichts weiter', 'aria-label': `Was du für ${s} mitbringst`, onchange: (e) => { ensureSubject(s); state.subjects[s].bring = e.target.value.trim(); save(); } }))),
    el('h3', { class: 'mini' }, 'Nur für diesen Tag'),
    ...pk.extra.map((t, i) => el('div', { class: 'pk-erow' }, uiTile(bringSymbol(t), 'var(--gray)'), el('span', { class: 'grow' }, t), el('button', { class: 'tl-add', 'aria-label': `${t} entfernen`, onclick: () => { pk.extra.splice(i, 1); Object.keys(pk.checked).filter((k) => k.startsWith('x:')).forEach((k) => delete pk.checked[k]); save(); render(); } }, uiIcon('x')))),
    el('div', { class: 'row gap' }, extra, el('button', { class: 'btn', onclick: add }, 'Dazu')));
}

/* ---------- Ziel: 100 Nutzer, dann kommt der KI-Helfer ---------- */
// Holt die echte Anzahl der Konten (nur die Zahl) und merkt sie sich 5 Minuten.
const GOAL_USERS = 100, UC_KEY = 'schulplaner.userCount';
let ucLoading = false;
const botSvg = (p) => { const y = 150 - p * 1.4; return `<svg viewBox="0 0 130 156" aria-hidden="true"><defs><clipPath id="botC"><rect x="0" y="${y}" width="130" height="160"/></clipPath>
  <linearGradient id="botA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#dfe5f2"/><stop offset="1" stop-color="#a9b4cc"/></linearGradient>
  <symbol id="botS" viewBox="0 0 130 156"><path d="M65 22 V8" stroke="currentColor" stroke-width="4"/><circle cx="65" cy="8" r="6"/><rect x="25" y="20" width="80" height="62" rx="26"/><rect x="13" y="42" width="12" height="22" rx="6"/><rect x="105" y="42" width="12" height="22" rx="6"/><rect x="55" y="80" width="20" height="10"/><path d="M34 104 Q34 88 50 88 H80 Q96 88 96 104 V130 Q96 148 78 148 H52 Q34 148 34 130Z"/><rect x="14" y="94" width="15" height="40" rx="7.5"/><rect x="101" y="94" width="15" height="40" rx="7.5"/></symbol></defs>
  <use href="#botS" fill="#3a4566" color="#3a4566"/><g clip-path="url(#botC)"><use href="#botS" fill="url(#botA)" color="#c5cde0"/></g>
  <rect x="35" y="33" width="60" height="36" rx="17" fill="#121a33"/><g class="bot-eyes" fill="${p >= 100 ? '#5ef0b0' : '#6fd3ff'}" opacity="${(.35 + p / 160).toFixed(2)}"><rect x="47" y="44" width="9" height="14" rx="4.5"/><rect x="74" y="44" width="9" height="14" rx="4.5"/></g>
  <circle cx="65" cy="116" r="11" fill="#121a33"/><path d="M67 108 l-7 9 h5 l-2 8 l7 -10 h-5z" fill="#ffcf4d"/></svg>`; };
function renderUserGoal() {
  const box = $('#today-goal'); if (!box) return;
  let c = null; try { c = JSON.parse(localStorage.getItem(UC_KEY)); } catch (e) { c = null; }
  if (ACCOUNTS_READY && !ucLoading && (!c || Date.now() - c.at > 5 * 60000)) {
    ucLoading = true;
    sb('/rest/v1/rpc/user_count', { method: 'POST', body: {} })
      .then((n) => { if (Number.isFinite(Number(n))) { localStorage.setItem(UC_KEY, JSON.stringify({ n: Number(n), at: Date.now() })); renderUserGoal(); } })
      .catch(() => { /* Funktion noch nicht eingerichtet oder offline: Karte bleibt aus */ })
      .finally(() => { ucLoading = false; });
  }
  if (!c || !Number.isFinite(c.n)) { box.replaceChildren(); return; }
  const n = Math.max(0, c.n), left = Math.max(0, GOAL_USERS - n), pct = Math.min(100, n);
  if (box.dataset.n === String(n) && box.firstChild) return; // nicht bei jedem Zeichnen neu starten
  box.dataset.n = String(n);
  const bot = el('div', { class: 'goal-bot' }); bot.innerHTML = botSvg(pct);
  box.replaceChildren(el('section', { class: 'card goal2', 'aria-label': `${n} von ${GOAL_USERS} Nutzern` }, bot,
    el('div', { class: 'goal-t' }, el('p', { class: 'goal-n' }, el('b', { class: 'ui-num' }, n), ` von ${GOAL_USERS} dabei`),
      el('p', {}, left ? `Noch ${left}, dann wacht der KI-Helfer auf. Jedes Licht ist jemand, der mitmacht.` : 'Geschafft! Der KI-Helfer ist in Arbeit. Danke an alle.'),
      el('div', { class: 'goal-lights', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(GOAL_USERS), 'aria-valuenow': String(pct) }, Array.from({ length: GOAL_USERS }, (_, i) => el('i', { class: i < pct ? (i === pct - 1 ? 'on last' : 'on') : '', style: `--i:${i}` }))),
      left > 0 && el('button', { class: 'btn', onclick: () => shareApp() }, uiIcon('user-plus'), ' Freunde einladen'))));
}
setInterval(() => { if (currentView === 'today' && !document.hidden) renderUserGoal(); }, 5 * 60000 + 1000);
// Restzeit und Fortschritt laufen mit
setInterval(() => { if (currentView === 'today' && !document.hidden && !document.querySelector('dialog[open]') && !packEdit) renderToday(); }, 60000);
