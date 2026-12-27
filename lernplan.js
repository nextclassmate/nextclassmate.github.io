/* NextClassmate – Lernplan: verteilt den Stoff aller Tests auf die Tage davor. Gratis für alle.
   Jedes Thema wird erst gelernt und an späteren Tagen geübt, am letzten Lerntag vor dem Test wird alles wiederholt.
   Verpasstes rückt von selbst nach, alles andere bleibt, wo es ist. Einen Test anlegen: lernplan-neu.js, die Übersicht: lernplan-seite.js, Erinnerungen und Kalender: lernplan-push.js.
   Am Test selbst (state.events) stehen plan (Tag, an dem der Plan entstand), lerntage (gewählte Tage), min (Minuten am Lerntag), stand (Thema → 0 schwer, 1 geht so, 2 kann ich)
   und runden (wie oft jedes Thema geübt wird)
   und dicht (am Anfang mehr Themen an einem Tag, wenn die Zeit sonst nicht reicht). Tests, die woanders eingetragen wurden, haben das nicht: Für sie gilt die Zeit je Wochentag.
   Gespeichert wird in state.settings.lernplan: min (Minuten je Wochentag), tage (Aufgabe → Datum), fest (selbst verschoben), fertig (Aufgabe → Datum). */
'use strict';

const LP_MIN = [45, 45, 45, 45, 45, 0, 45]; // Montag bis Sonntag
const LP_VORLAUF = 14; // so viele Tage vor dem Test geht es frühestens los, außer der Test wurde im Lernplan angelegt
const LP_WEIT = 60; // so weit im Voraus lässt sich planen
const LP_STAND = ['Schwer', 'Geht so', 'Kann ich'], LP_FAKTOR = [1.5, 1, 0.6];
const LP_ART = { lernen: 'Lernen', ueben: 'Üben', wdh: 'Wiederholen' };

function lpDaten() {
  const s = state.settings, d = s.lernplan && typeof s.lernplan === 'object' ? s.lernplan : (s.lernplan = {});
  if (!Array.isArray(d.min) || d.min.length !== 7) d.min = [...LP_MIN];
  for (const k of ['tage', 'fest', 'fertig']) if (!d[k] || typeof d[k] !== 'object') d[k] = {};
  return d;
}

/* ---------- Was zu tun ist ---------- */
const lpTests = () => state.events.filter((e) => DR_TESTS.includes(e.type) && e.date > todayIso() && daysBetween(todayIso(), e.date) <= LP_WEIT).sort((a, b) => a.date.localeCompare(b.date));
// Lernzettel, der zu einer Themenzeile des Tests passt
// Nur, wenn alle wichtigen Wörter im Titel stehen: Lieber kein Lernzettel als der falsche, denn die Runde führt direkt hinein
function lpZettel(e, thema) {
  const f = fachOf(e.subject); if (!f || !wk.index) return null;
  const gleich = wk.index.find((a) => a.f === f && a.t === thema); if (gleich) return gleich;
  const worte = sNorm(thema).split(/[^\p{L}]+/u).filter((w) => w.length > 3 && !/^(unit|seite|buch|kapitel|thema|vokabeln|aufgaben?|arbeitsblatt|unser[e]?|ueber|über)$/.test(w)).map((w) => (w.length > 5 ? w.replace(/(en|er|n|e|s)$/, '') : w.replace(/n$/, '')));
  return (worte.length && [...sucheIn(thema, { fach: f }), ...sucheIn(worte.join(' '), { fach: f })].find((a) => worte.every((w) => ` ${sNorm(a.t)}`.includes(w)))) || null;
}
const lpFuenf = (n) => Math.max(5, Math.round(n / 5) * 5);
function lpAufgaben(e) {
  const themen = [...new Set(topicsOf(e))], liste = themen.length ? themen : ['Stoff durchgehen'], out = [], runden = Math.min(8, Math.max(1, Number(e.runden) || 1));
  liste.forEach((t) => {
    const z = themen.length ? lpZettel(e, t) : null, sicher = z && !e.plan && wData().gelesen[`${z.f}/${z.i}`]?.r === 2, stand = LP_FAKTOR[e.stand?.[t]] ? e.stand[t] : 1;
    out.push({ id: `${e.id}|${t}|l`, e, z, t, art: 'lernen', min: lpFuenf((z ? Math.min(30, 10 + Math.round(z.w * 0.4) * 5) : 20) * LP_FAKTOR[stand]), sicher });
    // Was schwerfällt, kommt einmal öfter dran, was sitzt, einmal weniger
    const mal = themen.length ? [runden + 1, runden, Math.max(1, runden - 1)][stand] + (e.mehr?.[t] || 0) : runden;
    for (let k = 1; k <= mal; k++) out.push({ id: `${e.id}|${t}|u${k > 1 ? k : ''}`, vor: `${e.id}|${t}|${k > 2 ? `u${k - 1}` : k > 1 ? 'u' : 'l'}`, runde: k, von: mal, e, z, t, art: 'ueben', min: 15 });
  });
  // Bei nur einem Thema ist das Üben am letzten Tag schon die Wiederholung
  if (liste.length > 1) out.push({ id: `${e.id}||w`, e, t: 'Alle Themen', art: 'wdh', min: Math.min(30, 10 + liste.length * 5) });
  return out;
}

/* ---------- Verteilen ---------- */
const lpFrei = (d, e, tag) => (e.lerntage?.length ? e.min || 30 : d.min[weekdayIndex(parseIso(tag))]);
// Die Tage, an denen für einen Test gelernt wird: die gewählten, sonst alle mit eingestellter Zeit. Sind alle gewählten vorbei, zählt jeder Tag bis zum Test
function lpTage(e, d, heute) {
  const n = daysBetween(heute, e.date), ab = e.plan ? 0 : Math.max(0, n - LP_VORLAUF), alle = Array.from({ length: n - ab }, (_, i) => iso(addDays(parseIso(heute), ab + i)));
  const lern = alle.filter((t) => (e.lerntage?.length ? e.lerntage.includes(t) : lpFrei(d, e, t)));
  return lern.length ? lern : alle;
}
// aufgaben: aus lpAufgaben, d: gespeicherte Daten (tage wird ergänzt), heute: Datum. Liefert, ob sich etwas geändert hat
function lpVerteilen(aufgaben, d, heute) {
  const last = {}, eigen = {}, vorher = JSON.stringify(d.tage), tageVon = new Map([...new Set(aufgaben.map((a) => a.e))].map((e) => [e, lpTage(e, d, heute)]));
  const offen = aufgaben.filter((a) => !a.sicher && !d.fertig[a.id]), dazu = (a, tag) => { last[tag] = (last[tag] || 0) + a.min; const k = `${a.e.id}|${tag}`; eigen[k] = (eigen[k] || 0) + a.min; };
  aufgaben.forEach((a) => { if (d.fertig[a.id] === heute) dazu(a, heute); });
  // Was schon einen gültigen Tag hat, bleibt dort
  offen.forEach((a) => { const t = d.tage[a.id]; if (t >= heute && t < a.e.date && (d.fest[a.id] || t === heute || tageVon.get(a.e).includes(t))) dazu(a, t); else { delete d.tage[a.id]; delete d.fest[a.id]; } });
  for (const e of new Set(offen.map((a) => a.e))) {
    const tage = tageVon.get(e), seine = offen.filter((a) => a.e === e), schluss = tage[tage.length - 1], davor = tage.length > 1 ? tage.slice(0, -1) : tage;
    // Lieber ein Tag mit Luft als genau der Wunschtag; über die eingestellte Zeit nur, wenn es nicht anders geht
    const setz = (a, wahl, wunsch) => {
      if (d.tage[a.id]) return;
      const kosten = (t, i) => { const m = lpFrei(d, e, t) || 30, seins = eigen[`${e.id}|${t}`] || 0, l = seins + a.min; return Math.max(0, l - m) / 5 + l / m * 1.2 + (last[t] || 0) / 120 + (seins && !e.dicht ? 0.5 : 0) + Math.abs(i - wunsch) * 0.35; };
      const best = wahl.reduce((x, t, i) => { const k = kosten(t, i); return !x || k < x.k ? { t, k } : x; }, null);
      d.tage[a.id] = best.t; dazu(a, best.t);
    };
    seine.filter((a) => a.art === 'wdh').forEach((a) => setz(a, [schluss], 0));
    const l = seine.filter((a) => a.art === 'lernen'); l.forEach((a, i) => setz(a, davor, (i + 0.5) / l.length * davor.length * (e.dicht ? 0.3 : e.runden > 1 ? 0.45 : 0.7) - 0.5));
    // Geübt wird frühestens am Tag nach dem Lernen, jede weitere Runde wieder an einem späteren Tag. Ist dafür kein Tag mehr da, fällt es weg: Am letzten Tag wird ohnehin alles wiederholt
    seine.filter((a) => a.art === 'ueben').sort((a, b) => a.runde - b.runde).forEach((a) => {
      const zuvor = d.fertig[a.vor] || d.tage[a.vor] || '', bis = topicsOf(e).length > 1 ? davor : tage, spaeter = bis.filter((t) => t > zuvor), rest = a.von - a.runde + 1;
      const tag = d.tage[a.id], raus = () => { eigen[`${e.id}|${tag}`] -= a.min; last[tag] -= a.min; delete d.tage[a.id]; };
      a.weg = (a.runde > 1 || (e.lerntage?.length && topicsOf(e).length > 1)) && !d.fest[a.id] && (!spaeter.length || Boolean(aufgaben.find((x) => x.id === a.vor)?.weg));
      if (tag && !d.fest[a.id] && (a.weg || (tag <= zuvor && spaeter.length))) raus();
      if (a.weg) return;
      const wahl = spaeter.length ? spaeter : tage.filter((t) => t >= zuvor);
      setz(a, wahl.length ? wahl : [schluss], a.von === 1 ? (bis === tage ? wahl.length - 1 : 1) : Math.max(1, (spaeter.length - 1) / rest));
    });
  }
  return JSON.stringify(d.tage) !== vorher;
}
// Der aktuelle Plan: Tests, Aufgaben mit Tag und die Minuten je Tag
function lpPlan() {
  const d = lpDaten(), heute = todayIso(), tests = lpTests(), alle = tests.flatMap(lpAufgaben), da = new Set(state.events.filter((e) => e.date >= heute).map((e) => String(e.id)));
  let neu = false;
  for (const k of ['tage', 'fest', 'fertig']) for (const id of Object.keys(d[k])) if (!da.has(id.split('|')[0])) { delete d[k][id]; neu = true; }
  if (lpVerteilen(alle, d, heute) || neu) save();
  const s = lpSicht(tests, alle, d, heute);
  lpErinnernAbgleich(s);
  return s;
}
function lpSicht(tests, alle, d, heute) {
  const aufgaben = alle.filter((a) => !a.weg).map((a) => ({ ...a, fertig: Boolean(a.sicher || d.fertig[a.id]), tag: d.fertig[a.id] || (a.sicher ? null : d.tage[a.id]) })), tage = {};
  aufgaben.forEach((a) => { if (a.tag >= heute) (tage[a.tag] = tage[a.tag] || []).push(a); });
  return { d, heute, tests, aufgaben, tage };
}
function lpHaken(a) {
  const d = lpDaten(), heute = todayIso();
  if (d.fertig[a.id]) { if (d.fertig[a.id] === heute) { track('plan', -1); d.tage[a.id] = heute; } delete d.fertig[a.id]; }
  else { d.fertig[a.id] = heute; track('plan'); buzz(8); if (a.e.lohn !== heute) { a.e.lohn = heute; earn(5, 'Für den Test gelernt', 'plan'); } }
  save(); render();
}
/* ---------- Aufgaben auf „Heute“ ---------- */
// Dort stehen die Aufgaben aus dem Plan. Ohne Test oder solange die Themen noch laden: null, dann springt der einfache Plan aus app.js ein
function lpHeute() {
  if (!(wk.index || wk.fail)) return null;
  if (!lpTests().length) { lpErinnernAbgleich({ heute: todayIso(), tage: {} }); return null; } // der letzte Test ist gelöscht: nicht weiter erinnern
  const p = lpPlan(), ohne = p.tests.find((e) => !topicsOf(e).length && fachOf(e.subject));
  const l = (p.tage[p.heute] || []).map((a) => ({ fertig: a.fertig, fach: a.e.subject, t: `${lpArt(a)}: ${a.t}`, s: `${a.min} Min., ${lpWas(a.e)} ${drWann(a.e.date)}`, auf: () => lprAuf(a), haken: () => lpHaken(a) }));
  if (ohne) l.push({ icon: 'calendar-check', fach: ohne.subject, t: 'Themen für den Test auswählen', s: `${lpWas(ohne)} ${drWann(ohne.date)}`, auf: () => { showView('lernplan'); lpNeuAuf(ohne); } });
  return l;
}
