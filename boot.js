/* NextClassmate – Boot: läuft ganz früh im <head>, noch vor dem ersten Zeichnen.
   Dieser Code stand früher direkt als <script> in der index.html. Er ist hierher
   ausgelagert, damit die Content-Security-Policy ohne 'unsafe-inline' für Skripte
   auskommt – so kann eingeschleuster Code im Ernstfall nicht ausgeführt werden. */
window.ncBootT0 = Date.now();

/* Schutz vor Einbettung in fremde Seiten (Clickjacking): In einem Rahmen startet die App nicht und bleibt leer.
   Der passende Header (frame-ancestors) lässt sich bei GitHub Pages nicht setzen, im <meta> ignorieren ihn die Browser. */
if (window.top !== window.self) {
  document.documentElement.hidden = true;
  window.stop();
  throw new Error('NextClassmate läuft nicht in einem fremden Rahmen');
}

/* iPhone und iPad vergrößern beim Antippen eines Feldes die ganze Seite und merken sich das. Dann lässt sich alles hin- und herschieben.
   maximum-scale=1 verhindert das und setzt eine alte Vergrößerung zurück. In Safari geht Zoomen mit zwei Fingern weiterhin. */
(function () {
  var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!ios) return;
  var app = navigator.standalone === true, meta = document.querySelector('meta[name="viewport"]');
  var fest = 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, viewport-fit=cover' + (app ? ', user-scalable=no' : '');
  meta.content = fest;
  if (!app) return;
  document.documentElement.classList.add('ios-app');
  ['gesturestart', 'gesturechange'].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });
  // Sollte doch einmal eine Vergrößerung hängen bleiben: Vorgabe neu setzen, dann springt die Ansicht auf 100 % zurück
  function zurueck() {
    if (!window.visualViewport || visualViewport.scale < 1.01) return;
    meta.content = fest.replace('maximum-scale=1', 'maximum-scale=1.001');
    setTimeout(function () { meta.content = fest; }, 60);
  }
  addEventListener('load', function () { setTimeout(zurueck, 300); });
  addEventListener('focusout', function () { setTimeout(zurueck, 300); });
  if (window.visualViewport) visualViewport.addEventListener('resize', function () { setTimeout(zurueck, 300); });
})();

/* Farbe sofort setzen, damit beim Laden nichts hell aufblitzt */
try {
  var s = (JSON.parse(localStorage.getItem('schulplaner.v1')) || {}).settings || {}, t = s.theme || 'auto';
  document.documentElement.dataset.theme = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  document.documentElement.dataset.accent = (s.designV >= 4 && s.accent) || 'tinte';
} catch (e) {}
