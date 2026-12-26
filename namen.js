/* NextClassmate – prüft Vornamen und Benutzernamen auf Schimpfwörter und Beleidigungen. Läuft nur auf dem Gerät, es wird nichts verschickt.
   Die Wörter sind um 13 Buchstaben verschoben (ROT13), damit hier keine lesbare Schimpfwortliste steht. Neue Wörter genauso eintragen. */
'use strict';
const NAMEN_DREH = (s) => s.replace(/[a-z]/g, (c) => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97));
// Überall im Namen gesperrt
const NAMEN_UEBERALL = NAMEN_DREH('nefpuybpu nefputrvtr nefpusvpx svpx svpxre jvpufre jvpufra sbgmr uherafbua fpuynzcr ahggr zvfftroheg zvfgtroheg onfgneq fpujhpugry xnanxr avttre avttn artre mvtrhare fcnfgv zbatbybvq oruvaqreg ibyyvqvbg vqvbg qhzzxbcs cvzzry cravf intvan zhfpuv gvggra fpujnamyhgfpure oybjwbo qvyqb cbeab cbeauho fcrezn banavre znfgheo betnfzhf iretrjnygvt xvaqresvpxre cnrqbcuvy crqbcuvy cnqbcuvy fpurvffr fpurvff xnpxr cvffre irecvff shpx zbgureshpx ovgpu phag juber chffl nffubyr qvpxurnq snttbg obbof baylsnaf uvgyre nqbysuvgyre fvrturvy urvyuvgyre tbrooryf uvzzyre ubybpnhfg nhfpujvgm anmvfpujrva whqrafnh unxraxerhm trfgncb greebevfg nydnvqn gnyvona bebfch fvxgve nzpvx lneenx funezhgn xhejn wronp oylng fryofgzbeq nzbxynhs xbxnva urebva pelfgnyzrgu nzxblvz nzvanxblvz fcnfgvf uheraxvaq tnfwhqra whqrafpujrva gvggr nefpuxevrpure ubqrafnpx jvkre jvkkre svpxra svpxqvpu rvreyhgfpure').split(' ');
// Nur als eigenes Wort gesperrt, weil sie sonst in echten Namen stecken
const NAMEN_GANZ = NAMEN_DREH('nefpu uher uhera anmv anmvf nany nahf frk frkl cbea pbpx phz nff fyhg gvgf fcnfg zbatb nffv snt tnl fpujhy yrfor ubzb whqra xxx chgn xnpxn cbcb cvffr fpujnam ibyycsbfgra qrcc gebggry uf uhfb uqs qebtra xvssre qrnyre xbxf').split(' ');
const NAMEN_ZAHL = /(^|\D)(1488|14\/88)(\D|$)/;
// Ein Buchstabe darf mehrfach stehen („aaa“), ein doppelter muss mindestens doppelt sein: So bleibt „Minute“ erlaubt
const namenMuster = (w) => w.replace(/(.)\1*/g, (m, c) => (m.length > 1 ? `${c}{2,}` : `${c}+`));
const NAMEN_RE_UEBERALL = new RegExp(NAMEN_UEBERALL.map(namenMuster).join('|')), NAMEN_RE_GANZ = new RegExp(`^(?:${NAMEN_GANZ.map(namenMuster).join('|')})$`);
const NAMEN_TAUSCH = { 0: 'o', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i', '€': 'e' };

function nameErlaubt(name) {
  const roh = String(name || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFKD').replace(/[\u0300-\u036f\u200b-\u200f\u2060\ufeff]/g, '');
  if (NAMEN_ZAHL.test(roh)) return false;
  const pruefe = (text) => {
    const teile = text.split(/[^a-z]+/).filter(Boolean);
    // „h.u.r.e“: einzeln getippte Buchstaben zusammensetzen
    const einzeln = text.replace(/(?<![a-z])(?:[a-z][^a-z]+){2,}[a-z](?![a-z])/g, (m) => m.replace(/[^a-z]/g, '')).split(/[^a-z]+/).filter(Boolean);
    return ![...teile, ...einzeln].some((t) => NAMEN_RE_GANZ.test(t) || NAMEN_RE_UEBERALL.test(t)) && !NAMEN_UEBERALL.some((w) => w.length > 6 && new RegExp(namenMuster(w)).test(teile.join('')));
  };
  const leet = (eins) => roh.replace(/[0134578@$!€]/g, (c) => (c === '1' ? eins : NAMEN_TAUSCH[c]));
  // Ohne Tausch gelten Zahlen als Trenner („name1995“), mit Tausch als Buchstaben („h1tler“)
  return pruefe(roh) && pruefe(leet('i')) && pruefe(leet('l'));
}
const NAME_GESPERRT = 'Dieser Name geht hier nicht. Nimm bitte einen anderen.';
