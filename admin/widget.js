// NC Admin – Widget für die kostenlose App Scriptable (iPhone und iPad)
// Kopier dieses Skript im Admin-Board unter „Aufs Handy“, dann ist dein Schlüssel schon eingetragen.
// Der Schlüssel darf nur Zahlen lesen, keine Namen. Gib ihn trotzdem niemandem. Sperren kannst du ihn im Board.
const SERVER = '%SERVER%';
const OEFFENTLICH = '%OEFFENTLICH%';
const SCHLUESSEL = '%SCHLUESSEL%';
const BOARD = 'https://nextclassmate.github.io/admin/';
const SPEICHER = 'nc-admin-letzte-zahlen';

async function holen() {
  const r = new Request(`${SERVER}/rest/v1/rpc/admin_widget`);
  r.method = 'POST';
  r.headers = { apikey: OEFFENTLICH, 'Content-Type': 'application/json' };
  r.body = JSON.stringify({ schluessel: SCHLUESSEL });
  r.timeoutInterval = 15;
  let d = null;
  try { d = await r.loadJSON(); } catch (e) { /* kein Netz: unten kommen die letzten Zahlen */ }
  if (d && d.konten != null) { Keychain.set(SPEICHER, JSON.stringify(d)); return d; }
  if (d && d.code === '42501') { if (Keychain.contains(SPEICHER)) Keychain.remove(SPEICHER); return { gesperrt: true }; }
  return Keychain.contains(SPEICHER) ? JSON.parse(Keychain.get(SPEICHER)) : null;
}

const uhr = (iso) => { const t = new Date(iso), z = (n) => String(n).padStart(2, '0'); const heute = t.toDateString() === new Date().toDateString(); return `${heute ? '' : `${t.getDate()}.${t.getMonth() + 1}., `}${z(t.getHours())}:${z(t.getMinutes())}`; };
const prozent = (w) => (w.alt ? `${Math.round(w.da / w.alt * 100)} %` : '–');
function text(wo, t, groesse, farbe, fett) {
  const x = wo.addText(String(t));
  x.font = fett ? Font.boldSystemFont(groesse) : Font.mediumSystemFont(groesse);
  x.textColor = new Color(farbe); x.lineLimit = 1; x.minimumScaleFactor = 0.6;
  return x;
}
const verlauf = (oben, unten) => { const g = new LinearGradient(); g.colors = [new Color(oben), new Color(unten)]; g.locations = [0, 1]; return g; };
// Ein Balken pro Tag. Tage, an denen noch nicht gezählt wurde, bleiben ein blasser Strich
function balken(tage, breite, hoehe) {
  const c = new DrawContext(), max = Math.max(1, ...tage.map((t) => t.aktiv || 0)), luecke = 8, b = (breite - luecke * (tage.length - 1)) / tage.length, unten = hoehe - 15;
  c.size = new Size(breite, hoehe); c.opaque = false; c.respectScreenScale = true;
  tage.forEach((t, i) => {
    const h = t.aktiv == null ? 2 : Math.max(3, t.aktiv / max * (unten - 14)), x = i * (b + luecke), p = new Path();
    p.addRoundedRect(new Rect(x, unten - h, b, h), Math.min(4, h / 2), Math.min(4, h / 2));
    c.addPath(p); c.setFillColor(new Color('#ffffff', t.aktiv == null ? 0.3 : 1)); c.fillPath();
    c.setTextAlignedCenter(); c.setTextColor(new Color('#ffffff')); c.setFont(Font.mediumSystemFont(10));
    if (t.aktiv != null) c.drawTextInRect(String(t.aktiv), new Rect(x - 4, unten - h - 13, b + 8, 13));
    c.drawTextInRect(t.tag, new Rect(x - 4, unten + 2, b + 8, 13));
  });
  return c.getImage();
}

function klein(w, d) {
  w.backgroundGradient = verlauf('#a3c2ff', '#86adff');
  text(w, 'NextClassmate', 12, '#0e1c42', true);
  w.addSpacer(4);
  text(w, d.konten, 38, '#0e1c42', true);
  text(w, 'Konten', 13, '#0e1c42');
  w.addSpacer();
  text(w, `${d.jetzt} gerade aktiv`, 13, '#0e1c42', true);
  text(w, `${d.heute} heute, ${d.neu_woche} neu`, 12, '#0e1c42');
  text(w, `Stand ${uhr(d.stand)}`, 10, '#0e1c42');
}
function mittel(wo, d, breite) {
  const s = wo.addStack(); s.layoutHorizontally(); s.centerAlignContent();
  const l = s.addStack(); l.layoutVertically(); l.size = new Size(breite * 0.36, 0);
  text(l, 'Konten', 12, '#ffffff', true);
  text(l, d.konten, 34, '#ffffff', true);
  l.addSpacer(4);
  text(l, `${d.jetzt} gerade aktiv`, 13, '#ffffff', true);
  text(l, `${d.heute} heute`, 12, '#ffffff');
  text(l, `${d.neu_woche} neu in 7 Tagen`, 12, '#ffffff');
  s.addSpacer(12);
  const r = s.addStack(); r.layoutVertically();
  text(r, 'Aktive Konten am Tag', 12, '#ffffff', true);
  r.addSpacer(4);
  const b = breite * 0.64 - 12, bild = r.addImage(balken(d.tage, b, 84));
  bild.imageSize = new Size(b, 84);
  text(r, `Stand ${uhr(d.stand)}`, 10, '#ffffff').textOpacity = 0.8;
}
// Ist der Homebildschirm auf „Transparent“ oder „Getönt“ gestellt, nimmt iOS den Hintergrund vom Widget weg und malt
// alles andere weiß, nur die Deckkraft bleibt. Kacheln dürfen deshalb nur ganz schwach gefüllt sein, sonst
// verschwindet die Schrift darin. Farbe steckt im Hintergrund und in den Zahlen.
const GLAS = new Color('#ffffff', 0.13);
function kachel(wo, breite, farbe, titel, wert, unter) {
  const k = wo.addStack(); k.layoutVertically(); k.size = new Size(breite, 82); k.backgroundColor = GLAS; k.cornerRadius = 16; k.setPadding(10, 12, 10, 12);
  const zeile = (...a) => { const z = k.addStack(); text(z, ...a); z.addSpacer(); };
  zeile(titel, 12, '#ffffff', true); zeile(wert, 25, farbe, true); zeile(unter, 11, '#ffffff');
}
function gross(w, d) {
  const B = 306;
  w.backgroundGradient = verlauf('#8b1a72', '#3a0d3f'); w.setPadding(16, 16, 16, 16);
  const o = w.addStack(); o.layoutVertically(); o.size = new Size(B, 146); o.backgroundColor = GLAS; o.cornerRadius = 18; o.setPadding(12, 14, 12, 14);
  mittel(o, d, B - 28);
  w.addSpacer(8);
  const reihe = () => { const r = w.addStack(); r.spacing = 8; return r; }, b = (B - 8) / 2;
  let r = reihe();
  kachel(r, b, '#bcd2ff', 'Kommen wieder', prozent(d.wieder), 'nach einer Woche');
  kachel(r, b, '#a5efc4', 'Premium', d.premium, 'wollen Bescheid');
  w.addSpacer(8);
  r = reihe();
  kachel(r, b, '#ffd08a', 'Feedback', d.feedback, 'in 7 Tagen');
  kachel(r, b, '#ffb9c4', 'Fehler', d.fehler, 'in 7 Tagen');
}
function sperrbildschirm(w, d, art) {
  w.addAccessoryWidgetBackground = art === 'accessoryCircular';
  const zeile = (t, g, fett) => { const x = w.addText(String(t)); x.font = fett ? Font.boldSystemFont(g) : Font.mediumSystemFont(g); x.lineLimit = 1; x.minimumScaleFactor = 0.6; return x; };
  if (art === 'accessoryInline') { zeile(`${d.jetzt} aktiv, ${d.konten} Konten`, 12); return; }
  if (art === 'accessoryCircular') { zeile(d.jetzt, 22, true).centerAlignText(); zeile('aktiv', 10).centerAlignText(); return; }
  zeile(`${d.konten} Konten`, 15, true); zeile(`${d.jetzt} gerade aktiv`, 13); zeile(`${d.heute} heute, ${d.neu_woche} neu`, 13);
}

const art = config.widgetFamily || 'large';
const d = await holen();
const w = new ListWidget();
w.url = BOARD;
w.refreshAfterDate = new Date(Date.now() + 15 * 60000); // Wunsch, wann genau entscheidet iOS
if (!d || d.gesperrt) {
  w.backgroundColor = new Color('#33312e');
  const t = w.addText(d ? 'Schlüssel gesperrt. Hol dir im Admin-Board unter „Aufs Handy“ einen neuen.' : 'Keine Verbindung. Die Zahlen kommen, sobald du wieder Netz hast.');
  t.font = Font.mediumSystemFont(13); t.textColor = new Color('#ffffff'); t.minimumScaleFactor = 0.6;
} else if (art.startsWith('accessory')) sperrbildschirm(w, d, art);
else if (art === 'small') klein(w, d);
else if (art === 'medium') { w.backgroundGradient = verlauf('#8b1a72', '#64124f'); w.setPadding(14, 16, 14, 16); mittel(w, d, 300); }
else gross(w, d);

if (config.runsInWidget || config.runsInAccessoryWidget) Script.setWidget(w); else await w.presentLarge();
Script.complete();
