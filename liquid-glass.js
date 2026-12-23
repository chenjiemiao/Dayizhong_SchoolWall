/* 液态玻璃交互：跟随高光、3D 倾斜、按压回弹、点击水波、背景折射流动 */
(function () {
    'use strict';
    var doc = document;
    var body = doc.body;
    if (!body) return;

    var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var GLASS = '.post-card,.pf-card,.hero,.board-cell,.trend-card,.detail-body,.modal-box,.codex-item,.yr-cell,.ask-card,.checkin-pop,.lf-box,.filter-btn,.feed-tabs button,.sort-btn,.online-pill,.hero-btn,.pf-save,.btn-icon,.side-btn,.time-year-btn,.time-month-btn,.v11-btn,.v11-filter';
    var TILT = '.post-card,.hero,.board-cell,.trend-card,.codex-item,.yr-cell,.ask-card';

    var activeTarget = null;
    var moveRaf = 0;
    var pending = null;
    var lastX = 0, lastY = 0;
    var touchActive = false;
    var disp = null, turb = null;
    var filterRaf = 0, filterScale = 11, filterTarget = 11;

    function enabled() { return body.classList.contains('theme-liquid'); }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function closest(el, sel) {
        return el && el.closest ? el.closest(sel) : null;
    }

    function resetTarget(el) {
        if (!el) return;
        el.classList.remove('lg-tilting');
        el.style.removeProperty('--lg-x');
        el.style.removeProperty('--lg-y');
        el.style.removeProperty('--lg-rx');
        el.style.removeProperty('--lg-ry');
        el.style.removeProperty('--lg-hover');
    }

    function applyGlow(el, cx, cy) {
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var x = cx - r.left;
        var y = cy - r.top;
        el.style.setProperty('--lg-x', x.toFixed(1) + 'px');
        el.style.setProperty('--lg-y', y.toFixed(1) + 'px');
        if (el.matches && el.matches(TILT) && !reduceQuery.matches) {
            var nx = clamp((x / r.width) * 2 - 1, -1, 1);
            var ny = clamp((y / r.height) * 2 - 1, -1, 1);
            el.classList.add('lg-tilting');
            el.style.setProperty('--lg-ry', (nx * 5).toFixed(2) + 'deg');
            el.style.setProperty('--lg-rx', (-ny * 5).toFixed(2) + 'deg');
        }
    }

    function applyMove() {
        moveRaf = 0;
        if (!pending || !enabled()) return;
        var cx = pending.x, cy = pending.y;
        var target = closest(pending.target, GLASS);
        if (target !== activeTarget) {
            resetTarget(activeTarget);
            activeTarget = target;
        }
        if (activeTarget) applyGlow(activeTarget, cx, cy);

        var px = clamp((cx / Math.max(1, window.innerWidth)) * 2 - 1, -1, 1);
        var py = clamp((cy / Math.max(1, window.innerHeight)) * 2 - 1, -1, 1);
        body.style.setProperty('--lg-px', px.toFixed(3));
        body.style.setProperty('--lg-py', py.toFixed(3));

        var dx = cx - lastX, dy = cy - lastY;
        var speed = Math.sqrt(dx * dx + dy * dy);
        lastX = cx; lastY = cy;
        filterTarget = 11 + Math.min(13, speed * 0.55);
        if (!filterRaf) filterRaf = requestAnimationFrame(animateFilter);
    }

    function animateFilter() {
        filterRaf = 0;
        if (!disp) return;
        filterScale += (filterTarget - filterScale) * 0.16;
        filterTarget += (11 - filterTarget) * 0.1;
        disp.setAttribute('scale', filterScale.toFixed(1));
        if (Math.abs(filterScale - filterTarget) > 0.08 || Math.abs(filterTarget - 11) > 0.08) {
            filterRaf = requestAnimationFrame(animateFilter);
        }
    }

    function onPointerMove(e) {
        if (!enabled()) return;
        if (e.pointerType === 'touch' && !touchActive) return;
        pending = { x: e.clientX, y: e.clientY, target: e.target };
        if (!moveRaf) moveRaf = requestAnimationFrame(applyMove);
    }

    function clearAll() {
        resetTarget(activeTarget);
        activeTarget = null;
        body.style.setProperty('--lg-px', '0');
        body.style.setProperty('--lg-py', '0');
    }

    function addRipple(el, cx, cy) {
        if (reduceQuery.matches) return;
        var r = el.getBoundingClientRect();
        var span = doc.createElement('span');
        span.className = 'lg-ripple';
        span.style.left = (cx - r.left).toFixed(1) + 'px';
        span.style.top = (cy - r.top).toFixed(1) + 'px';
        el.appendChild(span);
        setTimeout(function () { if (span.parentNode) span.parentNode.removeChild(span); }, 720);
    }

    function addBubble(cx, cy) {
        if (reduceQuery.matches) return;
        var b = doc.createElement('span');
        b.className = 'lg-bubble';
        b.style.left = cx + 'px';
        b.style.top = cy + 'px';
        body.appendChild(b);
        setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 960);
    }

    doc.addEventListener('pointermove', onPointerMove, { passive: true });
    doc.addEventListener('pointerdown', function (e) {
        if (!enabled()) return;
        if (e.pointerType === 'touch') touchActive = true;
        var el = closest(e.target, GLASS);
        if (el) {
            el.classList.add('lg-pressing');
            addRipple(el, e.clientX, e.clientY);
            var r = el.getBoundingClientRect();
            if (el.matches && el.matches(TILT)) {
                var nx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
                var ny = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
                el.style.setProperty('--lg-ry', (nx * 4).toFixed(2) + 'deg');
                el.style.setProperty('--lg-rx', (-ny * 4).toFixed(2) + 'deg');
            }
        } else {
            addBubble(e.clientX, e.clientY);
        }
    }, { passive: true });

    function releasePress() {
        touchActive = false;
        var nodes = doc.querySelectorAll('.lg-pressing');
        for (var i = 0; i < nodes.length; i++) {
            (function (n) { setTimeout(function () { n.classList.remove('lg-pressing'); }, 70); })(nodes[i]);
        }
    }
    doc.addEventListener('pointerup', releasePress, { passive: true });
    doc.addEventListener('pointercancel', releasePress, { passive: true });
    window.addEventListener('blur', clearAll);
    doc.addEventListener('mouseleave', clearAll);
    window.addEventListener('scroll', function () {
        if (!enabled()) return;
        resetTarget(activeTarget);
        activeTarget = null;
    }, { passive: true });

    // 手机陀螺仪：倾斜手机时背景光斑反向流动
    window.addEventListener('deviceorientation', function (ev) {
        if (!enabled() || ev.gamma == null || ev.beta == null) return;
        body.style.setProperty('--lg-px', clamp(ev.gamma / 28, -1, 1).toFixed(3));
        body.style.setProperty('--lg-py', clamp((ev.beta - 45) / 32, -1, 1).toFixed(3));
    }, { passive: true });

    // 主题开关变化时清理状态，并在开启时来一圈小水泡
    function onThemeChange() {
        clearAll();
        if (enabled() && !reduceQuery.matches) {
            pending = null;
            disp = doc.getElementById('lg-disp');
            turb = doc.getElementById('lg-turb');
            if (disp) { filterScale = 11; filterTarget = 16; if (!filterRaf) filterRaf = requestAnimationFrame(animateFilter); }
            var w = window.innerWidth, h = window.innerHeight;
            [[.18, .72], [.34, .8], [.52, .76], [.7, .82], [.84, .74]].forEach(function (p, idx) {
                setTimeout(function () { if (enabled()) addBubble(w * p[0], h * p[1]); }, idx * 70);
            });
        }
    }

    disp = doc.getElementById('lg-disp');
    turb = doc.getElementById('lg-turb');
    if (window.MutationObserver) {
        new MutationObserver(onThemeChange).observe(body, { attributes: true, attributeFilter: ['class'] });
    }
    if (enabled()) onThemeChange();
})();