const F = {
    a122: { n: '122 cm', d: 122, u: 6.1, min: 1 },
    a80: { n: '80 cm', d: 80, u: 4, min: 1 },
    a80r: { n: '80 cm ridotto 5-10', d: 80, u: 4, min: 5 },
    a40: { n: '40 cm indoor', d: 40, u: 2, min: 1 },
    a40t: { n: '40 cm tripla verticale', d: 40, u: 2, min: 6, tri: 1 },
    c80: { n: 'Campagna 80 cm', d: 80, u: 80 / 12, min: 1, field: 1, disabled: 1 },
    c40: { n: 'Campagna 40 cm', d: 40, u: 40 / 12, min: 1, field: 1, disabled: 1 }
};
const COL = ['#fff', '#fff', '#222', '#222', '#35a7e0', '#35a7e0', '#e8403a', '#e8403a', '#ffdf2b', '#ffdf2b'];
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } };
const DROPBOX_APP_KEY = 's2boicb38vbrpz2', DROPBOX_REDIRECT_URI = 'https://emjay79.github.io/Score/', DROPBOX_OAUTH_KEY = 'score-dropbox-oauth';
let cfg = { mode: 'Allenamento', names: [''], face: 'a122', club: '', ends: 10, per: 6, input: 'tasti', comp: false, timer: true, dist: '18' };
let S = load('arco-now', null), hist = load('arco-hist', []), view = 'home', msg = '', dl = null, ask = null, shown = null, autoView = null, dropboxToken = null;
let historyFilters = { face: 'all', dist: 'all' }, shotTimerAudio = null, screenWakeLock = null, screenWakeLockRequest = null, screenWakeLockFailed = false, screenWakeLockMessage = '';
if (window.claude?.use) claude.use('downloads').then(d => { dl = d; render() });

const top_ = f => f.field ? 6 : 10, rings = f => f.field ? 6 : 10;
function circles(f, cy) {
    let h = ''; const max = rings(f) - f.min + 1;
    for (let r = max; r > 0; r--) {
        const s = top_(f) + 1 - r, c = f.field ? (s > 4 ? '#ffdf2b' : '#222') : COL[s - 1];
        h += `<circle cx="0" cy="${cy}" r="${r}" fill="${c}" stroke="${c == '#222' ? '#ddd' : '#222'}" stroke-width=".04"/>`
    }
    return h + `<circle cx="0" cy="${cy}" r=".5" fill="none" stroke="#222" stroke-width=".04"/>`
}
const centers = f => f.tri ? [-11, 0, 11] : [0];
function box(f) { const r = rings(f) - f.min + 1 + .7; return f.tri ? [-r - 3, -11 - r, 2 * r + 6, 22 + 2 * r] : [-r, -r, 2 * r, 2 * r] }
const face = f => `<svg viewBox="${box(f).join(' ')}">${centers(f).map(y => circles(f, y)).join('')}</svg>`;

let step = 1;
function go(n) { if (n > step) { step = n; setTimeout(() => [...document.querySelectorAll('#app h2')].pop().scrollIntoView({ behavior: 'smooth' })) } }
function home() { return homeAll().split('<h2>').slice(0, step + 1).join('<h2>') + (step == 2 ? '<p><button class="go" data-a="ok">Avanti</button></p>' : '') }
function homeAll() {
    const tri = F[cfg.face]?.tri;
    if (tri) cfg.per = 3;
    return `<div class="hero"><h1>Segnapunti Tiro con Arco</h1></div>
${S ? '<button class="go" data-a="resume">Riprendi la sessione in corso</button>' : ''}
<h2>Tipo di sessione</h2><div class="row">${['Allenamento', 'Gara'].map(m => `<button data-a="mode" data-v="${m}" aria-pressed="${step > 1 && cfg.mode == m}">${m}</button>`).join('')}</div>
<h2>Arcieri</h2><div class="archer-form"><div class="row"><label>Partecipanti <input type="number" id="np" min="1" max="12" value="${cfg.names.length}"></label></div>
<div class="row">${cfg.names.map((n, i) => `<input data-n="${i}" placeholder="Arciere ${i + 1}" value="${esc(n)}">`).join('')}</div>
<div class="row"><label>Società <input data-c="club" value="${esc(cfg.club ?? '')}"></label></div></div>
<h2>Bersaglio</h2><div class="faces">${Object.entries(F).filter(([, f]) => !f.disabled).map(([k, f]) => `<button data-a="face" data-v="${k}" aria-pressed="${step > 3 && cfg.face == k}">${face(f)}${f.n}</button>`).join('')}</div>
<h2>Volé</h2><div class="row"><label>Numero <select data-c="ends">${[10, 12].map(n => `<option ${cfg.ends == n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
<label>Frecce <select data-c="per" ${tri ? 'disabled' : ''}>${(tri ? [3] : [3, 6]).map(n => `<option ${cfg.per == n ? 'selected' : ''}>${n}</option>`).join('')}</select>${tri ? '<small>Il bersaglio triplo permette 3 frecce per volée.</small>' : ''}</label>
<label>Distanza (m) <select data-c="dist">${[18, 25, 40, 50, 60, 70].map(n => `<option ${cfg.dist == n ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
${F[cfg.face].d == 40 ? `<p><label><input type="checkbox" data-c="comp" ${cfg.comp ? 'checked' : ''}> Compound indoor (il 10 vale solo nel cerchio interno)</label></p>` : ''}
${cfg.mode == 'Allenamento' ? `<p><label><input type="checkbox" data-c="timer" ${cfg.timer ? 'checked' : ''}> Timer di tiro (40 secondi per freccia, con segnale acustico)</label></p>` : ''}
<button class="go" data-a="start">Inizia a segnare</button>`}

const val = (a, f) => a.v == 'M' ? 0 : a.v == 'X' ? top_(f) : +a.v;
const sum = (l, f) => l.reduce((t, a) => t + val(a, f), 0);
const avg = (l, f) => l.length ? (sum(l, f) / l.length).toFixed(2).replace('.', ',') : '–';
function shotTimerDuration() { return Math.max(1, +S.per || 3) * 40000 }
function formatShotTimer(milliseconds) {
    const seconds = Math.ceil(Math.max(0, milliseconds) / 1000);
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}
function playShotTimerSignal() {
    if (!shotTimerAudio || shotTimerAudio.state != 'running') return false;
    const start = shotTimerAudio.currentTime;
    [0, .28].forEach(delay => {
        const oscillator = shotTimerAudio.createOscillator(), gain = shotTimerAudio.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = 880;
        gain.gain.setValueAtTime(.0001, start + delay);
        gain.gain.exponentialRampToValueAtTime(.2, start + delay + .02);
        gain.gain.exponentialRampToValueAtTime(.0001, start + delay + .2);
        oscillator.connect(gain);
        gain.connect(shotTimerAudio.destination);
        oscillator.start(start + delay);
        oscillator.stop(start + delay + .21);
    });
    return true;
}
async function prepareShotTimerAudio() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) throw new Error('Il browser non supporta il segnale acustico.');
    if (!shotTimerAudio || shotTimerAudio.state == 'closed') shotTimerAudio = new AudioContext();
    if (shotTimerAudio.state != 'running') await shotTimerAudio.resume();
    if (S?.timerAlertPending && playShotTimerSignal()) {
        S.timerAlertPending = false;
        store('arco-now', S);
        const status = $('shot-timer-status');
        if (status) status.textContent = 'Tempo scaduto.';
    }
}
function timerPanel() {
    if (S.mode != 'Allenamento' || !S.timer) return '';
    const duration = shotTimerDuration();
    const remaining = S.timerEndsAt ? Math.max(0, S.timerEndsAt - Date.now()) : S.timerExpired ? 0 : duration;
    const running = Boolean(S.timerEndsAt && remaining > 0);
    const status = S.timerExpired
        ? S.timerAlertPending ? 'Tempo scaduto; segnale acustico non riprodotto.' : 'Tempo scaduto.'
        : `Durata: ${S.per} frecce, ${duration / 1000} secondi.`;
    return `<section class="shot-timer" aria-label="Timer di tiro"><div><b>Timer di tiro</b><output id="shot-timer-display" role="timer" aria-live="off">${formatShotTimer(remaining)}</output><span id="shot-timer-status" role="status">${status}</span></div><button id="shot-timer-button" data-a="${running ? 'timerStop' : 'timerStart'}">${running ? 'Ferma e azzera' : S.timerExpired ? 'Riavvia timer' : 'Avvia timer'}</button></section>`;
}
function tickShotTimer() {
    if (!S?.timer || !S.timerEndsAt) return;
    const remaining = S.timerEndsAt - Date.now(), display = $('shot-timer-display');
    if (display) display.textContent = formatShotTimer(remaining);
    if (remaining > 0) return;
    S.timerEndsAt = null;
    S.timerExpired = true;
    S.timerAlertPending = !playShotTimerSignal();
    store('arco-now', S);
    if (display) display.textContent = '00:00';
    const status = $('shot-timer-status');
    if (status) status.textContent = S.timerAlertPending ? 'Tempo scaduto; segnale acustico non riprodotto.' : 'Tempo scaduto.';
    const button = $('shot-timer-button');
    if (button) { button.dataset.a = 'timerStart'; button.textContent = 'Riavvia timer' }
}
function resetShotTimer() {
    if (!S) return;
    S.timerEndsAt = null;
    S.timerExpired = false;
    S.timerAlertPending = false;
}
async function startShotTimer() {
    let audioError = null;
    try { await prepareShotTimerAudio() } catch (e) { audioError = e }
    S.timerEndsAt = Date.now() + shotTimerDuration();
    S.timerExpired = false;
    store('arco-now', S);
    msg = audioError ? `Timer avviato senza segnale acustico: ${audioError.message}` : '';
    render();
}
function stopShotTimer() {
    resetShotTimer();
    store('arco-now', S);
    render();
}
function updateScreenWakeLockMessage(message) {
    screenWakeLockMessage = message;
    const status = $('screen-wake-lock-status');
    if (status) status.textContent = message;
}
function syncScreenWakeLock() {
    if (view != 'play' || !S) {
        screenWakeLockFailed = false;
        updateScreenWakeLockMessage('');
        if (screenWakeLock) {
            const lock = screenWakeLock;
            screenWakeLock = null;
            lock.release().catch(e => console.error('Wake Lock release failed', e));
        }
        return;
    }
    if (document.visibilityState != 'visible' || screenWakeLock || screenWakeLockRequest || screenWakeLockFailed) return;
    if (!navigator.wakeLock) {
        screenWakeLockFailed = true;
        updateScreenWakeLockMessage('Il browser non supporta Wake Lock: lo schermo potrebbe bloccarsi.');
        return;
    }
    try {
        const request = navigator.wakeLock.request('screen');
        screenWakeLockRequest = request;
        request.then(lock => {
            if (screenWakeLockRequest == request) screenWakeLockRequest = null;
            if (view != 'play' || !S || document.visibilityState != 'visible') {
                lock.release().catch(e => console.error('Wake Lock release failed', e));
                return;
            }
            screenWakeLock = lock;
            updateScreenWakeLockMessage('');
            lock.addEventListener('release', () => {
                if (screenWakeLock == lock) screenWakeLock = null;
                if (view == 'play' && document.visibilityState == 'visible') {
                    screenWakeLockFailed = false;
                    requestAnimationFrame(syncScreenWakeLock);
                }
            });
        }).catch(e => {
            if (screenWakeLockRequest == request) screenWakeLockRequest = null;
            if (view != 'play' || !S || document.visibilityState != 'visible') return;
            screenWakeLockFailed = true;
            updateScreenWakeLockMessage(`Schermo sempre acceso non disponibile: ${e.message}`);
        });
    } catch (e) {
        screenWakeLockFailed = true;
        updateScreenWakeLockMessage(`Schermo sempre acceso non disponibile: ${e.message}`);
    }
}
const dots = (l, f) => l.map(a => a.x != null ? dot(a.x, a.y + centers(f)[a.s || 0], a.v == 'M' ? '#777' : a.o && a.o != a.v ? '#999' : '#19c37d') : '').join('');
function fix(l, f) {
    l.forEach(a => a.v = a.o ?? a.v); if (!f.tri) return;
    for (let g = 0; g < l.length; g += 3) [0, 1, 2].forEach(i => l.slice(g, g + 3).filter(a => a.s === i && a.v != 'M').sort((a, b) => val(a, f) - val(b, f) || (a.v == 'X') - (b.v == 'X')).slice(1).forEach(a => a.v = 'M'))
}
const emptyM = (l, f) => {
    if (!f.tri) return ''; let h = ''; for (let g = 0; g < l.length; g += 3) {
        const r = rings(f) - f.min + 1 + .7;
        const t = l.slice(g, g + 3);
        const free = [0, 1, 2].filter(i => !t.some(a => a.s === i && a.v != 'M'));
        t.filter(a => a.o != null && a.o != a.v && a.v == 'M').forEach((a, k) => {
            if (free[k] == null) return;
            const cy = centers(f)[free[k]];
            const y = cy - 1.1;
            h += `<rect x="${r + .5}" y="${y}" width="2.2" height="2.2" rx=".35" fill="#d00"/><text x="${r + 1.6}" y="${y + 1.65}" text-anchor="middle" font-size="1.55" font-weight="700" fill="#fff">M</text>`;
        })
    } return h
};
const keys = f => { const k = ['X']; for (let s = top_(f); s >= f.min; s--)if (!(s == 10 && S.comp && f.d == 40 && !f.field)) k.push(s); k.push('M'); return k };
const cur = () => S.data[S.a][S.e];

function tint(v, f) { if (v == null) return ''; const s = v == 'X' ? top_(f) : +v, c = v == 'M' ? '#bbb' : f.field ? (s > 4 ? '#ffdf2b' : '#222') : COL[s - 1]; return `background:${c};color:${c == '#222' ? '#fff' : '#111'}` }
function impactMean(l, f) {
    if (f.tri) return null;
    const hits = l.filter(a => a.x != null && a.y != null);
    if (hits.length < 2) return null;
    return {
        x: hits.reduce((total, a) => total + a.x, 0) / hits.length,
        y: hits.reduce((total, a) => total + a.y + centers(f)[a.s || 0], 0) / hits.length
    };
}
const meanImpactMarker = p => `<circle pointer-events="none" cx="${p.x}" cy="${p.y}" r=".975" fill="#ff00c8" fill-opacity=".5" stroke="#000" stroke-width=".15"/>`;
function play() {
    const f = F[S.face], l = cur();
    const mean = impactMean(l, f);
    const score = `<div class="row slots">${Array.from({ length: S.per }, (_, i) => `<span style="${tint(l[i]?.v, f)}">${l[i]?.v ?? ''}</span>`).join('')}<b class="tot">${sum(l, f)}</b></div><p class="mut">Media freccia ${avg(l, f)}</p>`;
    return `${S.input == 'tasti' ? `<h2>${esc(S.names[S.a])}: volée ${S.e + 1} di ${S.ends}</h2>${score}${f.tri ? '<p class="mut">Ogni volée contiene al massimo 3 frecce. Una sola freccia valida per faccia: le altre sulla stessa faccia valgono M.</p>' : ''}` : ''}
${timerPanel()}
<p id="screen-wake-lock-status" class="mut" role="status">${esc(screenWakeLockMessage)}</p>
<div class="row">${['tasti', 'bersaglio'].map(t => `<button data-a="input" data-v="${t}" aria-pressed="${S.input == t}">${t == 'tasti' ? 'Tastierino' : 'Bersaglio'}</button>`).join('')}</div>
${S.input == 'tasti' ? `<p class="keys">${keys(f).map(k => { const s = k == 'X' ? top_(f) : k, c = k == 'M' ? '#bbb' : f.field ? (s > 4 ? '#ffdf2b' : '#222') : COL[s - 1]; return `<button data-a="key" data-v="${k}" style="background:${c};${c == '#222' ? 'color:#fff' : ''}">${k}</button>` }).join('')}</p>`
            : `<p class="mut">Tocca, trascina per correggere: il punteggio appare accanto al punto selezionato. ${f.tri ? 'Lo zoom resta statico sulla faccia selezionata e torna normale appena posizionata la freccia. ' : ''}Fuori dal bersaglio vale M.${f.tri ? ' Solo 3 frecce per volée: una sola freccia valida per faccia, altrimenti vale M.' : ''}</p><div class="target-layout"><aside class="target-score"><h3>${esc(S.names[S.a])}: volée ${S.e + 1}/${S.ends}</h3>${score}${mean ? '<p class="impact-legend"><span aria-hidden="true"></span>Media impatti</p>' : ''}</aside><svg id="tgt" viewBox="${(autoView || box(f)).join(' ')}">${centers(f).map(y => circles(f, y)).join('')}${dots(l, f)}${mean ? meanImpactMarker(mean) : ''}${emptyM(l, f)}<g id="pre"></g></svg></div>`}
<div class="row bar"><button data-a="undo">Cancella ultima</button><button data-a="prev">Indietro</button><button class="go" data-a="next" ${l.length < S.per ? 'disabled style="opacity:.5"' : ''}>Conferma volée</button><button data-a="card">Vedi score</button></div>`
}
const dot = (x, y, c) => `<circle cx="${x}" cy="${y}" r=".22" fill="${c}" stroke="#000" stroke-width=".07"/>`;

function add(v, pos) { if (cur().length >= S.per) return; cur().push({ v, o: v, ...pos }); fix(cur(), F[S.face]); store('arco-now', S); render() }
function point(ev) {
    const s = $('tgt'), offset = ev.pointerType == 'touch' && F[S.face].tri ? { x: 24, y: 48 } : { x: 0, y: 0 };
    return new DOMPoint(ev.clientX - offset.x, ev.clientY - offset.y).matrixTransform(s.getScreenCTM().inverse());
}
function zoomAt(f, p) {
    const b = box(f), w = b[2] * 2 / 3, h = b[3] * 2 / 3;
    let cy = 0;
    if (f.tri) {
        cy = centers(f).reduce((nearest, y) => Math.abs(p.y - y) < Math.abs(p.y - nearest) ? y : nearest, centers(f)[0]);
    }
    autoView = [-w / 2, cy - h / 2, w, h];
}
function shot(p) {
    const f = F[S.face], c = centers(f); let i = 0; c.forEach((y, j) => { if (Math.abs(p.y - y) < Math.abs(p.y - c[i])) i = j });
    const x = p.x, y = p.y - c[i], d = Math.hypot(x, y); let s = d <= .5 ? 'X' : top_(f) + 1 - Math.max(1, Math.ceil(d));
    if (s != 'X' && s < f.min) s = 'M'; if (S.comp && f.d == 40 && !f.field && s == 10) s = 9;
    return [s, { x, y, s: i }]
}
function previewScore(p) {
    const [v, pos] = shot(p), candidate = { v, o: v, ...pos };
    const arrows = [...cur(), candidate].map(a => ({ ...a }));
    fix(arrows, F[S.face]);
    return candidate.v;
}
function preview(p) {
    const v = previewScore(p), view = autoView || box(F[S.face]), w = 1.8, h = 1.25, gap = 1;
    const x = Math.max(view[0], Math.min(view[0] + view[2] - w, p.x - w - gap));
    const y = Math.max(view[1], Math.min(view[1] + view[3] - h, p.y - h - gap));
    return `<circle cx="${p.x}" cy="${p.y}" r=".11" fill="#d100d1" stroke="#000" stroke-width=".035"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".225" fill="#fff" stroke="#172" stroke-width=".06"/><text x="${x + w / 2}" y="${y + .9}" text-anchor="middle" font-size=".8" font-weight="700" fill="#172">${v}</text>`;
}

const is18 = o => (o.face == 'a40' || o.face == 'a40t') && o.per == 3 && o.dist == 18;
function impactMapSvg(arrows, f, label) {
    const mean = impactMean(arrows, f);
    return `<div class="impact-map-item"><h4>${label}</h4><svg class="impact-map" role="img" aria-label="${label}" width="240" height="240" viewBox="${box(f).join(' ')}">${circles(f, 0)}${dots(arrows, f)}${mean ? meanImpactMarker(mean) : ''}</svg>${mean ? '<p class="impact-legend"><span aria-hidden="true"></span>Media impatti</p>' : ''}</div>`;
}
function impactSummary(o, i) {
    const f = F[o.face], arrows = o.data[i].flat().filter(a => a.x != null && a.y != null);
    if (!arrows.length) return '';
    const maps = f.tri
        ? centers(f).map((_, s) => {
            const singleFace = { ...f, tri: false };
            const faceArrows = arrows.filter(a => (a.s || 0) == s).map(a => ({ ...a, s: 0 }));
            return impactMapSvg(faceArrows, singleFace, `Bersaglio ${s + 1}`);
        }).join('')
        : impactMapSvg(arrows, f, 'Bersaglio');
    return `<div class="impact-summary"><h3>Riepilogo impatti — ${esc(o.names[i])}</h3><div class="impact-map-list">${maps}</div></div>`;
}
function sheets(o, i, f) {
    let run = 0, all = [0, 0, 0], out = ''; const n = v => o.data[i].flat().filter(a => val(a, f) == v).length;
    for (let st = 0; st < o.ends; st += 10) {
        let t = [0, 0, 0], rows = '';
        for (let e = st; e < st + 10; e++) {
            const l = o.data[i][e] || [], r = [...l].sort((a, b) => val(b, f) - val(a, f) || (b.v == 'X') - (a.v == 'X')), p = sum(l, f), c = v => l.filter(a => val(a, f) == v).length, h = l.length;
            run += p; t[0] += p; t[1] += c(10); t[2] += c(9);
            rows += `<tr><th>${o === S && e < o.ends ? `<button data-a="edit" data-v="${i},${e}">${e + 1}</button>` : e + 1}</th>${[0, 1, 2].map(k => `<td>${r[k]?.v ?? ''}</td>`).join('')}<td>${h ? p : ''}</td><td>${h ? run : ''}</td><td>${c(10) || ''}</td><td>${c(9) || ''}</td></tr>`
        }
        out += `<div class="sh"><div class="who"><p>Arciere: ${esc(o.names[i])}</p><p>Società: ${esc(o.club || '')}</p></div>
<table><tr><th class="nb"></th><th>1</th><th>2</th><th>3</th><th class="w">Pr.</th><th class="w">Tot.</th><th>10</th><th>9</th></tr>${rows}
<tr><td class="nb" colspan="5"><b>Totale</b></td><td>${st + 10 >= o.ends ? run : t[0]}</td><td>${(st + 10 >= o.ends ? n(10) : t[1]) || ''}</td><td>${(st + 10 >= o.ends ? n(9) : t[2]) || ''}</td></tr></table>
<div class="sign"><div>Arciere</div><div>Marcatore</div></div></div>`} return out
}
function table(o, forPdf = false) {
    const f = F[o.face]; let order = o.names.map((n, i) => i);
    const all = i => o.data[i].flat(), cnt = (i, x) => all(i).filter(a => x == 'X' ? a.v == 'X' : val(a, f) == top_(f)).length;
    const complete = o.data.every(player => player.length >= o.ends && player.slice(0, o.ends).every(l => l.length >= o.per));
    if (o.mode == 'Gara') order.sort((a, b) => sum(all(b), f) - sum(all(a), f) || cnt(b) - cnt(a) || cnt(b, 'X') - cnt(a, 'X'));
    if (is18(o) && !forPdf) return `<h1 class="noprint">Score ${o.mode.toLowerCase()} 18 m</h1><div class="grid">${order.map(i => sheets(o, i, f)).join('')}</div>` + order.map(i => `<p class="noprint">${esc(o.names[i])}: totale ${sum(all(i), f)}, media freccia ${avg(all(i), f)}, X ${cnt(i, 'X')}</p>${complete ? impactSummary(o, i) : ''}`).join('');
    const heading = `<h1>Score ${o.mode.toLowerCase()}</h1><p>${new Date(o.date).toLocaleDateString('it-IT')}, ${f.n}, ${esc(o.dist)} m, ${o.ends} volée da ${o.per} frecce</p>`;
    const sections = order.map((i, pos) => {
        let run = 0; const t = all(i);
        return `<section><h2>${o.mode == 'Gara' ? pos + 1 + '° ' : ''}${esc(o.names[i])}</h2><div class="scroll"><table><tr><th>Volée</th><th colspan="${o.per}">Frecce</th><th>Tot.</th><th>Progr.</th><th>Media</th></tr>
${o.data[i].map((l, e) => { const r = [...l].sort((a, b) => val(b, f) - val(a, f) || (b.v == 'X') - (a.v == 'X')); run += sum(l, f); return `<tr><td>${o === S ? `<button class="noprint" data-a="edit" data-v="${i},${e}">${e + 1} ✎</button>` : e + 1}</td>${Array.from({ length: o.per }, (_, k) => `<td>${r[k]?.v ?? ''}</td>`).join('')}<td>${l.length ? sum(l, f) : ''}</td><td>${l.length ? run : ''}</td><td>${avg(l, f)}</td></tr>` }).join('')}</table></div>
<p><b>Totale ${sum(t, f)}</b> su ${t.length} frecce. Media freccia ${avg(t, f)}. ${f.field ? '6' : '10+X'}: ${cnt(i)}, X: ${cnt(i, 'X')}.</p>${complete ? impactSummary(o, i) : ''}${o.mode == 'Gara' ? '<div class="sign"><div>Firma arciere</div><div>Firma marcatore</div></div>' : ''}</section>`
    });
    return forPdf
        ? sections.map(section => `<div class="pdf-player">${heading}${section}</div>`).join('')
        : heading + sections.join('');
}

function card() {
    const o = shown || S; return table(o) + `<div class="row noprint">
${o === S ? '<button data-a="resume">Torna all’inserimento</button><button class="go" data-a="save">Salva nello storico</button>' : ''}
${!window.claude || dl ? '<button data-a="csv">Esporta CSV</button>' : ''}
${window.location.origin + window.location.pathname == DROPBOX_REDIRECT_URI ? '<button data-a="dropboxCsv">Salva CSV su Dropbox</button><button data-a="dropboxPdf">Salva PDF su Dropbox</button>' : ''}
${window.claude ? '<span class="mut">Per stampare o salvare in PDF usa Esporta → PDF nel menu dell’artifact.</span>' : '<button data-a="print">Stampa / PDF</button>'}</div>`
}

function historyChart() {
    const faces = [...new Set(hist.map(o => o.face))].filter(face => F[face]);
    const distances = [...new Set(hist.map(o => String(o.dist)))].sort((a, b) => +a - +b);
    if (!faces.includes(historyFilters.face)) historyFilters.face = 'all';
    if (!distances.includes(historyFilters.dist)) historyFilters.dist = 'all';
    const filters = `<div class="row history-chart-filters"><label>Bersaglio <select data-history-filter="face"><option value="all" ${historyFilters.face == 'all' ? 'selected' : ''}>Tutti</option>${faces.map(face => `<option value="${face}" ${historyFilters.face == face ? 'selected' : ''}>${esc(F[face].n)}</option>`).join('')}</select></label><label>Distanza <select data-history-filter="dist"><option value="all" ${historyFilters.dist == 'all' ? 'selected' : ''}>Tutte</option>${distances.map(dist => `<option value="${esc(dist)}" ${historyFilters.dist == dist ? 'selected' : ''}>${esc(dist)} m</option>`).join('')}</select></label></div>`;
    const sessions = hist.filter(o => (historyFilters.face == 'all' || o.face == historyFilters.face) && (historyFilters.dist == 'all' || String(o.dist) == historyFilters.dist)).sort((a, b) => a.date.localeCompare(b.date));
    if (!sessions.length) return `<section class="history-chart-panel"><h2>Andamento media freccia</h2>${filters}<p class="mut">Nessuna sessione corrisponde ai filtri selezionati.</p></section>`;
    const series = new Map();
    sessions.forEach((o, sessionIndex) => {
        const f = F[o.face], byName = new Map();
        o.names.forEach((name, i) => {
            const key = name.trim().toLocaleLowerCase(), arrows = o.data[i]?.flat() || [];
            if (!key || !arrows.length) return;
            const player = byName.get(key) || { name: name.trim(), arrows: [] };
            player.arrows.push(...arrows);
            byName.set(key, player);
        });
        byName.forEach((player, key) => {
            const playerSeries = series.get(key) || { name: player.name, points: [] };
            playerSeries.points.push({
                sessionIndex,
                average: sum(player.arrows, f) / player.arrows.length,
                date: o.date
            });
            series.set(key, playerSeries);
        });
    });

    const players = [...series.values()].sort((a, b) => a.name.localeCompare(b.name));
    if (!players.some(player => player.points.length)) return `<section class="history-chart-panel"><h2>Andamento media freccia</h2>${filters}<p class="mut">Non ci sono punteggi da rappresentare nel grafico.</p></section>`;

    const colors = ['#176b87', '#d04437', '#548235', '#8054a2', '#bd7b00', '#247a70', '#b03a73', '#536878'];
    const width = Math.max(640, sessions.length * 78 + 60), height = 280;
    const left = 42, right = width - 18, top = 14, bottom = height - 42;
    const x = index => sessions.length == 1 ? (left + right) / 2 : left + index * (right - left) / (sessions.length - 1);
    const y = average => bottom - average / 10 * (bottom - top);
    const grid = Array.from({ length: 6 }, (_, i) => {
        const value = i * 2, cy = y(value);
        return `<g><line x1="${left}" y1="${cy}" x2="${right}" y2="${cy}" stroke="var(--line)"/><text x="${left - 8}" y="${cy + 4}" text-anchor="end" fill="var(--mut)">${value}</text></g>`;
    }).join('');
    const dates = sessions.map((o, i) => `<text x="${x(i)}" y="${height - 17}" text-anchor="middle" fill="var(--mut)">${new Date(o.date).toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: '2-digit' })}</text>`).join('');
    const lines = players.map((player, i) => {
        const color = colors[i % colors.length];
        const points = player.points.map(point => `${x(point.sessionIndex)},${y(point.average)}`).join(' ');
        const markers = player.points.map(point => `<circle cx="${x(point.sessionIndex)}" cy="${y(point.average)}" r="4" fill="${color}"><title>${esc(player.name)} — ${new Date(point.date).toLocaleDateString('it-IT')}: ${point.average.toFixed(2).replace('.', ',')}</title></circle>`).join('');
        return `<g><polyline points="${points}" fill="none" stroke="${color}" stroke-width="2"/>${markers}</g>`;
    }).join('');
    const legend = players.map((player, i) => `<span class="history-chart-label"><i style="background:${colors[i % colors.length]}"></i>${esc(player.name)}</span>`).join('');

    return `<section class="history-chart-panel"><h2>Andamento media freccia</h2><p class="mut">Media per sessione, per arciere.</p>${filters}<div class="history-chart-scroll"><svg class="history-chart" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Andamento della media freccia per arciere"><title>Andamento della media freccia per arciere</title>${grid}${dates}${lines}</svg></div><div class="history-chart-legend">${legend}</div></section>`;
}
function history_() { return `<h1>Storico</h1>` + (hist.length ? historyChart() + [...hist].sort((a, b) => b.date.localeCompare(a.date)).map(o => `<div class="row" style="margin:8px 0"><button data-a="open" data-v="${o.id}">${new Date(o.date).toLocaleDateString('it-IT')}, ${o.mode}, ${F[o.face].n}: ${esc(o.names.join(', '))}</button><button data-a="del" data-v="${o.id}">${ask == o.id ? 'Conferma eliminazione' : 'Elimina'}</button></div>`).join('') : '<p>Nessuna sessione salvata. Completa uno score e premi “Salva nello storico”.</p>') }

function csvData(o) {
    const f = F[o.face], q = s => { s = String(s); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"' };
    let t = ['Data', 'Tipo', 'Bersaglio', 'Distanza', 'Arciere', 'Volée', ...Array.from({ length: o.per }, (_, i) => `Freccia ${i + 1}`), 'Totale', 'Media'].map(q).join(';') + '\n';
    o.names.forEach((n, i) => o.data[i].forEach((l, e) => t += [o.date.slice(0, 10), o.mode, f.n, o.dist, n, e + 1, ...Array.from({ length: o.per }, (_, arrow) => l[arrow]?.v ?? ''), sum(l, f), avg(l, f)].map(q).join(';') + '\n'));
    return '\ufeff' + t
}
async function csv() {
    const o = shown || S, data = csvData(o), filename = `score-${o.date.slice(0, 10)}.csv`;
    if (dl) { try { await dl.save({ filename, data }) } catch (e) { msg = 'File non salvato. Riprova se vuoi scaricarlo.'; render() } return }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'text/csv' })); a.download = filename; a.click()
}

function loadPdfLibrary() {
    if (window.html2pdf) return Promise.resolve();
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.2/html2pdf.bundle.min.js';
        script.integrity = 'sha384-aBc0BOllaGWrQx51DYt978St/L7B+21jzNGc4N/jnGD0NxGwj8S/ftRgW0AkXIak';
        script.crossOrigin = 'anonymous';
        script.onload = resolve;
        script.onerror = () => reject(new Error('Libreria PDF non disponibile. Controlla la connessione e riprova.'));
        document.head.append(script);
    });
}

async function pdfBlob(o) {
    await loadPdfLibrary();
    const element = document.createElement('div');
    element.className = 'pdf-export';
    element.innerHTML = table(o, true);
    element.querySelectorAll('button').forEach(button => button.replaceWith(document.createTextNode(button.textContent)));
    Object.assign(element.style, { width: '100%', padding: '16px', background: '#fff', color: '#000', visibility: 'hidden' });
    for (const [property, value] of Object.entries({ '--bg': '#fff', '--card': '#fff', '--ink': '#000', '--mut': '#333', '--line': '#888' })) {
        element.style.setProperty(property, value);
    }
    document.body.append(element);
    try {
        const worker = window.html2pdf().set({
            margin: 8,
            image: { type: 'jpeg', quality: .95 },
            html2canvas: { scale: 1.5, useCORS: true, windowWidth: window.innerWidth },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak: { mode: ['css', 'legacy'] }
        }).from(element);
        await worker.toContainer();
        const clone = (await worker.get('container')).querySelector('.pdf-export');
        if (!clone) throw new Error('Impossibile preparare il contenuto del PDF.');
        clone.style.visibility = 'visible';
        element.remove();
        await worker.toPdf();
        return await worker.output('blob');
    } finally {
        element.remove();
    }
}

function randomDropboxString() {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
}
function base64Url(data) {
    return btoa(String.fromCharCode(...new Uint8Array(data))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function getDropboxExport(pending) {
    if (pending.historyId != null) return hist.find(o => String(o.id) == String(pending.historyId));
    return S;
}
function restoreDropboxCard(pending) {
    view = 'card';
    shown = pending?.historyId != null ? hist.find(o => String(o.id) == String(pending.historyId)) || null : null;
}
async function beginDropboxAuth(kind) {
    if (window.location.origin + window.location.pathname != DROPBOX_REDIRECT_URI) throw new Error('Apri l’app dal suo indirizzo GitHub Pages per collegare Dropbox.');
    const verifier = randomDropboxString(), state = randomDropboxString();
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    const challenge = base64Url(digest);
    const pending = { kind, verifier, state, historyId: shown?.id ?? null };
    sessionStorage.setItem(DROPBOX_OAUTH_KEY, JSON.stringify(pending));
    const url = new URL('https://www.dropbox.com/oauth2/authorize');
    url.searchParams.set('client_id', DROPBOX_APP_KEY);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('redirect_uri', DROPBOX_REDIRECT_URI);
    url.searchParams.set('code_challenge', challenge);
    url.searchParams.set('code_challenge_method', 'S256');
    url.searchParams.set('token_access_type', 'online');
    url.searchParams.set('scope', 'files.content.write');
    url.searchParams.set('state', state);
    window.location.assign(url);
}
async function createDropboxFile(blob, filename) {
    if (!dropboxToken) throw new Error('Autorizzazione Dropbox mancante.');
    const response = await fetch('https://content.dropboxapi.com/2/files/upload', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${dropboxToken}`,
            'Dropbox-API-Arg': JSON.stringify({ path: `/${filename}`, mode: 'overwrite', autorename: false, mute: true }),
            'Content-Type': 'application/octet-stream'
        },
        body: blob
    });
    if (!response.ok) {
        let details = '';
        try { details = (await response.json()).error_summary } catch (e) { details = response.statusText }
        throw new Error(details || `Errore Dropbox ${response.status}.`);
    }
}
async function dropboxExport(kind) {
    try {
        const o = shown || S;
        if (!o) throw new Error('Nessuno score da esportare.');
        if (!dropboxToken) {
            await beginDropboxAuth(kind);
            return;
        }
        const extension = kind == 'csv' ? 'csv' : 'pdf';
        const filename = `score-${o.date.slice(0, 10)}-${o.id}.${extension}`;
        const blob = kind == 'csv'
            ? new Blob([csvData(o)], { type: 'text/csv;charset=utf-8' })
            : await pdfBlob(o);
        await createDropboxFile(blob, filename);
        msg = `${extension.toUpperCase()} salvato nella cartella Dropbox dell’app.`;
    } catch (e) {
        msg = `Salvataggio Dropbox non riuscito: ${e.message}`;
    }
    render();
}
async function finishDropboxAuth() {
    const params = new URLSearchParams(location.search);
    if (!params.has('code') && !params.has('error')) return;
    let pending;
    try {
        pending = JSON.parse(sessionStorage.getItem(DROPBOX_OAUTH_KEY) || 'null');
    } catch (e) {
        msg = 'Dati temporanei Dropbox non leggibili. Riprova l’esportazione.';
    }
    if (pending) restoreDropboxCard(pending);
    const code = params.get('code'), state = params.get('state'), error = params.get('error_description') || params.get('error');
    history.replaceState(null, '', DROPBOX_REDIRECT_URI);
    try {
        if (error) throw new Error(error);
        if (!pending || state != pending.state) throw new Error('Verifica OAuth non riuscita. Riprova a collegare Dropbox.');
        const response = await fetch('https://api.dropboxapi.com/oauth2/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                code,
                grant_type: 'authorization_code',
                client_id: DROPBOX_APP_KEY,
                redirect_uri: DROPBOX_REDIRECT_URI,
                code_verifier: pending.verifier
            })
        });
        const token = await response.json();
        if (!response.ok) throw new Error(token.error_description || token.error || `Errore OAuth ${response.status}.`);
        dropboxToken = token.access_token;
        const o = getDropboxExport(pending);
        if (!o) throw new Error('Score non trovato dopo il ritorno da Dropbox.');
        const extension = pending.kind == 'csv' ? 'csv' : 'pdf';
        const filename = `score-${o.date.slice(0, 10)}-${o.id}.${extension}`;
        const blob = extension == 'csv'
            ? new Blob([csvData(o)], { type: 'text/csv;charset=utf-8' })
            : await pdfBlob(o);
        await createDropboxFile(blob, filename);
        msg = `${extension.toUpperCase()} salvato nella cartella Dropbox dell’app.`;
    } catch (e) {
        msg = `Salvataggio Dropbox non riuscito: ${e.message}`;
    } finally {
        sessionStorage.removeItem(DROPBOX_OAUTH_KEY);
        render();
    }
}

function render() {
    $('app').innerHTML = (msg ? `<p role="status"><b>${esc(msg)}</b></p>` : '') + ({ home, play, card, hist: history_ })[view]();
    syncScreenWakeLock();
    const s = $('tgt'); if (s) {
        let down = false;
        const pre = e => {
            const p = point(e);
            $('pre').innerHTML = preview(p);
        };
        s.onpointerdown = e => {
            down = true;
            s.setPointerCapture(e.pointerId);
            if (F[S.face].tri) {
                zoomAt(F[S.face], point(e));
                s.setAttribute('viewBox', autoView.join(' '));
            }
            pre(e);
        };
        s.onpointermove = e => { if (down) pre(e) };
        s.onpointerleave = () => { if (!down) $('pre').innerHTML = '' };
        s.onpointerup = e => {
            if (down) {
                down = false;
                const p = point(e);
                autoView = null;
                s.setAttribute('viewBox', box(F[S.face]).join(' '));
                add(...shot(p));
            }
        };
        s.onpointercancel = () => {
            down = false;
            autoView = null;
            s.setAttribute('viewBox', box(F[S.face]).join(' '));
            $('pre').innerHTML = '';
        }
    }
}

document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.historyFilter) { historyFilters[t.dataset.historyFilter] = t.value; render(); return }
    if (t.id == 'np') { const n = Math.min(12, Math.max(1, +t.value || 1)); cfg.names = Array.from({ length: n }, (_, i) => cfg.names[i] || ''); render() }
    if (t.dataset.c) {
        cfg[t.dataset.c] = t.type == 'checkbox' ? t.checked : t.value;
        if (t.dataset.c == 'per' && F[cfg.face].tri) cfg.per = 3;
    }
});
document.addEventListener('input', e => { if (e.target.dataset.n) cfg.names[e.target.dataset.n] = e.target.value });
document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, v = b.dataset.v; msg = '';
    if (a != 'del') ask = null;
    if (a == 'key') return add(v, {});
    if (a == 'csv') return csv();
    if (a == 'dropboxCsv') return dropboxExport('csv');
    if (a == 'dropboxPdf') return dropboxExport('pdf');
    if (a == 'print') return print();
    if (a == 'timerStart') return startShotTimer();
    if (a == 'timerStop') return stopShotTimer();
    if (a == 'home') { view = 'home'; shown = null; step = 1 }
    if (a == 'hist') { view = 'hist'; shown = null }
    if (a == 'mode') { cfg.mode = v; go(2) }
    if (a == 'ok') go(3);
    if (a == 'face') { cfg.face = v; autoView = null; if (F[v].tri) cfg.per = 3; if (F[v].d != 40) cfg.comp = false; go(4) }
    if (a == 'start') {
        if (S && !confirmStart) { confirmStart = true; msg = 'C’è una sessione non salvata: premi ancora “Inizia a segnare” per sostituirla.' } else {
            confirmStart = false;
            const ends = Math.min(40, Math.max(1, parseInt(cfg.ends) || 1)), names = cfg.names.map((n, i) => n.trim() || 'Arciere ' + (i + 1));
            const per = F[cfg.face].tri ? 3 : +cfg.per;
            autoView = null;
            S = { ...cfg, timer: cfg.mode == 'Allenamento' && cfg.timer, timerEndsAt: null, timerExpired: false, timerAlertPending: false, id: Date.now(), date: new Date().toISOString(), names, ends, per, a: 0, e: 0, data: names.map(() => Array.from({ length: ends }, () => [])) }; view = 'play'; shown = null
        }
    }
    if (a == 'resume') {
        view = 'play'; shown = null; autoView = null;
        if (S.timer && (S.timerEndsAt || S.timerAlertPending)) prepareShotTimerAudio().catch(e => { msg = `Segnale acustico non disponibile: ${e.message}`; render() });
    }
    if (a == 'input') { S.input = v; autoView = null }
    if (a == 'undo') { cur().pop(); fix(cur(), F[S.face]); autoView = null }
    if (a == 'next') {
        autoView = null;
        resetShotTimer();
        if (S.editReturn) {
            const { a, e, view: returnView } = S.editReturn;
            S.a = a; S.e = e;
            if (returnView) view = returnView;
            delete S.editReturn;
        }
        else if (S.a < S.names.length - 1) S.a++;
        else if (S.e < S.ends - 1) { S.a = 0; S.e++ }
        else view = 'card'
    }
    if (a == 'prev') { autoView = null; resetShotTimer(); if (S.a) S.a--; else if (S.e) { S.e--; S.a = S.names.length - 1 } }
    if (a == 'card') { view = 'card'; shown = null }
    if (a == 'edit') { if (!S.editReturn) S.editReturn = { a: S.a, e: S.e, view }; [S.a, S.e] = v.split(',').map(Number); view = 'play'; autoView = null }
    if (a == 'save') { resetShotTimer(); delete S.editReturn; const h = [...hist.filter(o => o.id != S.id), S]; if (store('arco-hist', h)) { hist = h; S = null; view = 'hist'; msg = 'Sessione salvata.' } else msg = 'Salvataggio non riuscito: esporta il CSV per non perdere i dati.' }
    if (a == 'open') { shown = hist.find(o => o.id == v); view = 'card' }
    if (a == 'del') { if (ask == v) { hist = hist.filter(o => o.id != v); store('arco-hist', hist); ask = null } else ask = v }
    store('arco-now', S); render(); if (['next', 'start', 'hist', 'card', 'home', 'open'].includes(a)) scrollTo(0, 0)
});
let confirmStart = false;
if (S) {
    if (S.timer == null) S.timer = S.mode == 'Allenamento';
    if (F[S.face].tri) {
        S.per = 3;
        S.data.forEach(arrows => arrows.forEach(l => l.splice(3)));
    }
    S.data.flat().forEach(l => fix(l, F[S.face]));
}
finishDropboxAuth();
render();
setInterval(tickShotTimer, 250);
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState == 'visible' && view == 'play') {
        screenWakeLockFailed = false;
        syncScreenWakeLock();
    }
});