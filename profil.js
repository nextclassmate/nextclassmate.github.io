/* NextClassmate – Profil und Werkzeuge: zwei Übersichtsseiten. Alles, was nicht auf Heute, Lernen oder Plan steht, ist von hier erreichbar. */
'use strict';

function renderProfil() {
  const a = getAuth(), konto = a && a.mode === 'account', r = state.rewards, lv = levelInfo(r.total), p = state.profile || {}, name = p.name || (konto ? a.username : 'Gast');
  const klasse = p.grade ? (/^\d/.test(p.grade) ? `Klasse ${p.grade}` : p.grade) : '', neu = typeof chatUnread === 'function' ? chatUnread() : 0;
  const ueberDich = () => { showView('settings'); const d = $('#p-name').closest('details'); d.open = true; d.scrollIntoView({ block: 'center' }); };
  $('#profil-main').replaceChildren(
    el('section', { class: 'card pr-kopf' }, el('span', { class: 'nn-avatar' }, name.slice(0, 1).toUpperCase()),
      el('div', {}, el('h2', {}, name), el('p', {}, [klasse, p.school].filter(Boolean).join(', ') || 'Klasse und Schule sind noch nicht eingetragen.'), el('p', {}, konto ? `Angemeldet als @${a.username}` : 'Ohne Konto, nur auf diesem Gerät')),
      el('button', { type: 'button', class: 'btn small-btn', onclick: ueberDich }, 'Bearbeiten')),
    el('div', { class: 'pr-spalten' },
      el('div', {}, el('section', { class: 'card pr-stand' }, el('div', { class: 'td-h' }, el('h2', {}, 'Fortschritt'), el('span', {}, `Level ${lv.level}, ${lv.name}`)),
        el('div', { class: 'ui-bar', role: 'progressbar', 'aria-label': 'Fortschritt bis zum nächsten Level', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(lv.progress * 100)) }, el('i', { style: `width:${lv.progress * 100}%` })),
        el('dl', { class: 'wo-zahlen' }, [[r.coins, 'Münzen'], [streak(), 'Tage in Folge'], [r.focusMinutes < 60 ? `${r.focusMinutes} Min.` : `${Math.round(r.focusMinutes / 60)} Std.`, 'Fokus gesamt']].map(([n, t]) => el('div', {}, el('dd', {}, n), el('dt', {}, t))))),
        weekCard()),
      el('div', {}, ...lnGruppe('', [
        lnZeile('users', 'Klasse', 'Chat, Hausaufgaben und Tests teilen', () => showView('klasse'), neu ? `${neu} neu` : ''),
        lnZeile('trophy', 'Belohnungen', 'Tagesziele, Münzen und Shop', () => showView('rewards'))]),
      ...lnGruppe('', [
        lnZeile('sun', 'Heute-Seite aussuchen', HEUTE_ARTEN[heuteArt() - 1][1], heuteWahl),
        lnZeile('settings', 'Einstellungen', 'Aussehen, Benachrichtigungen, Sicherung', () => showView('settings')),
        lnZeile('circle-help', 'Hilfe', 'So geht’s, Schritt für Schritt', hilfeAuf),
        lnZeile('message-square', 'Fehler melden oder Idee schicken', '', () => $('#feedback-btn').click()),
        lnZeile('share', 'Freunden zeigen', '', () => $('#share-app').click())]))));
}

function renderWerkzeuge() {
  const teil = (k) => () => rechnerAuf(k);
  $('#werkzeuge-main').replaceChildren(el('div', { class: 'pr-spalten' },
    el('div', {}, ...lnGruppe('Konzentrieren und schreiben', [
      lnZeile('timer', 'Fokus-Timer', 'Ohne Ablenkung lernen, mit Pausen', () => showView('fokus')),
      lnZeile('signature', 'Meine Schrift', 'Text in deiner eigenen Handschrift', () => showView('font'))]),
    ...lnGruppe('Pause', [lnZeile('gamepad-2', 'Spiele', 'Kurze Runden für zwischendurch', () => showView('spiele'))])),
    el('div', {}, ...lnGruppe('Rechnen', [
      lnZeile('calculator', 'Rechner', 'Taschenrechner, Gleichungen und Graphen', teil()),
      lnZeile('percent', 'Prozent und Zinsen', 'Auch Dreisatz und Rabatt', teil('proz')),
      lnZeile('ruler', 'Einheiten umrechnen', 'Länge, Fläche, Zeit und mehr', teil('umr')),
      lnZeile('triangle-right', 'Geometrie', 'Flächen, Volumen und Umfang', teil('form')),
      lnZeile('hash', 'Zahlen untersuchen', 'Teiler, ggT, kgV und Primzahlen', teil('zahl')),
      lnZeile('target', 'Funktion bestimmen', 'Steckbriefaufgaben mit Rechenweg', teil('stk'))]))));
}
