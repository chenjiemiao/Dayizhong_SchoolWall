/* 液态玻璃主题 × 青音 Qyin Liquid Glass 3.0：真实背景采样、玻璃卡片与按钮交互 */
(function () {
    'use strict';
    var doc = document;
    var body = doc.body;
    if (!body) return;

    var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var glass = window.QyinGlass;
    var SURFACES = '.header,.hero,.post-card,.board-cell,.trend-card,.detail-body,.modal-box,.checkin-pop,.ask-card,.pf-card,.codex-item,.yr-cell,.lf-box';
    var BUTTONS = '.hero-btn,.pf-save,.btn-icon,.side-btn,.sort-btn,.time-year-btn,.time-month-btn,.v11-btn,.v11-filter';

    var active = false;
    var canvas = null, ctx = null;
    var live = null, raf = 0;
    var lastDraw = 0;
    var dpr = 1, vw = 0, vh = 0;
    var mxTarget = 0, myTarget = 0, mx = 0, my = 0;
    var handles = new Map();
    var scanTimer = 0;
    var bodyObserver = null, domObserver = null;

    var BLOBS = [
        { x: .14, y: .24, r: .46, c: [255, 78, 166], ax: .12, ay: .09, sx: .00085, sy: .00068, ph: 0.4, par: 44 },
        { x: .82, y: .18, r: .48, c: [74, 124, 255], ax: .10, ay: .11, sx: .00072, sy: .00088, ph: 2.1, par: -36 },
        { x: .65, y: .82, r: .47, c: [42, 230, 202], ax: .12, ay: .08, sx: .00092, sy: .00064, ph: 4.2, par: 34 },
        { x: .12, y: .82, r: .42, c: [255, 176, 68], ax: .10, ay: .10, sx: .00078, sy: .00090, ph: 1.3, par: 30 },
        { x: .46, y: .38, r: .40, c: [150, 96, 255], ax: .10, ay: .09, sx: .00062, sy: .00082, ph: 3.3, par: -28 },
        { x: .88, y: .68, r: .38, c: [255, 106, 196], ax: .09, ay: .11, sx: .00096, sy: .00070, ph: 5.0, par: 26 }
    ];

    function enabled() { return body.classList.contains('theme-liquid'); }
    function isLight() { return body.classList.contains('light-theme'); }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    function ensureCanvas() {
        if (canvas) return;
        canvas = doc.getElementById('lg-backdrop');
        if (!canvas) {
            var media = doc.querySelector('.bg-media');
            if (!media) return;
            canvas = doc.createElement('canvas');
            canvas.id = 'lg-backdrop';
            canvas.className = 'lg-backdrop';
            canvas.setAttribute('aria-hidden', 'true');
            media.appendChild(canvas);
        }
        ctx = canvas.getContext('2d');
        resizeCanvas();
    }

    function resizeCanvas() {
        if (!canvas) return;
        vw = window.innerWidth || 1;
        vh = window.innerHeight || 1;
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        var w = Math.round(vw * dpr), h = Math.round(vh * dpr);
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
    }

    function drawScene(time) {
        if (!ctx || !canvas) return;
        var w = vw, h = vh;
        if (!w || !h) return;
        var t = time || performance.now();
        var light = isLight();
        mx += (mxTarget - mx) * 0.08;
        my += (myTarget - my) * 0.08;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        var base = ctx.createLinearGradient(0, 0, 0, h);
        if (light) {
            base.addColorStop(0, '#f7f5ff');
            base.addColorStop(.55, '#e9f0ff');
            base.addColorStop(1, '#fff2fa');
        } else {
            base.addColorStop(0, '#070612');
            base.addColorStop(.52, '#11102a');
            base.addColorStop(1, '#0a0716');
        }
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, w, h);

        ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
        var maxSide = Math.max(w, h);
        for (var i = 0; i < BLOBS.length; i++) {
            var b = BLOBS[i];
            var cx = (b.x + Math.sin(t * b.sx + b.ph) * b.ax + mx * b.par / maxSide) * w;
            var cy = (b.y + Math.cos(t * b.sy + b.ph) * b.ay + my * b.par / maxSide) * h;
            var radius = b.r * maxSide;
            var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
            var alpha = light ? .5 : .8;
            g.addColorStop(0, 'rgba(' + b.c[0] + ',' + b.c[1] + ',' + b.c[2] + ',' + alpha + ')');
            g.addColorStop(.42, 'rgba(' + b.c[0] + ',' + b.c[1] + ',' + b.c[2] + ',' + (alpha * .42) + ')');
            g.addColorStop(1, 'rgba(' + b.c[0] + ',' + b.c[1] + ',' + b.c[2] + ',0)');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, w, h);
        }
        ctx.globalCompositeOperation = 'source-over';
        // 轻微的暗角/柔光，让玻璃边缘有明暗可折射
        var vig = ctx.createLinearGradient(0, 0, 0, h);
        vig.addColorStop(0, light ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.12)');
        vig.addColorStop(.5, 'rgba(0,0,0,0)');
        vig.addColorStop(1, light ? 'rgba(120,100,160,.10)' : 'rgba(0,0,0,.26)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
    }

    function publishFrame(now) {
        drawScene(now);
        if (live) live.publish(now);
    }

    function tick(now) {
        raf = 0;
        if (!active) return;
        if (doc.hidden) return;
        var frameGap = (window.innerWidth || 1024) < 700 ? 50 : 34;
        if (now - lastDraw >= frameGap) {
            lastDraw = now;
            publishFrame(now);
        }
        raf = requestAnimationFrame(tick);
    }

    function startLoop() {
        if (raf || !active || doc.hidden) return;
        if (reduceQuery.matches) {
            publishFrame(performance.now());
            return;
        }
        lastDraw = 0;
        raf = requestAnimationFrame(tick);
    }

    function stopLoop() {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
    }

    function configureGlass() {
        if (!glass) return;
        glass.configure({
            theme: isLight() ? 'light' : 'dark',
            reflection: 'soft',
            quality: 'standard',
            dark: { backgroundColor: '#070612' },
            light: { backgroundColor: '#eef0ff' },
            surface: {
                material: .6, clarity: 0, frost: 1, opacity: 1,
                reflection: 'soft', contentMotion: 'fixed', interactive: false,
                shine: 1.55, refraction: 1.4, thickness: 1.15
            },
            button: {
                material: .22, clarity: .25, frost: 1,
                reflection: 'soft', contentMotion: 'subtle', wrapText: true,
                shine: 1.75, refraction: 1.5, thickness: 1.2,
                elasticity: 1.5, follow: 1.2, stretch: 1.35, release: 1.15
            }
        });
    }

    function pruneHandles() {
        handles.forEach(function (h, el) {
            if (!el.isConnected) {
                try { h.destroy(); } catch (e) {}
                handles.delete(el);
            }
        });
    }

    function mountAll() {
        if (!active || !glass || !live) return;
        pruneHandles();
        var sList = doc.querySelectorAll(SURFACES);
        for (var i = 0; i < sList.length; i++) {
            var el = sList[i];
            if (handles.has(el) || el.closest('#password-gate')) continue;
            try {
                var opts = { backdrop: live };
                if (el.classList.contains('board-cell')) opts.interactive = true;
                handles.set(el, glass.surface(el, opts));
            } catch (e) {}
        }
        var bList = doc.querySelectorAll(BUTTONS);
        for (var j = 0; j < bList.length; j++) {
            var btn = bList[j];
            if (handles.has(btn) || btn.closest('#password-gate')) continue;
            try {
                handles.set(btn, glass.button(btn, { backdrop: live }));
            } catch (e) {}
        }
    }

    function scheduleScan(delay) {
        if (!active) return;
        if (scanTimer) clearTimeout(scanTimer);
        scanTimer = setTimeout(function () {
            scanTimer = 0;
            if (active) mountAll();
        }, delay == null ? 90 : delay);
    }

    function activate() {
        if (active || !glass) return;
        active = true;
        ensureCanvas();
        if (!canvas || !ctx) { active = false; return; }
        resizeCanvas();
        configureGlass();
        live = glass.liveBackdrop(canvas, { maxAge: 260 });
        publishFrame(performance.now());
        startLoop();
        mountAll();
        scheduleScan(160);
        if (window.MutationObserver) {
            domObserver = new MutationObserver(function (muts) {
                for (var k = 0; k < muts.length; k++) {
                    var t = muts[k].target;
                    if (t && t.classList && (t.classList.contains('qg-host') || t.classList.contains('qg-lens'))) continue;
                    scheduleScan(120);
                    break;
                }
            });
            domObserver.observe(doc.body, { childList: true, subtree: true });
        }
    }

    function deactivate() {
        active = false;
        stopLoop();
        if (scanTimer) { clearTimeout(scanTimer); scanTimer = 0; }
        if (domObserver) { domObserver.disconnect(); domObserver = null; }
        if (live) { try { live.dispose(); } catch (e) {} live = null; }
        handles.forEach(function (h) { try { h.destroy(); } catch (e) {} });
        handles.clear();
        if (glass) { try { glass.destroy(); } catch (e) {} }
        if (ctx) {
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    function syncTheme() {
        if (!glass) return;
        var on = enabled();
        if (on && !active) activate();
        else if (!on && active) deactivate();
        else if (on && active) {
            configureGlass();
            resizeCanvas();
            publishFrame(performance.now());
            scheduleScan(80);
        }
    }

    function spawnRipple(cx, cy) {
        if (reduceQuery.matches) return;
        var s = doc.createElement('span');
        s.className = 'lg-ripple';
        s.style.left = cx + 'px';
        s.style.top = cy + 'px';
        body.appendChild(s);
        setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 760);
    }

    doc.addEventListener('pointerdown', function (e) {
        if (!active) return;
        var host = e.target && e.target.closest ? e.target.closest('.qg-host') : null;
        if (host) spawnRipple(e.clientX, e.clientY);
    }, { passive: true });

    doc.addEventListener('pointermove', function (e) {
        if (!active || e.pointerType === 'touch') return;
        mxTarget = clamp((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1, -1, 1);
        myTarget = clamp((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1, -1, 1);
    }, { passive: true });

    window.addEventListener('deviceorientation', function (ev) {
        if (!active || ev.gamma == null || ev.beta == null) return;
        mxTarget = clamp(ev.gamma / 28, -1, 1);
        myTarget = clamp((ev.beta - 45) / 32, -1, 1);
    }, { passive: true });

    window.addEventListener('resize', function () {
        if (!active) return;
        resizeCanvas();
        publishFrame(performance.now());
    }, { passive: true });

    doc.addEventListener('visibilitychange', function () {
        if (!active) return;
        if (doc.hidden) stopLoop();
        else { publishFrame(performance.now()); startLoop(); }
    });

    if (window.MutationObserver) {
        bodyObserver = new MutationObserver(function () {
            syncTheme();
        });
        bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
    }

    if (glass) {
        if (enabled()) syncTheme();
    } else {
        console.warn('Qyin Liquid Glass runtime not loaded; liquid theme uses CSS fallback.');
    }
})();