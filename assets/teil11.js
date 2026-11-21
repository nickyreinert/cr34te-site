// Teil 11: Finale. Das Erbauer-Schiff (Blatt), die Auflösung der Stille, die Entscheidung
// vor der Erde, das Echo im Kinderzimmer und der Abschied vom Sammler.
(function (root) {
'use strict';
var W = root.World, IV = '#efe9dd', MU = '#a59f94', AC = '#ff7a2f', CY = '#9fe8ff';

// ---------- das Schiff ----------
W.SHIPS.erbauer = { n: 'Erbauer-Schiff', d: 'Bauplan der Erbauer · flach wie ein Blatt', range: 60, tank: 40, cargo: 30, o2: 60, quarters: 1, bonus: 'springt ohne Echo · die Stille wächst langsamer' };
W.SHIPSVG.erbauer = 'M6 62 Q 70 40 150 42 Q 215 44 246 58 L 252 60 L 246 62 Q 200 74 120 74 Q 50 72 6 62 Z M 30 60 Q 130 52 236 60 M 70 50 Q 80 38 100 38 Q 118 40 124 50 M 92 48 a 6 6 0 1 0 0.1 0';
function leaf(L, Wd, n) { var up = [], i; for (i = 0; i <= n; i++) up.push([-L + 2 * L * i / n, Wd * Math.pow(Math.sin(Math.PI * i / n), 0.8) * (1 - 0.35 * i / n)]); return up.concat(up.slice(1, -1).reverse().map(function (q) { return [q[0], -q[1]]; })); }
function lens(L, Wd, n, cx) { var o = []; for (var i = 0; i < n; i++) { var t = i * 2 * Math.PI / n, s = Math.sin(t); o.push([cx + L * Math.cos(t), Wd * (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), 1.6)]); } return o; }
if (root.Space && root.Space.SHIP3) root.Space.SHIP3.erbauer = [
{ k: 'p', pts: leaf(150, 50, 14), z0: 10, z1: 18, tp: 0.25, t: '' },
{ k: 'p', pts: [[140, -3], [-140, -3], [-140, 3], [140, 3]], z0: 18, z1: 26, tp: 0.4, t: '' },
{ k: 'p', pts: lens(56, 12, 20, -30), z0: 18, z1: 34, tp: 0.6, t: '' },
{ k: 'b', x0: -150, x1: -138, y0: -6, y1: 6, z0: 12, z1: 20, t: 'n' }];

// aktuellen Spielstand merken (für die Werft-Zeile)
var lastS = null, ng = W.newGame, ds = W.deserialize;
W.newGame = function (a, b) { return (lastS = ng(a, b)); };
W.deserialize = function (x) { var r = ds(x); if (r) lastS = r; return r; };
root.LJS = function () { return lastS; };
// ---------- Bauplan ----------
var COST = { frags: 5, forschung: 120, leer: 20, cr: 12000 };
W.erbauerReq = function (S) {
return [
{ n: 'Bruchstücke der Erbauer', have: S.frags || 0, need: COST.frags, d: 'aus Ruinen und vom Sammler' },
{ n: 'Forschung', have: S.forschung, need: COST.forschung },
{ n: 'Leerstaub', have: S.res.leer || 0, need: COST.leer, unit: ' t', d: 'sammelbar am Rand der Stille' },
{ n: 'Credits', have: S.cr, need: COST.cr }
].map(function (r) { r.ok = r.have >= r.need; return r; });
};
W.erbauerBuild = function (S) {
if (S.ship === 'erbauer') return 'Du fliegst es schon.';
if (!W.erbauerReq(S).every(function (r) { return r.ok; })) return 'Es fehlt noch etwas.';
S.forschung -= COST.forschung; S.res.leer -= COST.leer; S.cr -= COST.cr;
S.flags.altShip = S.ship; S.ship = 'erbauer'; S.flags.erbauer = 1; S.fuel = Math.min(S.fuel, W.tankMax(S));
return null;
};
var deliver0 = W.deliver;
W.deliver = function (S) { if ((S.frags || 0) >= COST.frags) S.flags.plan = 1; return deliver0(S); };
[
{ id: 'm60', at: { flag: 'plan', n: 1 }, from: 'Die Erbauer', t: 'Der Bauplan', b: 'Nebeneinandergelegt ergeben die Bruchstücke ein Bild: ein Schiff, flach wie ein Blatt. Die Zeichen am Rand erzählen, wovor die Erbauer flohen.\n\nDie Stille ist kein Ort. Sie hört. Jeder Sprung hallt durch den Raum wie ein Ruf, und sie folgt den lautesten Rufen. Die Schiffe der Erbauer sprangen leise.\n\nJede Werft kann es bauen. Es braucht Forschung, Leerstaub vom Rand der Stille und sehr viele Credits.' },
{ id: 'm61', at: { flag: 'erbauer', n: 1 }, from: 'Bordbuch', t: 'Das lauteste Echo', b: 'Das neue Schiff springt, ohne zu hallen. Zum ersten Mal ist es still an Bord, wenn sich der Raum faltet.\n\nUnd dann verstehst du es. Der Testflug, mit dem alles anfing, war der lauteste Sprung seit Jahrtausenden. Ein Echo quer durch die Galaxie. Die Stille ist ihm gefolgt. Sie ist dir gefolgt, die ganze Zeit.' },
{ id: 'm62', at: { flag: 'erbauer', n: 1, near: 900 }, from: 'Lena', t: 'Leise', b: 'Papa, seit ein paar Wochen fehlen keine neuen Sterne mehr am Himmel. Die Lücken sind noch da, aber sie wachsen langsamer.\n\nIch weiß nicht, was du da draußen gemacht hast. Aber mach weiter so.' }
].forEach(function (m) { W.MSG.push(m); });

// leise Sprünge: nur jede zweite neue Lücke entsteht
var jump0 = W.jump;
W.jump = function (S, t) {
var n = (S.voids || []).length, r = jump0(S, t);
if (r.ok && S.ship === 'erbauer' && S.voids && S.voids.length > n) { S.flags.quiet = (S.flags.quiet || 0) + 1; if (S.flags.quiet % 2) { S.voids.length = n; if (r.news) r.news.voidNew = false; } }
return r;
};
// der Sammler kommt noch einmal, um sich zu verabschieden
var chance0 = W.samChance;
W.samChance = function (S, p) {
if (S.flags.samBye) return false;
if (S.ship === 'erbauer' && S.sam && S.sam.met > 0 && !p.sol && Object.keys(p.res).length > 0 && S.jumps - S.sam.last >= 1) return W.hash(p.seed, S.jumps, 63) % 100 < 60;
return chance0(S, p);
};

// ---------- Werft: Zeile für das Erbauer-Schiff ----------
function row() {
var S = root.LJS && root.LJS(); if (!S) return '';
var req = W.erbauerReq(S), all = req.every(function (r) { return r.ok; }), plan = (S.frags || 0) >= 3;
var h = '<div class="row" id="e11row" style="border-left:2px solid #fff2dc;padding-left:12px"><div><div class="n">Erbauer-Schiff</div><div class="d">';
if (S.ship === 'erbauer') h += 'Gebaut. Es springt ohne Echo, die Stille wächst langsamer.';
else if (!plan) h += 'Ein Bauplan liegt in den Bruchstücken der Erbauer verborgen. Sammle mindestens drei, dann wird er lesbar.';
else { h += 'Flach wie ein Blatt. Reichweite +60 Lj, Tank +40, Laderaum +30 t, mehr Sauerstoff. Springt ohne Echo.<br>'; h += req.map(function (r) { return '<span style="color:' + (r.ok ? IV : AC) + '">' + (r.ok ? '✓ ' : '· ') + r.n + ' ' + W.fmt(Math.min(r.have, r.need)) + ' / ' + W.fmt(r.need) + (r.unit || '') + (r.ok || !r.d ? '' : ' · ' + r.d) + '</span>'; }).join('<br>'); }
h += '</div></div>' + (S.ship === 'erbauer' ? '<span class="lab">an Bord</span>' : '<button type="button" class="go act ' + (all ? 'pri' : '') + '" id="e11build" ' + (all && plan ? '' : 'disabled') + '>Bauen</button>') + '</div>';
return h;
}
function inject() {
var pb = document.getElementById('pbody'); if (!pb || document.getElementById('e11row')) return;
var wrap = pb.querySelector('.wrap'), h1 = wrap && wrap.querySelector('h1'); if (!h1 || h1.textContent !== 'Module') return;
var d = document.createElement('div'); d.innerHTML = row(); var r = d.firstChild; if (!r) return;
var first = wrap.querySelector('.row'); if (first) wrap.insertBefore(r, first); else wrap.appendChild(r);
var b = document.getElementById('e11build');
if (b) b.addEventListener('click', function (e) {
e.stopPropagation(); var S = root.LJS(), err = W.erbauerBuild(S);
var tab = document.querySelector('#tabs [data-tab=werft]'); if (tab) tab.click();
if (!err && root.Sound) root.Sound.sfx('peil');
toast(err || 'Das Erbauer-Schiff ist fertig. Es liegt still im Dock, kein Laut, kein Echo.');
});
}
function toast(t) { var box = document.getElementById('toasts'); if (!box) return; var el = document.createElement('div'); el.className = 'toast'; el.textContent = t; box.appendChild(el); setTimeout(function () { el.remove(); }, 5200); }
document.addEventListener('DOMContentLoaded', function () { var pb = document.getElementById('pbody'); if (pb && root.MutationObserver) new MutationObserver(inject).observe(pb, { childList: true }); });

// ---------- Abschied vom Sammler (auf dem Planeten) ----------
var px0 = root.PlanetX;
root.PlanetX = function (c, S, P, w, h, time, s, X, Y) {
if (px0) px0(c, S, P, w, h, time, s, X, Y);
var sm = P.sam;
if (sm && !sm.leave && S.ship === 'erbauer' && S.sam && S.sam.met > 0 && !S.flags.samBye && Math.abs(sm.x - P.x) < 150) {
S.flags.samBye = 1; P.bye = { x: sm.x, y: sm.y, t: 0 }; sm.leave = true;
P.tip = { t: 0, h: S.sam.name || 'Die Lichtgestalt', s: '„Danke, Freund. Gemeinsam war der Weg kürzer.“ Das Erbauer-Schiff gibt ihm den letzten Teil, der seinem Schiff fehlte.' };
if (root.Sound) root.Sound.sfx('peil');
}
var b = P.bye; if (!b) return;
b.t += 1 / 60; var a = Math.min(1, b.t / 1.5) * Math.max(0, Math.min(1, (9 - b.t) / 2)); if (a <= 0) { P.bye = null; return; }
var bx = X(b.x), by = Y(b.y), g = c.createLinearGradient(0, by, 0, 0);
g.addColorStop(0, 'rgba(159,232,255,' + (0.45 * a) + ')'); g.addColorStop(1, 'rgba(159,232,255,0)');
c.fillStyle = g; c.beginPath(); c.moveTo(bx - 40 * s, by); c.lineTo(bx - 70 * s, 0); c.lineTo(bx + 70 * s, 0); c.lineTo(bx + 40 * s, by); c.closePath(); c.fill();
for (var i = 0; i < 60; i++) { var ph = (i * 0.137 + b.t * 0.3) % 1, sx = bx + Math.sin(i * 7.3) * 40 * s * (1 - ph * 0.3), sy = by - ph * by; c.fillStyle = 'rgba(232,251,255,' + (a * (1 - ph)).toFixed(2) + ')'; c.fillRect(sx, sy, 2, 2); }
var ry = by - Math.min(1, b.t / 7) * (by + 40);
c.save(); c.globalAlpha = a; var lg = c.createRadialGradient(bx, ry, 0, bx, ry, 30 * s); lg.addColorStop(0, 'rgba(255,255,255,0.9)'); lg.addColorStop(0.3, 'rgba(159,232,255,0.5)'); lg.addColorStop(1, 'rgba(159,232,255,0)'); c.fillStyle = lg; c.fillRect(bx - 30 * s, ry - 30 * s, 60 * s, 60 * s);
c.strokeStyle = CY; c.lineWidth = 1.4; c.beginPath(); c.moveTo(bx, ry - 16 * s); c.lineTo(bx + 12 * s, ry); c.lineTo(bx, ry + 16 * s); c.lineTo(bx - 12 * s, ry); c.closePath(); c.stroke(); c.restore();
};

// ---------- Finale: Entscheidung, letzter Sprung, Echo ----------
var E = root.Ending, start0 = E.start, draw0 = E.draw, ui = null;
E.start = function (S) {
var e = start0(S);
if (S.ship === 'erbauer' && !S.flags.choice) e.pre = { ph: 'choice', t: 0, S: S };
return e;
};
function closeUI() { if (ui) { ui.remove(); ui = null; } document.removeEventListener('keydown', onKey, true); }
var cur = null;
function pick(loud) {
if (!cur || !cur.pre || cur.pre.ph !== 'choice') return; closeUI();
var S = cur.pre.S; S.flags.choice = loud ? 'laut' : 'leise';
if (loud) { S.year += 4; cur.pre.ph = 'jump'; cur.pre.t = 0; if (root.Sound) root.Sound.sfx('jump'); } else cur.pre = null;
}
function onKey(e) { if (e.key === '1' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); pick(false); } else if (e.key === '2' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); pick(true); } }
function openUI(w) {
if (ui) return; ui = document.createElement('div');
ui.style.cssText = 'position:absolute;left:50%;bottom:7%;transform:translateX(-50%);width:min(460px,92%);background:rgba(7,8,10,.86);border-left:2px solid #fff2dc;padding:16px 18px;z-index:20;color:' + IV + ';font-family:Georgia,serif';
ui.innerHTML = '<div style="font:11px ui-monospace,Menlo,monospace;letter-spacing:2px;color:#fff2dc">EINE LETZTE ENTSCHEIDUNG</div><p style="margin:8px 0 14px;color:' + MU + ';font-size:15px;line-height:1.5">Die Stille folgt deinem Echo. Landest du leise, folgt sie dir vielleicht bis hierher. Ein letzter lauter Sprung würde sie weglocken, aber er führt dich fort, und auf der Erde vergehen weitere Jahre.</p>';
[['Leise nach Hause', false, 'go pri'], ['Der letzte laute Sprung', true, 'go']].forEach(function (q, i) { var b = document.createElement('button'); b.type = 'button'; b.className = q[2]; b.textContent = q[0] + '  (' + (i + 1) + ')'; b.style.cssText = 'display:block;width:100%;margin-top:8px' + (q[1] ? ';color:' + AC + ';border-color:' + AC : ''); b.addEventListener('click', function (ev) { ev.stopPropagation(); pick(q[1]); }); ui.appendChild(b); });
(document.getElementById('app') || document.body).appendChild(ui); document.addEventListener('keydown', onKey, true);
}
var earthP = { sol: 'erde', seed: 7, key: 'e11:erde', type: 'leben' };
function stars(c, w, h, n, seed) { var r = W.rng(seed); for (var i = 0; i < n; i++) { c.fillStyle = 'rgba(239,233,221,' + (0.2 + r() * 0.7).toFixed(2) + ')'; c.fillRect(r() * w, r() * h, r() < 0.06 ? 2 : 1, r() < 0.06 ? 2 : 1); } }
function leafShip(c, x, y, k, glow) {
c.save(); c.translate(x, y); c.scale(k, k); var g = c.createRadialGradient(0, 0, 0, 0, 0, 120); g.addColorStop(0, 'rgba(255,242,220,' + 0.25 * glow + ')'); g.addColorStop(1, 'rgba(255,242,220,0)'); c.fillStyle = g; c.fillRect(-120, -120, 240, 240);
c.fillStyle = '#e8e2d6'; c.strokeStyle = '#fff8ee'; c.lineWidth = 1.2 / k; c.beginPath(); c.moveTo(-90, 0); c.quadraticCurveTo(-10, -34, 92, -4); c.lineTo(100, 0); c.lineTo(92, 4); c.quadraticCurveTo(-10, 30, -90, 0); c.closePath(); c.fill(); c.stroke();
c.strokeStyle = '#8a7f70'; c.beginPath(); c.moveTo(-80, 0); c.lineTo(94, 0); c.stroke(); c.fillStyle = '#fff4e0'; c.beginPath(); c.arc(-30, -4, 5, 0, 7); c.fill(); c.restore();
}
function text(c, w, y, t, a, size, col) { c.save(); c.globalAlpha = Math.max(0, Math.min(1, a)); c.font = (size || 22) + 'px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = col || IV; c.fillText(t, w / 2, y); c.restore(); }
function drawChoice(c, p, w, h, time) {
c.fillStyle = '#05060a'; c.fillRect(0, 0, w, h); stars(c, w, h, 500, 41);
var vr = Math.max(w, h) * 0.55, g = c.createRadialGradient(w * 0.05, h * 0.45, vr * 0.6, w * 0.05, h * 0.45, vr); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
c.fillStyle = '#000'; c.beginPath(); c.arc(w * 0.05, h * 0.45, vr * 0.62, 0, 7); c.fill();
var r = Math.min(w, h) * 0.12, ex = w * 0.7, ey = h * 0.34;
if (!(root.Globe && root.Globe.draw(c, ex, ey, r, earthP, 0.8, -0.3, 0.45, { lit: '#6aa4e0' }))) { c.fillStyle = '#2a5a8a'; c.beginPath(); c.arc(ex, ey, r, 0, 7); c.fill(); }
c.fillStyle = '#c8c4bc'; c.beginPath(); c.arc(ex + r * 1.6, ey - r * 0.5, r * 0.13, 0, 7); c.fill();
leafShip(c, w * 0.42, h * 0.55 + Math.sin(time) * 4, Math.min(w, h) / 900, 1);
text(c, w, h * 0.1, 'Hinter dir die Stille. Vor dir die Erde.', Math.min(1, p.t / 1.5), w < 500 ? 18 : 26);
if (p.t > 1.2) openUI(w);
}
function drawJump(c, p, w, h) {
c.fillStyle = '#05060a'; c.fillRect(0, 0, w, h); stars(c, w, h, 600, 51);
var cx = w / 2, cy = h * 0.52, t = p.t, M = Math.max(w, h);
for (var k = 0; k < 9; k++) { var rr = ((t * 0.35 + k / 9) % 1) * M * 0.8; c.strokeStyle = 'rgba(255,154,80,' + (0.55 * (1 - rr / (M * 0.8))).toFixed(2) + ')'; c.lineWidth = 3 - k * 0.2; c.beginPath(); c.arc(cx, cy, rr, 0, 7); c.stroke(); }
var g = c.createRadialGradient(cx, cy, 0, cx, cy, 60); g.addColorStop(0, 'rgba(255,244,224,' + Math.min(1, t) * 0.8 + ')'); g.addColorStop(1, 'rgba(255,244,224,0)'); c.fillStyle = g; c.fillRect(cx - 60, cy - 60, 120, 120);
var bend = Math.min(1, t / 6), ex = w - (0.05 + 0.25 * (1 - bend)) * w * (1 - bend * 0.9);
c.fillStyle = '#000'; c.beginPath(); c.moveTo(w, 0); c.lineTo(w, h); c.lineTo(ex, h); c.bezierCurveTo(ex - w * 0.12 * (1 - bend), h * 0.7, ex - w * 0.14 * (1 - bend), h * 0.3, ex + w * 0.05 * bend, 0); c.closePath(); c.fill();
text(c, w, h * 0.12, 'Der letzte laute Sprung', Math.min(1, t / 1.2), w < 500 ? 18 : 26);
text(c, w, h * 0.88, t < 4 ? 'Das Echo läuft in Ringen hinaus.' : 'Die Stille wendet sich ihm zu. Fort von der Erde.', Math.min(1, (t - 0.8) / 1.2), w < 500 ? 14 : 17, MU);
if (t > 8.5) { p.ph = 'echo'; p.t = 0; }
}
function drawEcho(c, p, w, h) {
var t = p.t, s = Math.min(w, h) / 600;
c.fillStyle = '#0a0b10'; c.fillRect(0, 0, w, h);
// Fenster mit Sternen
var wx = w * 0.18, wy = h * 0.18, ww = Math.min(w * 0.22, 220 * s * 1.6), wh = ww * 1.1; c.fillStyle = '#12182a'; c.fillRect(wx, wy, ww, wh); stars(c, ww, wh, 0, 1);
var r = W.rng(5); c.fillStyle = 'rgba(239,233,221,0.7)'; for (var i = 0; i < 40; i++) c.fillRect(wx + r() * ww, wy + r() * wh, 1, 1);
c.strokeStyle = '#2a2a34'; c.lineWidth = 4 * s; c.strokeRect(wx, wy, ww, wh); c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.moveTo(wx, wy + wh / 2); c.lineTo(wx + ww, wy + wh / 2); c.stroke();
// Bett und Kind
var fy = h * 0.82; c.fillStyle = '#16161e'; c.fillRect(0, fy, w, h - fy);
c.fillStyle = '#1e1e28'; c.fillRect(w * 0.12, fy - 70 * s, w * 0.36, 70 * s); c.fillStyle = '#2a2836'; c.fillRect(w * 0.12, fy - 86 * s, 60 * s, 30 * s);
c.fillStyle = '#0c0c10'; c.beginPath(); c.arc(w * 0.3, fy - 112 * s, 13 * s, 0, 7); c.fill(); c.fillRect(w * 0.3 - 14 * s, fy - 100 * s, 28 * s, 34 * s);
// Tür zum Flur, das Licht flackert: lang, lang, kurz
var dx = w * 0.66, dw = w * 0.14, dh = h * 0.55, cyc = (t % 4.2), on = cyc < 1 || (cyc > 1.3 && cyc < 2.3) || (cyc > 2.6 && cyc < 2.9);
c.fillStyle = on ? '#ffd8a0' : '#1a1610'; c.fillRect(dx, fy - dh, dw, dh);
if (on) { var g = c.createLinearGradient(dx, 0, dx - w * 0.4, 0); g.addColorStop(0, 'rgba(255,216,160,0.35)'); g.addColorStop(1, 'rgba(255,216,160,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(dx, fy - dh); c.lineTo(dx, fy); c.lineTo(dx - w * 0.45, h); c.lineTo(dx - w * 0.2, fy); c.closePath(); c.fill(); }
c.fillStyle = '#0e0e14'; c.beginPath(); c.moveTo(dx + dw, fy - dh); c.lineTo(dx + dw + dw * 0.5, fy - dh - 10 * s); c.lineTo(dx + dw + dw * 0.5, fy + 6 * s); c.lineTo(dx + dw, fy); c.fill();
var sz = w < 500 ? 15 : 21;
text(c, w, h * 0.08, 'Irgendwo, vor vielen Jahren, flackert in einem Flur ein Licht.', Math.min(1, t / 1.5), sz);
text(c, w, h * 0.08 + sz * 1.6, 'Lang. Lang. Kurz. Wie ein Gruß.', Math.min(1, (t - 3) / 1.5), sz, '#ffd8a0');
text(c, w, h * 0.94, 'Die kleine Lena zählt mit. Von da an lässt sie das Licht jeden Abend brennen.', Math.min(1, (t - 6) / 1.5), w < 500 ? 13 : 17, MU);
if (t > 12) { c.fillStyle = 'rgba(7,8,10,' + Math.min(1, (t - 12) / 1.5) + ')'; c.fillRect(0, 0, w, h); }
if (t > 13.5) p.ph = 'done';
}
E.draw = function (c, e, w, h, time, dt) {
var p = e.pre;
var tb = document.getElementById('toasts'); if (tb) tb.style.visibility = p ? 'hidden' : '';
if (p) {
cur = e; p.t += dt;
if (p.ph === 'choice') drawChoice(c, p, w, h, time);
else if (p.ph === 'jump') drawJump(c, p, w, h);
else if (p.ph === 'echo') drawEcho(c, p, w, h);
if (p.ph === 'done') e.pre = null;
e.t = 0; return;
}
closeUI(); draw0(c, e, w, h, time, dt);
};
var epi0 = W.epilogue;
W.epilogue = function (S) {
var out = epi0(S), last = out.pop(), add = [];
if (S.flags.choice === 'laut') add.push('Der letzte Sprung hat dich noch einmal Jahre gekostet. Dafür ist die Stille fort, irgendwo hinter dem Rand der Karte, einem Echo hinterher.', 'Später erzählt Lena dir von einer Nacht, als sie klein war. Das Licht im Flur flackerte, lang, lang, kurz. Seitdem hat sie es nie wieder ausgemacht.');
else if (S.ship === 'erbauer') add.push('Das Erbauer-Schiff steht leise auf dem Landefeld. Nachts schaut Lena manchmal lange in den Himmel, dorthin, wo Sterne fehlen.');
if (S.flags.samBye) add.push('Manchmal siehst du am Himmel ein kleines Licht, das sich bewegt. Du weißt, dass er es nicht ist. Du winkst trotzdem.');
return out.concat(add, [last]);
};
})(window);
