/* NextClassmate – Premium-Vorschau: Ein kleines Zeichen zeigt, was später zu Premium gehört. Antippen öffnet einen kurzen Blick darauf.
   Noch gibt es nichts zu kaufen: keine Preise, kein Datum, gezählt wird das Antippen nur mit Einwilligung zur Statistik. Schalter MIT_PREMIUM in config.js, Aussehen in premium.css. */
'use strict';

/* ---------- Bilder ---------- */
function pmHeft() {
  const linien = Array.from({ length: 7 }, (_, i) => `M0 ${34 + i * 26}H176`).join('');
  const karte = (y, a, b, n) => `<g class="karte" style="--n:${n}"><rect x="222" y="${y}" width="150" height="50" rx="10"/><path d="M297 ${y + 10}V${y + 40}"/><text x="260" y="${y + 31}">${a}</text><text class="b" x="334" y="${y + 31}">${b}</text></g>`;
  return `<g transform="translate(26 16) rotate(-4 88 100)"><rect class="blatt" width="176" height="196" rx="4"/><path class="linien" d="${linien}"/><g class="tinte">${kiHand('apple', 18, 24, 0.1, 0.5)}${kiHand('house', 18, 76, 0.8, 0.5)}${kiHand('bread', 18, 128, 1.5, 0.5)}</g></g>
    ${karte(20, 'apple', 'Apfel', 0)}${karte(80, 'house', 'Haus', 1)}${karte(140, 'bread', 'Brot', 2)}`;
}
function pmSzenen() {
  return `<defs><linearGradient id="pmN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081028"/><stop offset="1" stop-color="#1b3a5c"/></linearGradient><linearGradient id="pmL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dffc8" stop-opacity="0"/><stop offset=".75" stop-color="#4be3a4" stop-opacity=".75"/><stop offset="1" stop-color="#4be3a4" stop-opacity="0"/></linearGradient></defs>
    <rect width="400" height="210" fill="url(#pmN)"/>${[[30, 24], [84, 52], [140, 18], [206, 40], [262, 14], [318, 46], [372, 22], [352, 78], [52, 84]].map(([x, y]) => `<circle class="stern" cx="${x}" cy="${y}" r="1.6"/>`).join('')}
    <path class="licht" fill="url(#pmL)" d="M-20 20C60 60 120 -10 200 30S340 60 420 10V110C340 150 280 90 200 122S60 140 -20 110Z"/><path class="licht zwei" fill="url(#pmL)" d="M-20 50C70 20 150 70 230 40S350 20 420 60V130C340 100 260 150 190 124S50 100 -20 140Z"/>
    <path class="berg" d="M0 210V150L58 104L104 146L164 88L232 156L286 112L344 158L400 122V210Z"/><path class="berg vorn" d="M0 210V182L90 156L180 186L270 160L400 190V210Z"/>`;
}
function pmMonat() {
  const m = [0, 2, 1, 3, 0, 0, 1, 2, 3, 1, 2, 0, 1, 0, 3, 2, 4, 2, 1, 0, 2, 1, 3, 2, 4, 3, 0, 1], f = ['Oktober', 'November', 'Dezember'], l = [92, 64, 38];
  return `<g class="punkte">${m.map((n, i) => `<circle class="${n ? '' : 'leer'}" style="--n:${i}" cx="${40 + (i % 7) * 26}" cy="${58 + Math.floor(i / 7) * 34}" r="${n ? 4 + n * 2 : 4}"/>`).join('')}</g>
    ${f.map((t, i) => `<g transform="translate(240 ${50 + i * 44})"><text x="0" y="0">${t}</text><rect class="bahn" y="8" width="128" height="9" rx="4.5"/><rect class="voll" style="--n:${i}" y="8" width="${l[i]}" height="9" rx="4.5"/></g>`).join('')}`;
}
function pmWidgets() {
  return `<rect class="feld" x="76" y="44" width="124" height="124" rx="28"/><g class="bogen" transform="translate(88 58) scale(.333)">${bogenBahn(130, [[1, 1], [1, 1], [1, 0.6], [1, 0], [1, 0]], 5, 'a')}${bogenBahn(96, [[1, 1], [1, 1], [1, 0]], 6, 'b')}</g><text class="mitte" x="138" y="117">23</text>
    <rect class="feld blau" x="216" y="44" width="124" height="124" rx="28"/><text class="klein" x="234" y="74">Mathe</text><text class="gross" x="232" y="124">2</text><text class="klein" x="234" y="150">Tage bis zum Test</text>`;
}
function pmNoten() {
  const l = [['a', 'M36 150C90 146 110 96 160 100S250 60 364 34'], ['b', 'M36 92C80 60 120 84 170 70S280 88 364 66'], ['c', 'M36 176C100 180 130 140 190 136S300 112 364 98']], e = { a: 34, b: 66, c: 98 };
  return `<path class="gitter" d="M36 34H364M36 80H364M36 126H364M36 172H364"/>${l.map(([k, d]) => `<path class="zug ${k}" pathLength="1" style="--lang:1.4s" d="${d}"/><circle class="${k}" cx="364" cy="${e[k]}" r="7"/>`).join('')}`;
}
function pmLernplan() {
  const tage = [[30, 0], [45, 1], [25, 0], [40, 2], [0, 0], [45, 1], [20, 0]];
  return `${tage.map(([h], i) => `<g transform="translate(${36 + i * 48} 0)"><rect class="bahn" y="62" width="34" height="96" rx="8"/><rect class="voll" style="--n:${i}" y="${158 - h * 2}" width="34" height="${h * 2}" rx="8"/><text x="17" y="184">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'][i]}</text></g>`).join('')}
    <g class="fahne"><path d="M245 56V24H284L276 34L284 44H247"/></g>`;
}
function pmSpick() {
  const zeilen = (x, y, l) => l.map((w, i) => `<rect class="${i % 4 ? 'z' : 't'}" x="${x}" y="${y + i * 13}" width="${w}" height="${i % 4 ? 5 : 7}" rx="2.5"/>`).join('');
  return `<g transform="translate(118 14) rotate(-3 82 96)"><rect class="blatt" width="166" height="220" rx="5"/><text x="14" y="28">Fotosynthese</text>${zeilen(14, 42, [42, 62, 54, 60, 36, 58, 62, 40, 46, 60])}${zeilen(90, 42, [38, 60, 50, 62, 44, 56, 60, 48, 40, 58])}<rect class="marke" x="14" y="55" width="62" height="5"/></g>
    <g class="schere" transform="translate(296 118) scale(3)">${UI_ICONS.scissors}</g>`;
}
function pmProbe() {
  const auf = (y, t, p, n) => `<g class="karte" style="--n:${n}"><text x="34" y="${y}">${t}</text><text class="p" x="232" y="${y}">${p}</text><path d="M34 ${y + 12}H232"/></g>`;
  return `<rect class="blatt" x="18" y="16" width="232" height="230" rx="5"/><text class="titel" x="34" y="48">Probearbeit Mathe</text>${auf(86, 'Aufgabe 1', '4 von 4', 0)}${auf(126, 'Aufgabe 2', '3 von 5', 1)}${auf(166, 'Aufgabe 3', '6 von 6', 2)}
    <circle class="uhr" cx="324" cy="62" r="34"/><circle class="bogen" pathLength="100" stroke-dasharray="70 200" cx="324" cy="62" r="34" transform="rotate(-90 324 62)"/><text class="zeit" x="324" y="68">31:20</text>
    <text class="note" x="324" y="172">2+</text><text class="geschaetzt" x="324" y="194">geschätzt</text>`;
}
function pmFehler() {
  return `<rect class="blatt" x="62" y="14" width="276" height="182" rx="6"/><g class="blau">${kiHand('2x + 6 = 20', 92, 22, 0.2)}${kiHand('2x = 26', 92, 80, 1.4)}${kiHand('x = 13', 92, 138, 2.2)}</g>
    <g class="rot"><path class="zug" pathLength="1" transform="translate(29 8)" style="--ab:3.2s;--lang:.6s" d="M196 86C174 78 146 84 141 101C136 121 160 128 180 125C203 122 211 104 199 91C192 84 178 82 166 84"/></g>
    <path class="ecken" d="M40 40V20Q40 6 54 6H74M326 6H346Q360 6 360 20V40M360 170V190Q360 204 346 204H326M74 204H54Q40 204 40 190V170"/><path class="strahl" d="M52 105H348"/>`;
}

const PREMIUM = {
  landschaft: { name: 'Heute als Landschaft', kurz: 'Ansicht', icon: 'map', bild: () => '<image href="img/marke/landschaft.webp" width="400" height="210" preserveAspectRatio="xMidYMid slice"/>', text: 'Eine zweite Ansicht für „Heute“: Deine Tests stehen als Berge vor dir, und du ziehst dich Tag für Tag nach vorn. Es gibt auch Meer, Weltall und eine Stadt bei Nacht.' },
  farben: { name: 'Deine eigene Farbe', kurz: 'Farben', icon: 'palette', bild: pmFarben, text: 'Die ganze App in Schwarz, Grün, Violett oder deiner eigenen Mischung. Schau es dir in den Einstellungen unter „App-Farbe“ an.' },
  heft: { name: 'Karten aus deinem Heft', kurz: 'Karten', icon: 'scan-text', bild: pmHeft, text: 'Fotografier deine Heftseite oder nimm ein PDF. Die KI macht daraus Karteikarten und ein Quiz, auch aus Handschrift oder einer unordentlichen Liste.' },
  lernplan: { name: 'Dein Lernplan', kurz: 'Lernplan', icon: 'calendar-check', bild: pmLernplan, text: 'Der Plan verteilt den Stoff aller Tests auf die Tage davor. Du sagst, wie viel Zeit du hast, und was du nicht schaffst, rückt weiter.' },
  rekorde: { name: 'Lern-Rekorde', kurz: 'Rekorde', icon: 'flame', bild: pmMonat, text: 'Das ganze Schuljahr mit jedem Lerntag, deine längste Serie und ein Rückblick auf jeden Monat.' },
  spick: { name: 'Spickzettel', kurz: 'Spicker', icon: 'scissors', bild: pmSpick, text: 'Das Wichtigste eines Lernzettels auf einer Seite, zum Üben und Ausdrucken. Auf Wunsch mit Lücken zum Ausfüllen.' },
  probe: { name: 'Probearbeit', kurz: 'Probe', icon: 'clipboard-check', bild: pmProbe, text: 'Der KI-Bot stellt dir eine Arbeit zu deinen Themen, mit Zeit und Punkten. Danach siehst du deine geschätzte Note.' },
  fehler: { name: 'Fehler-Finder', kurz: 'Fehler', icon: 'scan-line', bild: pmFehler, text: 'Fotografier deinen Rechenweg. Der KI-Bot zeigt dir die Zeile, in der es schiefgeht, und du verbesserst sie selbst.' },
  szenen: { name: 'Neue Hintergründe', kurz: 'Szenen', icon: 'image', bild: pmSzenen, text: 'Neue bewegte Szenen für deinen Fokus-Timer, zum Beispiel Polarlichter über den Bergen.' },
  noten: { name: 'Mehr aus deinen Noten', kurz: 'Noten', icon: 'chart-line', bild: pmNoten, text: 'Der Verlauf zeigt, wie sich jedes Fach entwickelt. Die Blasen zeigen auf einen Blick, wo du stark bist.' },
  scan: { name: 'Scannen, so oft du willst', icon: 'camera', bild: pmHeft, text: 'Fotografier so viele Vokabelseiten, wie du brauchst. Einmal im Monat bleibt gratis.' },
  nachhilfe: { name: 'Zusammen üben nach einer schlechten Note', icon: 'bot', bild: kiTafelRechnung, text: 'Du schickst dem KI-Bot das Thema, und ihr geht es Schritt für Schritt noch mal durch. Den Lernzettel dazu gibt es immer gratis.' },
  widgets: { name: 'Widgets', kurz: 'Widgets', icon: 'smartphone', bild: pmWidgets, text: 'Dein Tag und der nächste Test direkt auf dem Homescreen. Das geht erst mit der App aus dem App Store.' },
};

/* ---------- Zeichen und Fenster ---------- */
const pmZeichen = (kurz) => el('span', { class: `pm-z ${kurz ? 'kurz' : ''}` }, uiIcon('crown'), el('span', { class: kurz ? 'pm-les' : '' }, 'Premium'));
const pmZeile = (k, titel, text) => el('button', { type: 'button', class: 'ui-row pm-zeile', onclick: () => premiumAuf(k) }, uiTile(PREMIUM[k]?.icon || 'crown', 'var(--gray)'), el('span', { class: 'ui-row-t' }, el('b', {}, titel), text && el('small', {}, text)), pmZeichen());

function pmSzenenKnopf() {
  const bild = el('span', { class: 'pm-bildchen', 'aria-hidden': 'true' }); bild.innerHTML = `<svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice">${pmSzenen()}</svg>`;
  return el('button', { type: 'button', class: 'pm-mehr', onclick: () => premiumAuf('szenen') }, bild, el('span', {}, 'Mehr'), pmZeichen(true));
}

// Seite einer Premium-Funktion für alle ohne Premium: oben, was es ist, darunter ein ausgegrautes Beispiel
function pmDavor(k, inhalt) {
  ncZaehl('premium', k);
  return el('div', { class: 'pm-seite' }, el('section', { class: 'card pm-oben' }, el('p', { class: 'pm-bald' }, uiIcon('crown'), 'Premium kommt bald'), el('h2', {}, PREMIUM[k].name), el('p', {}, PREMIUM[k].text), pmBescheid()),
    el('p', { class: 'pm-so' }, 'So sieht es aus:'), el('div', { class: 'pm-grau', inert: true }, inhalt));
}
// Gruppe auf „Üben“: Lernplan und Rekorde, dazu die zwei Vorschauen, die erst mit dem KI-Bot kommen
function pmLernen() {
  const zeile = (icon, titel, sub, auf, bald) => el('button', { type: 'button', class: 'ui-row', onclick: auf }, uiIcon(icon), el('span', { class: 'ui-row-t' }, el('b', {}, titel), el('small', {}, sub)), bald || !hatPremium() ? pmZeichen(true) : uiIcon('chevron-right', 'ui-chev'));
  const heute = hatPremium() && lpHeute(), offen = heute ? heute.filter((x) => x.haken && !x.fertig).length : 0;
  return el('div', { class: 'ui-group pm-lernen' }, zeile('calendar-check', 'Lernplan', offen ? `Heute ${offen === 1 ? 'eine Aufgabe' : `${offen} Aufgaben`}` : 'Alle Tests auf die Tage davor verteilt', () => showView('lernplan')),
    zeile('flame', 'Lern-Rekorde', 'Dein Schuljahr mit jedem Lerntag', () => showView('rekorde')),
    zeile('scissors', 'Spickzettel', 'Ein Thema auf einer Seite', () => { sz.id = null; try { sessionStorage.removeItem(SZ_KEY); } catch (e) { /* egal */ } showView('spick'); }),
    MIT_KI && zeile('clipboard-check', 'Probearbeit', 'Kommt mit dem KI-Bot', () => premiumAuf('probe'), true), MIT_KI && zeile('scan-line', 'Fehler-Finder', 'Kommt mit dem KI-Bot', () => premiumAuf('fehler'), true));
}

// Der Wunsch steht nur in den eigenen Einstellungen. Es geht nichts raus, die App meldet sich selbst, wenn PREMIUM_DA auf true steht.
// Wer den Code zum Ausprobieren hat, gibt ihn hier ein. Danach gilt hatPremium() überall, bis man es wieder ausschaltet
function pmBescheid() {
  const box = el('div', { class: 'pm-bescheid', 'aria-live': 'polite' });
  const link = (t, tun) => el('button', { type: 'button', class: 'nc-link', onclick: tun }, t);
  const zeig = (code) => {
    if (hatPremium()) box.replaceChildren(el('p', { class: 'pm-ja' }, uiIcon('check'), 'Premium ist zum Ausprobieren freigeschaltet.'), link('Wieder ausschalten', () => premiumSetzen(null)));
    else if (code) box.replaceChildren(codeFeld());
    else box.replaceChildren(...(state.settings.premiumBescheid
      ? [el('p', { class: 'pm-ja' }, uiIcon('check'), 'Du siehst es hier in der App, sobald Premium da ist.'), link('Doch nicht', () => setz(false))]
      : [el('p', { class: 'pm-klein' }, 'Noch gibt es nichts zu kaufen.'), el('button', { type: 'button', class: 'btn primary', onclick: () => setz(true) }, uiIcon('bell'), 'Sag mir Bescheid')]), link('Code eingeben', () => { zeig(true); $('input', box).focus(); }));
  };
  const codeFeld = () => {
    const feld = el('input', { type: 'text', placeholder: 'Dein Code', 'aria-label': 'Code für Premium', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: '40' }), hin = el('p', { class: 'pm-klein', role: 'status' });
    return el('form', { class: 'pm-code', onsubmit: async (e) => {
      e.preventDefault();
      const summe = await sha256Hex(`nextclassmate:${feld.value.toUpperCase().replace(/[^A-Z0-9]/g, '')}`);
      if (summe === PREMIUM_PRUEFSUMME) premiumSetzen(summe); else { hin.textContent = 'Der Code stimmt nicht. Schau noch mal genau hin.'; feld.select(); }
    } }, el('div', {}, feld, el('button', { type: 'submit', class: 'btn primary' }, 'Einlösen')), hin);
  };
  const setz = (an) => { if (an) state.settings.premiumBescheid = true; else delete state.settings.premiumBescheid; save(); zeig(); $('button', box).focus({ preventScroll: true }); };
  zeig();
  return box;
}
// Schaltet Premium an oder aus und zeichnet die offene Seite neu
function premiumSetzen(summe) {
  if (summe) state.settings.premiumCode = summe; else delete state.settings.premiumCode;
  save(); $$('dialog.pm[open], dialog.ls[open]').forEach((d) => d.close());
  premiumZeichen(); applyTheme(); showView(currentView);
  toast(summe ? 'Premium ist an. Viel Spaß beim Ausprobieren!' : 'Premium ist wieder aus.');
}
const premiumZeichen = () => document.documentElement.classList.toggle('hat-premium', hatPremium());

function premiumAuf(k = '', hinweis = '') {
  if (PREMIUM[k]) ncZaehl('premium', k); // ohne k wurde nur die Übersicht geöffnet, das sagt nichts über eine Funktion
  const dlg = el('dialog', { class: 'pm', 'aria-labelledby': 'pm-titel' }), bild = el('div', { class: 'pm-bild' }), titel = el('h2', { id: 'pm-titel' }), text = el('p', {});
  const wahl = el('div', { class: 'pm-wahl', role: 'group', 'aria-label': 'Das kommt mit Premium' }, Object.entries(PREMIUM).filter(([, p]) => p.kurz).map(([id, p]) => el('button', { type: 'button', 'data-k': id, 'aria-label': p.name, onclick: () => { zeig(id); ncZaehl('premium', id); } }, uiIcon(p.icon), el('span', {}, p.kurz))));
  const zeig = (id) => {
    const p = PREMIUM[id];
    bild.className = `pm-bild ${id}`; bild.innerHTML = `<svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${p.bild()}</svg>`;
    titel.textContent = p.name; text.textContent = id === k && hinweis ? hinweis : p.text;
    $$('button', wahl).forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === id));
  };
  dlg.append(bild, el('div', { class: 'pm-text' }, el('p', { class: 'pm-bald' }, uiIcon('crown'), 'Premium kommt bald'), titel, text, wahl,
    pmBescheid(), el('button', { type: 'button', class: 'btn', onclick: () => dlg.close() }, 'Schließen')));
  zeig(PREMIUM[k] ? k : 'heft');
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal();
}

premiumZeichen();
if (MIT_PREMIUM) {
  $('#imp-start .imp-list').append(pmZeile('heft', 'Heftseite oder PDF', 'Die KI macht Karten daraus'));
  // „Liste einfügen“ kommt mit KI wieder, bis dahin steht das Zeichen daran
  $('#imp-paste-btn .ui-chev').replaceWith(pmZeichen()); $('.imp-tip').hidden = true;
  $('#install-card').after(pmZeile('widgets', 'Widgets', 'Dein Tag und Tests auf dem Homescreen'));
  $('#view-settings .ui-label').before(el('div', { class: 'ui-group pm-gruppe' }, pmZeile('', 'Das kommt mit Premium', 'Schau dir an, was geplant ist')));
  if (PREMIUM_DA && state.settings.premiumBescheid) setTimeout(() => { delete state.settings.premiumBescheid; save(); toast('Premium ist da. Du findest es in den Einstellungen.'); }, 2500);
  if (['today', 'ueben', 'wissen', 'lernplan', 'rekorde', 'spick'].includes(currentView)) render(); // wurde schon gezeichnet, bevor diese Datei da war
}
