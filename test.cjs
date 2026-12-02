// Run: node test.cjs  (fake page and fake network; the real leaderboard is never contacted)
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/index.html', 'utf8').match(/<script>([\s\S]*)<\/script>/)[1];

async function game(fetchImpl) {
    const handlers = {}, els = {}, frames = [];
    const el = () => ({ style: {}, value: '', textContent: '', listeners: {},
        addEventListener(t, f) { this.listeners[t] = f; }, focus() {}, blur() {}, append() {} });
    const ctx = new Proxy({}, { get: () => () => {}, set: () => true });
    const canvas = { ...el(), width: 600, height: 700, getContext: () => ctx };
    const on = (t, f) => handlers[t] = f;
    const sandbox = {
        document: { getElementById: id => els[id] ||= id === 'gameCanvas' ? canvas : el(), createElement: el, addEventListener: on },
        window: { addEventListener: on }, matchMedia: () => ({ matches: false }),
        fetch: fetchImpl, AbortSignal, setInterval() {}, requestAnimationFrame: f => frames.push(f), console: { warn() {} }
    };
    vm.createContext(sandbox);
    vm.runInContext(src, sandbox);
    await tick();
    return {
        run: c => vm.runInContext(c, sandbox), els, frames,
        key: (type, code, repeat = false) => handlers[type]({ code, repeat, target: {}, preventDefault() {} })
    };
}
const reply = body => Promise.resolve({ ok: true, json: () => Promise.resolve(body) });
const tick = () => new Promise(r => setImmediate(r));

(async () => {
    // Space during a slow leaderboard check must not restart and lose the score
    let release, slow = false;
    let g = await game(() => slow ? new Promise(r => release = () => r({ ok: true, json: async () => [] })) : reply([]));
    slow = true;
    g.run('resetGame(); score = 99; handleGameOver()');
    g.key('keydown', 'Space', true); g.key('keydown', 'Space');
    release(); await tick();
    assert.strictEqual(g.run('state'), 'entry');
    assert.strictEqual(g.run('finalScore'), 99);

    // Held Space never restarts from the game over screen; a fresh press does
    g.run("showGameOver()");
    g.key('keydown', 'Space', true);
    assert.strictEqual(g.run('state'), 'over');
    g.key('keydown', 'Space');
    assert.strictEqual(g.run('state'), 'playing');

    // Keys released on another screen do not stay stuck
    g = await game(() => reply([]));
    g.run('resetGame()'); g.key('keydown', 'ArrowLeft'); g.run('score = 50; handleGameOver()'); await tick();
    g.key('keyup', 'ArrowLeft');
    g.run('resetGame()');
    const x = g.run('player.x'); g.run('update()');
    assert.strictEqual(g.run('player.x'), x);

    // A rejected save keeps the form open with an error
    g = await game((u, o) => o.method === 'POST' ? Promise.resolve({ ok: false, status: 401 }) : reply([]));
    g.run('resetGame(); score = 50; handleGameOver()'); await tick();
    await g.run('saveNewScore()');
    assert.strictEqual(g.run('state'), 'entry');
    assert.match(g.els.formError.textContent, /Could not save/);

    // Every finished game reports a rank, saved or not
    const ranked = (u, o) => {
        if (o.method === 'POST') return Promise.resolve({ ok: true });
        if (!o.headers.Prefer) return reply([]);
        const range = u.includes('score=gt.') ? '0-0/2' : '0-0/7';
        return Promise.resolve({ ok: true, headers: { get: () => range } });
    };
    g = await game(ranked);
    g.run('resetGame(); score = 50; handleGameOver()'); await tick();
    await g.run('saveNewScore()'); await tick();
    assert.strictEqual(g.els.rankText.textContent, 'You ranked #3 of 7');
    g.run('resetGame(); score = 0; handleGameOver()'); await tick(); await tick();
    assert.strictEqual(g.els.rankText.textContent, 'This score would rank #3 of 8');
    g = await game(() => Promise.reject(new Error('offline')));
    g.run('resetGame(); score = 0; handleGameOver()'); await tick(); await tick();
    assert.match(g.els.rankText.textContent, /unavailable/);

    // Nothing scores in the frame the player dies
    g = await game(() => reply([]));
    g.run(`resetGame(); drones = [];
        enemies = [{x:100,y:100,r:20,speed:0,hp:1}, {x:player.x,y:player.y,r:20,speed:0,hp:1}];
        bullets = [{x:100,y:112,vx:0,vy:-12,size:4}]; update()`);
    assert.strictEqual(g.run('score'), g.run('finalScore'));

    // Unreachable leaderboard shows no made-up names
    g = await game(() => Promise.reject(new Error('offline')));
    assert.strictEqual(await g.run('fetchScores()'), null);

    // One second of play is 60 updates at both 60 Hz and 144 Hz
    for (const hz of [60, 144]) {
        g = await game(() => reply([]));
        g.run('resetGame(); player.r = -1000');
        for (let i = 1; i <= hz; i++) g.frames.shift()(i * 1000 / hz);
        assert.ok(Math.abs(g.run('frameCount') - 60) <= 1, `${hz} Hz: ${g.run('frameCount')}`);
    }
    // Shield break gives a moment of invincibility
    g = await game(() => reply([]));
    g.run(`resetGame(); player.shield = true; enemies = [{x:player.x,y:player.y,r:20,speed:0,hp:1}]; update();
        enemies = [{x:player.x,y:player.y,r:20,speed:0,hp:1}]; update()`);
    assert.strictEqual(g.run('state'), 'playing');
    assert.strictEqual(g.run('player.shield'), false);

    // Combo raises the multiplier; an escaped enemy resets it
    g.run('resetGame(); for (let i = 0; i < 5; i++) reward(0, 0, 10)');
    assert.strictEqual(g.run('score'), 60);
    g.run('enemies = [{x:50,y:900,r:20,speed:0,hp:1}]; update()');
    assert.strictEqual(g.run('combo'), 0);

    // Bomb needs a full charge and clears the screen
    g.run('resetGame(); enemies = [makeEnemy("splitter", 100, 100)]; useBomb()');
    assert.strictEqual(g.run('enemies.length'), 1);
    g.run('bombCharge = 100; useBomb()');
    assert.strictEqual(g.run('enemies.length + bombCharge'), 0);

    // A finished wave offers 3 upgrades; the 4th wave brings a boss that must die to end it
    g.run('resetGame(); player.r = -1000; waveFrames = WAVE_FRAMES; update()');
    assert.strictEqual(g.run('state + offered.length'), 'perk3');
    g.run('wave = 3; choosePerk(0)');
    assert.ok(g.run('wave === 4 && boss !== null'));
    g.run('waveFrames = WAVE_FRAMES; update()');
    assert.strictEqual(g.run('state'), 'playing');
    g.run('damageBoss(boss.hp); update()');
    assert.strictEqual(g.run('state'), 'perk');

    // A late wave with every enemy type, and a boss fight, run without errors
    g.run('resetGame(); wave = 9; player.r = -1000; keys.Space = true; for (let i = 0; i < 1700; i++) { update(); draw(); updateHud(); }');
    g.run('resetGame(); wave = 8; spawnBoss(); player.r = -1000; for (let i = 0; i < 900; i++) { update(); draw(); }');

    // A save writes only the columns visitors are allowed to write
    let body;
    g = await game((u, o) => { if (o.method === 'POST') body = o.body; return reply([]); });
    await g.run('postScore("A", 1)');
    assert.deepStrictEqual(Object.keys(JSON.parse(body)).sort(), ['name', 'score']);

    // Touch: dragging moves the ship and fires
    g.run('resetGame(); enemies = []');
    const area = g.els['play-area'];
    area.setPointerCapture = () => {};
    g.els.gameCanvas.getBoundingClientRect = () => ({ width: 300 });
    const finger = x => ({ pointerType: 'touch', pointerId: 1, clientX: x, clientY: 0, target: {} });
    const from = g.run('player.x');
    area.listeners.pointerdown(finger(100));
    area.listeners.pointermove(finger(110));
    g.run('update()');
    assert.strictEqual(g.run('player.x'), from + 26);
    assert.ok(g.run('bullets.length') > 0);

    // Personal best is remembered
    g.run('best = 0');
    assert.strictEqual(g.run('recordPersonalBest(600)'), 'New personal best!');
    assert.match(g.run('recordPersonalBest(590)'), /11 points from beating/);

    console.log('All checks passed');
})().catch(e => { console.error(e); process.exit(1); });
