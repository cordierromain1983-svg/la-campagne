/**
 * La campagne : suivi en direct des équipes.
 * À coller dans un nouveau projet sur https://script.google.com, puis à déployer en « Application web ».
 * Données reçues : code de partie, numéro et nom d'équipe, lettres choisies, score. Aucun prénom.
 * Les parties de plus de deux jours s'effacent d'elles-mêmes.
 */
var ROOM = /^[A-Z]{4}$/;

function sortie(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function equipe(t) { return typeof t === 'number' && t % 1 === 0 && t >= 1 && t <= 12; }
function lire(p, cle) { var v = p.getProperty(cle); return v ? JSON.parse(v) : null; }

function doGet(e) {
  var q = (e && e.parameter) || {}, r = q.r || '', p = PropertiesService.getScriptProperties();
  if (!ROOM.test(r)) return sortie({ err: 'code' });
  if (q.t !== undefined) {
    var t = Number(q.t);
    return equipe(t) ? sortie({ cur: lire(p, r + '/' + t) }) : sortie({ err: 'equipe' });
  }
  var tout = p.getProperties(), teams = [], bonus = {};
  for (var k = 1; k <= 12; k++) {
    if (tout[r + '/' + k]) teams.push(JSON.parse(tout[r + '/' + k]));
    if (tout[r + '/b' + k]) bonus[k] = JSON.parse(tout[r + '/b' + k]).v;
  }
  return sortie({ teams: teams, bonus: bonus });
}

function doPost(e) {
  var b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return sortie({ err: 'format' }); }
  if (!b || !ROOM.test(b.r) || !equipe(b.t)) return sortie({ err: 'format' });
  var verrou = LockService.getScriptLock();
  if (!verrou.tryLock(10000)) return sortie({ err: 'occupe' });
  try {
    var p = PropertiesService.getScriptProperties(), cle = b.r + '/' + b.t;
    if (b.b !== undefined) {
      var bon = Array.isArray(b.b) && b.b.length <= 7 && b.b.every(function (i) { return typeof i === 'number' && i % 1 === 0 && i >= 0 && i < 7; });
      if (!bon) return sortie({ err: 'format' });
      p.setProperty(b.r + '/b' + b.t, JSON.stringify({ v: b.b, ts: Date.now() }));
      return sortie({ ok: true });
    }
    if (!/^[ABCD]{0,8}$/.test(b.ch) || ['cm1', 'c5'].indexOf(b.lv) < 0 || !(b.cl >= 0 && b.cl <= 100)) return sortie({ err: 'format' });
    var nom = typeof b.nom === 'string' ? b.nom.replace(/[<>]/g, '').trim().slice(0, 28) : '';
    var cur = lire(p, cle);
    // Deux appareils dans la même équipe : le premier choix reçu compte.
    if (cur && !b.reset && (b.ch.indexOf(cur.ch) !== 0 || (cur.lv !== b.lv && cur.ch))) return sortie({ ok: false, cur: cur });
    if (!cur) menage(p);
    p.setProperty(cle, JSON.stringify({ t: b.t, lv: b.lv, nom: nom, ch: b.ch, cl: Math.round(b.cl), ts: Date.now() }));
    return sortie({ ok: true });
  } finally { verrou.releaseLock(); }
}

function menage(p) {
  var tout = p.getProperties(), limite = Date.now() - 2 * 24 * 3600 * 1000;
  for (var k in tout) {
    if (!/^[A-Z]{4}\/b?\d+$/.test(k)) continue;
    if (JSON.parse(tout[k]).ts < limite) p.deleteProperty(k);
  }
}
