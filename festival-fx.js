/* ============================================================
   节日氛围特效（节日主题通用）
   由 app.html / index.html 调用：FestFX.mount('spring')
   在 #fest-fall 里生成飘落 / 上升 / 横飞 / 闪烁粒子，以及节日主视觉摆件
   样式全部在 festival-themes.css；手机端自动降低数量，减少动态时不渲染
   ============================================================ */
(function () {
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function fx(a, b) { return rnd(a, b).toFixed(1); }
    var COLORS = ['#f7a8c4', '#ffe9a8', '#86dfb0', '#8fc7f2', '#c9a8f7', '#ffb59e'];

    /* n: [手机, 平板, 桌面] 数量；t: 动画类型 */
    var CFG = {
        halloween: [
            { k: 'bat', t: 'fly', n: [2, 3, 4] },
            { k: 'spark', t: 'twinkle', n: [10, 14, 18] }
        ],
        spring: [
            { k: 'petal', t: 'fall', n: [10, 16, 22] },
            { k: 'gold', t: 'fall', n: [4, 6, 9] }
        ],
        lantern: [
            { k: 'sky', t: 'rise', n: [4, 6, 8] },
            { k: 'spark', t: 'rise', n: [8, 12, 16] }
        ],
        dragonboat: [
            { k: 'leaf', t: 'fall', n: [10, 16, 22] },
            { k: 'spark', t: 'rise', n: [6, 9, 12] }
        ],
        midautumn: [
            { k: 'osmanthus', t: 'fall', n: [12, 18, 24] },
            { k: 'spark', t: 'twinkle', n: [8, 12, 18] }
        ],
        easter: [
            { k: 'confetti', t: 'fall', n: [10, 16, 22] },
            { k: 'egg', t: 'fall', n: [2, 3, 4] }
        ],
        national: [
            { k: 'spark', t: 'rise', n: [10, 14, 18] },
            { k: 'ribbon', t: 'fall', n: [4, 6, 8] }
        ]
    };

    function partHTML(p, tier) {
        var n = p.n[tier], html = '', i;
        if (p.t === 'fall' || p.t === 'rise') {
            for (i = 0; i < n; i++) {
                var r, s, d;
                if (p.k === 'egg') { s = fx(16, 24); d = fx(14, 22); r = ''; }
                else if (p.k === 'gold') { s = fx(9, 14); d = fx(9, 15); r = ''; }
                else if (p.k === 'sky') { s = fx(16, 26); d = fx(16, 26); r = ''; }
                else if (p.k === 'ribbon') { s = fx(6, 9); d = fx(9, 15); r = '--h:' + fx(26, 46) + 'px;'; }
                else if (p.k === 'spark') { s = fx(4, 8); d = fx(10, 18); r = ''; }
                else { s = fx(5, 10); d = fx(9, 17); r = ''; }
                html += '<i class="fx fx-' + p.k + ' fx-' + p.t + '" style="--x:' + fx(0, 100) + 'vw;--s:' + s + 'px;' +
                    '--d:' + d + 's;--delay:-' + fx(0, 20) + 's;--o:' + fx(.4, .85) + ';--amp:' + fx(8, 26) + 'px;' +
                    '--dx:' + fx(-80, 80) + 'px;--sw:' + fx(2.6, 5.5) + 's;' + r + (p.k === 'confetti' ? '--c:' + COLORS[i % COLORS.length] + ';' : '') + '"><b></b></i>';
            }
        } else if (p.t === 'fly') {
            for (i = 0; i < n; i++) {
                html += '<i class="fx fx-' + p.k + ' fx-fly" style="--y:' + fx(8, 72) + 'vh;--s:' + fx(22, 40) + 'px;' +
                    '--d:' + fx(22, 42) + 's;--delay:-' + fx(0, 36) + 's;--o:' + fx(.4, .7) + ';--dy:' + fx(-26, 26) + 'px;--sw:' + fx(2.4, 4.4) + 's"><b></b></i>';
            }
        } else if (p.t === 'twinkle') {
            for (i = 0; i < n; i++) {
                html += '<i class="fx fx-' + p.k + ' fx-twinkle" style="--x:' + fx(2, 98) + 'vw;--y:' + fx(6, 92) + 'vh;--s:' + fx(6, 13) + 'px;' +
                    '--d:' + fx(1.6, 3.6) + 's;--delay:-' + fx(0, 3) + 's;--o:' + fx(.45, .9) + '"><b></b></i>';
            }
        }
        return html;
    }

    function extras(key, tier) {
        var h = '', i;
        if (key === 'dragonboat') {
            h += '<span class="fx-extra fx-boat" aria-hidden="true"></span>';
        } else if (key === 'national') {
            var fw = tier === 0 ? 2 : 3;
            for (i = 0; i < fw; i++) {
                h += '<span class="fx-extra fx-fw" style="--x:' + fx(6, 86) + 'vw;--y:' + fx(8, 34) + 'vh;--s:' + fx(90, 150) + 'px;--d:' + fx(2.8, 4.6) + 's;--delay:-' + fx(0, 4) + 's"></span>';
            }
            h += '<span class="fx-extra fx-flag f1" aria-hidden="true"></span><span class="fx-extra fx-flag f2" aria-hidden="true"></span>';
        } else if (key === 'midautumn') {
            h += '<span class="fx-extra fx-cloud c1" aria-hidden="true"></span><span class="fx-extra fx-cloud c2" aria-hidden="true"></span>';
        } else if (key === 'lantern') {
            h += '<span class="fx-extra fx-glow l1" aria-hidden="true"></span><span class="fx-extra fx-glow l2" aria-hidden="true"></span>';
        }
        return h;
    }

    function mount(key) {
        var box = document.getElementById('fest-fall');
        if (!box) return;
        if (!key || key === 'xmas' || !CFG[key]) { box.innerHTML = ''; return; }
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { box.innerHTML = ''; return; }
        var w = window.innerWidth;
        var tier = w < 768 ? 0 : (w < 1100 ? 1 : 2);
        var html = extras(key, tier), list = CFG[key], i;
        for (i = 0; i < list.length; i++) html += partHTML(list[i], tier);
        box.innerHTML = html;
    }

    window.FestFX = { mount: mount };
})();