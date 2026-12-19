// ============================================================
// 视觉动效层：光晕跟随 / 卡片回弹 / 入场动画 / 按钮光泽
// 纯装饰，不影响任何业务逻辑；遵循 prefers-reduced-motion
// ============================================================
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- 1. 极光光晕跟随鼠标（lerp 惯性 + 视差） ----------
  if (!reduce && finePointer) {
    var blobs = document.querySelectorAll('.aurora-blob');
    var factors = [0.6, 0.4, 0.25];
    var tx = 0, ty = 0, cx = 0, cy = 0;
    window.addEventListener('mousemove', function (e) {
      tx = (e.clientX - window.innerWidth / 2) * 0.06;
      ty = (e.clientY - window.innerHeight / 2) * 0.06;
    });
    (function loop() {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      for (var i = 0; i < blobs.length; i++) {
        var f = factors[i % factors.length];
        blobs[i].style.transform = 'translate(' + (cx * f) + 'px,' + (cy * f) + 'px)';
      }
      requestAnimationFrame(loop);
    })();
  }

  // ---------- 2. 卡片点击回弹 + 涟漪 ----------
  if (!reduce) {
    var cards = document.querySelectorAll(
      '[class*="bg-white"][class*="rounded-2xl"][class*="border-peach-200"],' +
      '[class*="bg-white"][class*="rounded-3xl"][class*="border-peach-200"]'
    );
    cards.forEach(function (card) {
      card.addEventListener('click', function (e) {
        // 点卡片内的按钮/输入框/链接时不触发
        if (e.target.closest('button, input, a, select, textarea')) return;
        card.classList.remove('card-pop');
        void card.offsetWidth;
        card.classList.add('card-pop');
        setTimeout(function () { card.classList.remove('card-pop'); }, 360);

        var r = card.getBoundingClientRect();
        var dot = document.createElement('span');
        dot.className = 'ripple-dot';
        dot.style.left = (e.clientX - r.left) + 'px';
        dot.style.top = (e.clientY - r.top) + 'px';
        card.appendChild(dot);
        setTimeout(function () { if (dot.parentNode) dot.parentNode.removeChild(dot); }, 620);
      });
    });
  }

  // ---------- 3. 卡片入场逐个淡入 ----------
  if (!reduce && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll('[class*="border-peach-200"]:not(button):not(input)');
    var seen = new Set();
    var list = [];
    targets.forEach(function (el) {
      if (!seen.has(el) && el.getBoundingClientRect().height > 40) {
        seen.add(el); list.push(el);
      }
    });
    list.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (Math.min(i, 10) * 60) + 'ms';
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06 });
    list.forEach(function (el) { io.observe(el); });
  }

  // ---------- 4. 主按钮光泽扫过 ----------
  if (!reduce) {
    var btns = document.querySelectorAll('.bg-peach-500');
    btns.forEach(function (b) {
      if (b.tagName === 'BUTTON' || b.tagName === 'A') b.classList.add('btn-shine');
    });
  }
})();
