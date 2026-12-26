/* NextClassmate – Umzug: holt gespeicherte Daten von der früheren Adresse (umzug.html) */
'use strict';
if (window.top !== window.self) { document.documentElement.hidden = true; throw new Error('NextClassmate läuft nicht in einem fremden Rahmen'); }
(() => {
  const ALT = 'https://leopoldbeuer-code.github.io';
  const $ = (id) => document.getElementById(id);
  const melde = (text, fehler) => { $('status').hidden = !text; $('status').textContent = text; $('status').className = fehler ? 'err' : ''; };
  const eigene = () => Object.keys(localStorage).filter((k) => k.startsWith('schulplaner.'));

  // Nur Texte unter unseren eigenen Namen annehmen
  function pruefe(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('leer');
    const paare = Object.entries(d).filter(([k, v]) => /^schulplaner\.[\w.-]{1,100}$/.test(k) && typeof v === 'string');
    if (!paare.length) throw new Error('leer');
    const plan = paare.find(([k]) => k === 'schulplaner.v1');
    if (plan) { const x = JSON.parse(plan[1]); if (!x || typeof x !== 'object') throw new Error('kaputt'); }
    return paare;
  }
  // Alles oder nichts: Wenn etwas schiefgeht, bleibt der alte Stand hier erhalten
  function schreibe(paare) {
    const vorher = eigene().map((k) => [k, localStorage.getItem(k)]);
    try {
      vorher.forEach(([k]) => localStorage.removeItem(k));
      paare.forEach(([k, v]) => localStorage.setItem(k, v));
      if (paare.some(([k, v]) => localStorage.getItem(k) !== v)) throw new Error('unvollständig');
    } catch (e) {
      eigene().forEach((k) => localStorage.removeItem(k));
      vorher.forEach(([k, v]) => localStorage.setItem(k, v));
      throw e;
    }
  }
  function geschafft(ziel) {
    $('titel').textContent = 'Umzug geschafft';
    melde('Deine Daten sind da.');
    $('holen').hidden = $('ersetzen').hidden = true;
    $('weiter').href = './' + (/^[?#]/.test(ziel || '') ? ziel : '');
    $('weiter').hidden = false;
    $('weiter').focus();
  }
  function uebernehmen(d, ziel, danach) {
    let paare;
    try { paare = pruefe(d); } catch (e) { melde('In diesen Daten ist nichts von NextClassmate.', true); return; }
    const los = () => {
      try { schreibe(paare); } catch (e) {
        melde('Das Speichern hat nicht geklappt. An der alten Adresse ist noch alles da.', true);
        return;
      }
      geschafft(ziel);
      danach?.();
    };
    if (!localStorage.getItem('schulplaner.v1') && !localStorage.getItem('schulplaner.auth')) { los(); return; }
    melde('');
    $('holen').hidden = true; $('ersetzen').hidden = false;
    $('ja').onclick = los;
    $('nein').onclick = () => {
      $('ersetzen').hidden = true;
      melde('Hier wurde nichts geändert. An der alten Adresse ist noch alles da.');
      $('weiter').hidden = false;
    };
  }

  // Weg 1: Die alte Adresse hat diesen Tab geöffnet und schickt die Daten direkt herüber
  const von = window.opener;
  let da = false;
  window.addEventListener('message', (e) => {
    if (da || !von || e.origin !== ALT || e.source !== von || e.data?.typ !== 'nc-umzug-daten') return;
    da = true;
    uebernehmen(e.data.daten, e.data.ziel, () => von.postMessage({ typ: 'nc-umzug-fertig' }, ALT));
  });
  if (von) {
    melde('Umzug läuft …');
    von.postMessage({ typ: 'nc-umzug-bereit' }, ALT);
    setTimeout(() => { if (!da) { melde(''); $('holen').hidden = false; } }, 5000);
  } else $('holen').hidden = false;

  // In der Homescreen-App auf iPhone/iPad hilft nur der Code: Sie hat einen eigenen Speicher
  if (navigator.standalone === true) $('holen-link').hidden = $('alt').hidden = true;

  // Weg 2: Code einfügen
  $('einfuegen').addEventListener('click', async () => {
    try {
      const m = $('code').value.replace(/\s+/g, '').match(/^NC([01])\.(.+)$/);
      if (!m) throw new Error('kein Code');
      let bytes = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
      if (m[1] === '1') bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      const d = JSON.parse(new TextDecoder().decode(bytes));
      // Eine Anmeldung gehört nie in einen Code: Sonst könnte ein fremder Code dich unbemerkt in ein fremdes Konto bringen
      if (d && typeof d === 'object') ['schulplaner.auth', 'schulplaner.sync', 'schulplaner.admin'].forEach((k) => delete d[k]);
      uebernehmen(d);
    } catch (e) { melde('Der Code ist unvollständig oder ungültig. Kopiere ihn in der alten App nochmal.', true); }
  });
})();
