/* NextClassmate – KI-Bot: das Gespräch. Wird von ki.js erst geladen, wenn der Server das Konto freigeschaltet hat (supabase/ki-bot.sql).
   Fragen gehen an die Edge Function ki-bot, dort liegen Schlüssel, Regeln und Kostenlimit. Das Gespräch steht nur im Speicher und ist nach dem Neuladen weg. */
'use strict';

const kc = { verlauf: [], art: '', bild: null, laeuft: false, rest: null, nr: 0 };
const KC_START = [
  ['', 'lightbulb', 'Etwas erklären', 'Was verstehst du nicht?'],
  ['', 'pencil', 'Tipp zur Aufgabe', 'Aufgabe oder Foto'],
  ['lernzettel', 'file-text', 'Lernzettel', 'Welches Thema?'],
];
const KC_FEHLER = {
  offline: 'Keine Internetverbindung.', anmelden: 'Bitte melde dich neu an.', gesperrt: 'Der KI-Bot ist für dieses Konto nicht freigeschaltet.', aus: 'Der KI-Bot ist gerade ausgeschaltet.',
  tag: 'Für heute sind alle Fragen verbraucht. Morgen geht es weiter.', budget: 'Das Geld für diesen Monat ist aufgebraucht. Am 1. geht es weiter.',
  kein_schluessel: 'Auf dem Server fehlt noch der KI-Schlüssel (ANTHROPIC_API_KEY).', schluessel_falsch: 'Der KI-Schlüssel auf dem Server stimmt nicht oder ist abgelaufen.', guthaben: 'Bei Anthropic ist das Guthaben oder das Limit aufgebraucht.',
  ki_voll: 'Die KI ist gerade überlastet. Versuch es gleich noch mal.', ki_weg: 'Die Antwort hat zu lange gedauert. Versuch es noch mal.', zu_gross: 'Das Foto ist zu groß.', eingabe: 'Das ist zu lang. Kürz die Frage oder fang ein neues Gespräch an.',
};

// Foto verkleinern und neu als JPEG speichern. Dabei fallen auch Ort und Gerät aus den Bilddaten weg
async function kcFoto(datei) {
  const url = URL.createObjectURL(datei);
  try {
    const b = new Image(); b.src = url; await b.decode();
    const f = Math.min(1, 1568 / Math.max(b.naturalWidth, b.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(b.naturalWidth * f)); c.height = Math.max(1, Math.round(b.naturalHeight * f));
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
    for (const q of [0.85, 0.7, 0.5]) { const d = c.toDataURL('image/jpeg', q); if (d.length < 1900000) return d; }
    throw new Error('zu groß');
  } finally { URL.revokeObjectURL(url); }
}
// Zeichnungen aus Lernzetteln (svg, graph) sind für die Antworten der KI gesperrt, sie erscheinen als Text
const kcHtml = (t) => wHtml(t.replace(/^\s*```.*$/gm, '```').replace(/^#(?=\s)/gm, '##').replace(/^#{4,}(?=\s)/gm, '###'));

function kcBlase(m) {
  if (m.rolle === 'bot') return el('div', { class: 'kc-bot w-text' }, el('span', { class: 'sr-only' }, 'KI-Bot: '), ...kcHtml(m.text), m.gekuerzt && el('p', { class: 'kc-klein' }, 'Hier war die Antwort zu lang. Schreib „weiter“, dann geht es weiter.'));
  return el('div', { class: 'kc-ich' }, el('span', { class: 'sr-only' }, 'Du: '), m.bild && el('img', { src: m.bild, alt: 'Dein Foto' }), m.text && el('p', {}, m.text));
}
// Höchstens 10 Runden mitschicken und nur das neueste Foto. Das hält die Kosten klein
function kcSenden() {
  const v = kc.verlauf.slice(-21), neu = v.findLastIndex((m) => m.bild);
  return v.map((m, i) => ({ rolle: m.rolle, text: m.text || (m.bild && i !== neu ? '(Foto)' : ''), ...(i === neu && { bild: m.bild.slice(m.bild.indexOf(',') + 1) }) }));
}
async function kcFragen() {
  const feld = $('#kc-text'), text = feld.value.trim();
  if (kc.laeuft || (!text && !kc.bild)) return;
  const frage = { rolle: 'ich', text, bild: kc.bild }, art = kc.art, nr = kc.nr;
  kc.verlauf.push(frage); kc.bild = null; kc.art = ''; kc.laeuft = true; feld.value = ''; kcZeigen();
  let fehler = '';
  try {
    const grade = parseInt(state.profile?.grade, 10);
    const r = await sb('/functions/v1/ki-bot', { method: 'POST', token: await accessToken(), body: { verlauf: kcSenden(), art, stufe: grade || undefined } });
    if (r.text.includes('$')) await wKatex().catch(() => { /* ohne Netz: Formeln als Text */ });
    if (nr !== kc.nr) return;
    kc.verlauf.push({ rolle: 'bot', text: r.text, gekuerzt: r.gekuerzt }); kc.rest = r.rest;
  } catch (e) {
    if (nr !== kc.nr) return;
    fehler = KC_FEHLER[e.code] || 'Das hat nicht geklappt. Versuch es gleich noch mal.';
    kc.verlauf.pop(); kc.bild = frage.bild; kc.art = art; // Die Frage kommt zurück ins Feld, nichts geht verloren
  }
  kc.laeuft = false; kcZeigen(fehler);
  if (fehler && !$('#kc-text').value) { $('#kc-text').value = text; kcHoehe(); }
}
const kcHoehe = () => { const f = $('#kc-text'); f.style.height = 'auto'; f.style.height = `${Math.min(f.scrollHeight, 160)}px`; };
function kcNeu() { Object.assign(kc, { verlauf: [], art: '', bild: null, laeuft: false, nr: kc.nr + 1 }); $('#kc-text').value = ''; kcHoehe(); kcZeigen(); }

function kcZeigen(fehler = '') {
  const leer = !kc.verlauf.length;
  $('#kc-verlauf').replaceChildren(...(leer ? [el('div', { class: 'kc-start' }, KC_START.map(([art, icon, titel, tipp]) => el('button', { type: 'button', onclick: () => { kc.art = art; kcZeigen(); $('#kc-text').placeholder = tipp; $('#kc-text').focus(); } }, uiIcon(icon), titel)))] : kc.verlauf.map(kcBlase)),
    ...(kc.laeuft ? [el('div', { class: 'kc-bot kc-denkt' }, 'Ich denke nach …')] : []));
  $('#kc-fehler').textContent = fehler; $('#kc-fehler').hidden = !fehler;
  $('#kc-anhang').replaceChildren(...[
    kc.bild && el('button', { type: 'button', 'aria-label': 'Foto entfernen', onclick: () => { kc.bild = null; kcZeigen(); } }, el('img', { src: kc.bild, alt: '' }), uiIcon('x')),
    kc.art && el('button', { type: 'button', 'aria-label': 'Lernzettel abwählen', onclick: () => { kc.art = ''; kcZeigen(); } }, 'Lernzettel', uiIcon('x'))].filter(Boolean));
  $('#kc-los').disabled = kc.laeuft; $('#kc-neu').hidden = leer;
  $('#kc-rest').textContent = kc.rest == null ? '' : `Heute noch ${kc.rest} ${kc.rest === 1 ? 'Frage' : 'Fragen'}`;
  if (leer) $('#kc-text').placeholder = 'Deine Frage'; else $('#kc-text').placeholder = 'Weiterfragen';
  if (!leer) [...$$('#kc-verlauf > *')].pop().scrollIntoView({ block: kc.laeuft ? 'end' : 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function kiChat(status) {
  Object.assign(kc, { verlauf: [], art: '', bild: null, laeuft: false, rest: status.rest, nr: kc.nr + 1 });
  const datei = el('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async () => {
    const f = datei.files[0]; datei.value = ''; if (!f) return;
    try { kc.bild = await kcFoto(f); kcZeigen(); } catch (e) { kcZeigen('Dieses Foto lässt sich nicht öffnen. Nimm ein anderes.'); }
  } });
  $('#ki-main').replaceChildren(el('div', { class: 'kc' },
    el('div', { class: 'kc-kopf' }, el('span', { id: 'kc-rest' }), el('button', { type: 'button', id: 'kc-neu', onclick: kcNeu }, 'Neues Gespräch')),
    el('div', { id: 'kc-verlauf', 'aria-live': 'polite' }),
    el('form', { class: 'kc-form', onsubmit: (e) => { e.preventDefault(); kcFragen(); } },
      el('p', { id: 'kc-fehler', role: 'alert', hidden: true }), el('div', { id: 'kc-anhang' }),
      el('div', { class: 'kc-zeile' }, datei,
        el('button', { type: 'button', class: 'kc-foto', 'aria-label': 'Foto hinzufügen', onclick: () => datei.click() }, uiIcon('camera')),
        el('textarea', { id: 'kc-text', rows: 1, maxlength: 4000, 'aria-label': 'Deine Frage', oninput: kcHoehe, onkeydown: (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover: hover)').matches) { e.preventDefault(); kcFragen(); } } }),
        el('button', { id: 'kc-los', 'aria-label': 'Abschicken' }, uiIcon('arrow-up'))),
      el('p', { class: 'kc-klein' }, 'Du schreibst mit einer KI (Claude von Anthropic, USA). Sie kann sich irren. Schick keine Namen oder Adressen, auch nicht auf Fotos.'))));
  kcZeigen();
}
