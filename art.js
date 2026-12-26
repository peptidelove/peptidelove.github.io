/* Artwork and motion for the Peptide Dose Calculator.
 *
 * Four scenes: the pen dial, the syringe draw, the nasal spray and the vial.
 * Each scene is one fixed SVG (`markup`) that is built once; afterwards only
 * the parts that move are touched, so a frame costs a few attribute writes
 * instead of a new drawing. Colours come from the --a-* / --l* variables in
 * styles.css, so a theme change needs no redraw.
 *
 * The design canvas ("Dose Animations") is generated from this very file, see
 * the markup strings: keep every visible part its own element with data-part.
 */
var PeptideArt = (function() {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';
  var SANS = "-apple-system, BlinkMacSystemFont, 'Inter', 'SF Pro Display', system-ui, 'Segoe UI', Roboto, sans-serif";
  var STEP = 1 / 240; // physics runs in fixed steps, so 30, 60 and 120 Hz screens move alike

  // ---------- small helpers ----------
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function f2(n) { return (Math.round(n * 100) / 100).toString(); }

  function num(n, max) {
    if (max === undefined) max = 4;
    if (n == null || !isFinite(n)) return '-';
    if (n === 0) return '0';
    // very small values as plain decimals with two significant digits (0.0006),
    // never in exponent form (6.00e-4)
    if (Math.abs(n) < 0.001) {
      var places = Math.min(20, Math.ceil(-Math.log(Math.abs(n)) / Math.LN10) + 1);
      return n.toFixed(places).replace(/0+$/, '').replace(/\.$/, '');
    }
    return parseFloat(n.toFixed(max)).toString();
  }

  // writes an attribute only when it changed
  function set(el, name, val) {
    var c = el.__a || (el.__a = {});
    if (c[name] === val) return;
    c[name] = val;
    el.setAttribute(name, val);
  }
  function setText(el, val) {
    if (el.__t === val) return;
    el.__t = val;
    el.textContent = val;
  }
  function show(el, on) { set(el, 'display', on ? 'inline' : 'none'); }
  function make(parent, tag, attrs) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    parent.appendChild(el);
    return el;
  }

  function reduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // gradient: stops are [offset %, colour, opacity?]; the colour sits in a
  // style so it can be a CSS variable
  function grad(id, stops, vertical) {
    var s = '';
    for (var i = 0; i < stops.length; i++) {
      s += '<stop offset="' + stops[i][0] + '%" style="stop-color:' + stops[i][1] +
        (stops[i][2] !== undefined ? ';stop-opacity:' + stops[i][2] : '') + '"></stop>';
    }
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (vertical ? 0 : 1) + '" y2="' + (vertical ? 1 : 0) + '">' + s + '</linearGradient>';
  }

  // Materials shared by the scenes. The light comes from the upper left, like
  // the soft-UI shadows around the artwork; every round part is brightest at
  // about a fifth of its width and catches a thin rim light on the far side.
  function glass(id) {
    return grad(id, [[0, 'var(--a-edge)'], [4, 'var(--a-edge2)'], [13, 'var(--a-clear)'], [30, 'var(--a-body)'], [70, 'var(--a-clear)'], [88, 'var(--a-edge2)'], [96, 'var(--a-edge2)'], [100, 'var(--a-edge)']]);
  }
  function metal(id) {
    return grad(id, [[0, '#5b6474'], [4, '#8f98a8'], [12, '#d9dee6'], [20, '#ffffff'], [29, '#dfe4eb'], [42, '#a4adbb'], [55, '#8d96a6'], [68, '#b4bcc8'], [80, '#eaedf2'], [87, '#b3bbc7'], [95, '#6b7484'], [100, '#474e5c']]);
  }
  function rubber(id) {
    return grad(id, [[0, '#17181c'], [8, '#2c2f35'], [21, '#6a6f7a'], [32, '#43474f'], [58, '#2a2c32'], [84, '#1e2024'], [94, '#3c4048'], [100, '#15161a']]);
  }
  function black(id) {
    return grad(id, [[0, '#040405'], [5, '#17181b'], [14, '#41434a'], [20, '#63666f'], [27, '#3a3c42'], [44, '#1b1c1f'], [72, '#0c0d0e'], [89, '#1d1f23'], [95, '#40434b'], [100, '#0b0b0d']]);
  }
  function liquid(id) {
    // a filled round glass acts as a lens: deep at both edges, clear in the light
    return grad(id, [[0, 'var(--l2)', 0.86], [10, 'var(--l1)', 0.8], [24, 'var(--l0)', 0.72], [46, 'var(--l1)', 0.72], [74, 'var(--l1)', 0.82], [90, 'var(--l0)', 0.66], [100, 'var(--l2)', 0.9]]);
  }
  function lightFade(id) {
    return grad(id, [[0, 'var(--a-hi)', 0], [14, 'var(--a-hi)', 1], [60, 'var(--a-hi)', 0.75], [100, 'var(--a-hi)', 0]], true);
  }

  // ---------- liquid ----------
  // The surface is a row of columns coupled like springs: it tilts when the
  // vessel is pushed sideways, bulges when it is moved up or down, and the
  // waves run into the glass and come back until friction has eaten them.
  function Fluid(n, omega, damp, limit) {
    this.n = n;
    this.h = new Float64Array(n);
    this.v = new Float64Array(n);
    var c = omega * n / Math.PI;
    this.c2 = c * c;
    this.damp = damp;
    this.limit = limit;
  }
  Fluid.prototype.step = function(dt, ax, ay) {
    var n = this.n, h = this.h, v = this.v, i, sum = 0;
    for (i = 0; i < n; i++) {
      var u = i / (n - 1) * 2 - 1;
      var l = i ? i - 1 : 0, r = i < n - 1 ? i + 1 : i;
      v[i] += dt * (this.c2 * (h[l] + h[r] - 2 * h[i]) + 26 * (v[l] + v[r] - 2 * v[i]) - this.damp * v[i] + ax * u + ay * (u * u - 0.35));
    }
    for (i = 0; i < n; i++) { h[i] += dt * v[i]; sum += h[i]; }
    // no liquid is lost: what rises on one side is missing on the other
    sum /= n;
    for (i = 0; i < n; i++) {
      h[i] -= sum;
      if (h[i] > this.limit) { h[i] = this.limit; v[i] *= 0.6; }
      else if (h[i] < -this.limit) { h[i] = -this.limit; v[i] *= 0.6; }
    }
  };
  // a drop or a needle disturbing the surface at u (-1 left glass, 1 right glass)
  Fluid.prototype.poke = function(u, strength) {
    for (var i = 0; i < this.n; i++) {
      var d = (i / (this.n - 1) * 2 - 1 - u) / 0.28;
      this.v[i] += strength * Math.exp(-d * d);
    }
  };
  Fluid.prototype.still = function() { this.h.fill(0); this.v.fill(0); };
  Fluid.prototype.moving = function() {
    var m = 0;
    for (var i = 0; i < this.n; i++) m = Math.max(m, Math.abs(this.h[i]), Math.abs(this.v[i]) * 0.06);
    return m > 0.03;
  };

  // smooth curve through a row of points, optionally continuing a path
  function curve(xs, ys, cmd) {
    var n = xs.length, d = (cmd || 'M') + f2(xs[0]) + ' ' + f2(ys[0]);
    for (var i = 1; i < n - 1; i++) {
      d += 'Q' + f2(xs[i]) + ' ' + f2(ys[i]) + ' ' + f2((xs[i] + xs[i + 1]) / 2) + ' ' + f2((ys[i] + ys[i + 1]) / 2);
    }
    return d + 'L' + f2(xs[n - 1]) + ' ' + f2(ys[n - 1]);
  }

  // The surface seen from slightly above: a front edge, a back edge, and the
  // liquid climbing the glass a little on both sides (the meniscus). The lowest
  // point of the front edge is the level: that is where a scale is read.
  function surface(fluid, x0, x1, level, ry, amp) {
    var n = fluid.n, xs = new Array(n), front = new Array(n), back = new Array(n);
    amp = amp === undefined ? 1 : amp;
    for (var i = 0; i < n; i++) {
      var u = i / (n - 1) * 2 - 1, x = x0 + (x1 - x0) * i / (n - 1);
      var wall = Math.min(x - x0, x1 - x), climb = -1.3 * Math.exp(-wall / 1.7);
      var disc = ry * Math.sqrt(Math.max(0, 1 - u * u)), h = fluid.h[i] * amp;
      xs[i] = x;
      front[i] = level - ry + disc + h + climb;
      back[i] = level - ry - disc + h * 0.8 + climb;
    }
    return { xs: xs, front: front, back: back };
  }
  function discPath(s) {
    return curve(s.xs, s.front) + curve(s.xs.slice().reverse(), s.back.slice().reverse(), 'L') + 'Z';
  }

  // ---------- one clock for everything ----------
  var active = [], raf = 0, lastNow = 0;
  var page = { y: 0, v: 0, a: 0 };

  function frame(now) {
    var dt = clamp((now - lastNow) / 1000, 0.001, 0.05);
    lastNow = now;
    // how the page is being scrolled: the objects on it are carried along
    var y = window.pageYOffset || 0, v = clamp((y - page.y) / dt, -4000, 4000), pv = page.v;
    page.y = y;
    page.v += (v - page.v) * (1 - Math.exp(-dt * 18));
    page.a = (page.v - pv) / dt;
    for (var i = active.length - 1; i >= 0; i--) {
      if (!active[i].tick(dt)) active.splice(i, 1);
    }
    raf = active.length ? requestAnimationFrame(frame) : 0;
    if (!raf) page.v = page.a = 0;
  }
  function wake(scene) {
    if (active.indexOf(scene) < 0) active.push(scene);
    if (raf) return;
    lastNow = performance.now();
    page.y = window.pageYOffset || 0;
    raf = requestAnimationFrame(frame);
  }

  var scenes = [];
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('scroll', function() {
      for (var i = 0; i < scenes.length; i++) {
        if (scenes[i].visible && !reduced()) wake(scenes[i]);
      }
    }, { passive: true });
  }

  // ---------- scene ----------
  // The result panel is rebuilt on every keystroke, so a scene outlives its
  // element: mount() attaches it to the new one. A changed key plays from the
  // start once the stage is (almost) fully on screen; the same key keeps what
  // it shows. A tap replays, a sideways drag moves the object.
  function scene(def) {
    var s = {
      def: def, el: null, r: null, args: null, key: '', played: false, visible: false,
      playing: false, t: 0, acc: 0, light: 0, lightTo: 0, top: 0, height: 0,
      rate: 1, lean: 0, leanV: 0, leanTo: 0, sway: 0, swayV: 0, io: null, timer: 0, onframe: null
    };

    s.mount = function(el, args) {
      if (s.io) { s.io.disconnect(); s.io = null; }
      clearTimeout(s.timer);
      if (!el) {
        s.el = s.r = null;
        s.key = '';
        s.visible = s.playing = false;
        return;
      }
      var fresh = s.el !== el;
      s.el = el;
      s.args = args;
      if (!el.querySelector('svg')) el.innerHTML = def.markup;
      if (fresh) {
        s.r = def.bind(el);
        listen(el);
      }
      var key = def.key(args);
      if (key !== s.key) {
        s.key = key;
        s.played = s.playing = false;
        s.t = 0;
        def.reset(s);
      }
      s.layout();
      if (typeof IntersectionObserver === 'undefined') {
        s.visible = true;
        if (!s.played) s.timer = setTimeout(s.play, 350);
        return;
      }
      s.io = new IntersectionObserver(function(entries) {
        var e = entries[entries.length - 1];
        s.visible = e.isIntersecting;
        s.top = e.boundingClientRect.top + (window.pageYOffset || 0);
        s.height = e.boundingClientRect.height;
        clearTimeout(s.timer);
        // the short wait lets typing settle before anything moves
        // on a phone held sideways the drawing can be taller than the screen;
        // there, filling most of the screen counts as being in view
        var full = e.intersectionRatio >= 0.85 ||
          (e.rootBounds && e.intersectionRect.height >= e.rootBounds.height * 0.7);
        if (e.isIntersecting && full && !s.played) s.timer = setTimeout(s.play, 350);
      }, { threshold: [0, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.85, 1] });
      s.io.observe(el);
    };

    // positions everything that depends on the inputs, then draws
    s.layout = function() {
      if (!s.r) return;
      def.layout(s);
      draw();
    };

    s.play = function() {
      clearTimeout(s.timer);
      if (!s.r) return;
      s.played = true;
      s.t = 0;
      if (reduced() || def.idle(s)) {
        s.playing = false;
        def.rest(s);
        draw();
        return;
      }
      s.playing = true;
      def.start(s);
      wake(s);
    };

    function draw() {
      def.draw(s);
      if (s.r.body) {
        s.r.body.style.transform = s.lean || s.sway
          ? 'translate3d(' + f2(s.lean) + 'px,0,0) rotate(' + f2(s.sway) + 'deg)' : '';
      }
      if (s.onframe) s.onframe(s);
    }

    s.tick = function(dt) {
      if (!s.el || !s.el.isConnected) return false;
      // light: the object moves past a fixed lamp while the page scrolls
      if (s.height) {
        s.lightTo = clamp((s.top + s.height / 2 - page.y) / (window.innerHeight || 1), 0, 1) * 2 - 1;
        s.light += (s.lightTo - s.light) * (1 - Math.exp(-dt * 10));
      }
      s.acc = Math.min(0.1, s.acc + dt * s.rate);
      // scrolling lifts and drops the vessel, and never quite straight
      var ay = clamp(page.a * 0.2, -900, 900), side = clamp(page.a * 0.09, -480, 480);
      while (s.acc >= STEP) {
        s.acc -= STEP;
        s.t += STEP;
        // the object hangs on a spring at the finger; its own acceleration is
        // what the liquid inside feels
        var a = -520 * (s.lean - s.leanTo) - 26 * s.leanV;
        s.leanV += a * STEP;
        s.lean += s.leanV * STEP;
        var b = -420 * s.sway - 15 * s.swayV + clamp(page.a * 0.07, -330, 330) * (def.swing || 0) - a * 0.05 * (def.swing || 0);
        s.swayV += b * STEP;
        s.sway += s.swayV * STEP;
        def.step(s, STEP, side - a * 0.55, ay);
      }
      if (Math.abs(s.lean - s.leanTo) < 0.02 && Math.abs(s.leanV) < 0.2) { s.lean = s.leanTo; s.leanV = 0; }
      if (Math.abs(s.sway) < 0.01 && Math.abs(s.swayV) < 0.1) { s.sway = 0; s.swayV = 0; }
      draw();
      return s.playing || s.leanV !== 0 || s.sway !== 0 || Math.abs(page.v) > 2 ||
        Math.abs(s.light - s.lightTo) > 0.01 || def.moving(s);
    };

    function listen(el) {
      var x0 = 0, held = false, dragged = false;
      el.addEventListener('click', function() {
        if (dragged) { dragged = false; return; }
        s.play();
      });
      el.addEventListener('pointerdown', function(e) {
        x0 = e.clientX; held = true; dragged = false;
      });
      el.addEventListener('pointermove', function(e) {
        if (!held || reduced()) return;
        var dx = e.clientX - x0;
        if (Math.abs(dx) > 8) dragged = true;
        // pulls along less and less, like something held in place
        s.leanTo = (def.reach || 0) * Math.tanh(dx / 60);
        wake(s);
      });
      function release() {
        if (!held) return;
        held = false;
        s.leanTo = 0;
        wake(s);
      }
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('pointerleave', release);
    }

    scenes.push(s);
    return s;
  }

  // refs by data-r name; a name used more than once becomes a list
  function refs(el) {
    var r = { body: el.querySelector('.art-body') }, all = el.querySelectorAll('[data-r]');
    for (var i = 0; i < all.length; i++) {
      var k = all[i].getAttribute('data-r');
      if (!r[k]) r[k] = all[i];
      else if (Array.isArray(r[k])) r[k].push(all[i]);
      else r[k] = [r[k], all[i]];
    }
    return r;
  }

  function wrap(cls, box, shade, defs, art) {
    return '<span class="art-body">' +
      (shade ? '<svg class="art-shade" data-r="shadeSvg" viewBox="' + box + '" aria-hidden="true" xmlns="' + NS + '">' + shade + '</svg>' : '') +
      '<svg class="art ' + cls + '" data-r="svg" viewBox="' + box + '" aria-hidden="true" xmlns="' + NS + '"><defs>' + defs + '</defs>' + art + '</svg></span>';
  }

  // The dial and the plunger share one motion: a gentle start from rest, a run
  // into the dose, one overshoot and a spring back onto it. The speed carries
  // over into the bounce, so nothing jerks.
  function reach(target, s) {
    var dur = Math.min(3000, 450 + target * 55) / 0.7 / 1000;
    var w = 2 * Math.PI / 0.4, amp = Math.min(1.2, 0.12 * target);
    var m = Math.min(1.6, amp * w / 0.62 * dur / target);
    if (s < dur) {
      var q = s / dur;
      return { x: target * (q * q * (3 - 2 * q) + m * (q * q * q - q * q)), dur: dur, done: false };
    }
    var e = s - dur;
    return { x: e > 0.9 ? target : target + m * target / dur / w * Math.exp(-7 * e) * Math.sin(w * e), dur: dur, done: e > 0.9 };
  }

  // =====================================================================
  // Syringe: a close-up of the needle in an upside-down vial and the first
  // units of the barrel. The plunger draws the dose while the vial empties.
  // =====================================================================
  var SY = { cx: 62, y0: 82, ticks: 64, labels: 16, bubbles: 6 };
  var SY_VIAL = 'M30 -128 Q30 -140 42 -140 L82 -140 Q94 -140 94 -128 L94 12 C94 19 79 18 79 24 L79 30 L45 30 L45 24 C45 18 30 19 30 12 Z';
  var SY_VIAL_IN = 'M32.4 -128 Q32.4 -138 42 -138 L82 -138 Q91.6 -138 91.6 -128 L91.6 11.4 C91.6 17 76.8 16.4 76.8 23.4 L76.8 31 L47.2 31 L47.2 23.4 C47.2 16.4 32.4 17 32.4 11.4 Z';
  function syBarrel(h) {
    return 'M42 ' + h + ' L42 79 C42 75 51 74 62 74 C73 74 82 75 82 79 L82 ' + h + ' Z';
  }

  var syringe = scene({
    reach: 7,
    swing: 0,
    markup: (function() {
      var defs =
        glass('sdGlass') + metal('sdSteel') + rubber('sdRubber') + liquid('sdLiquid') + lightFade('sdLight') +
        grad('sdBarrel', [[0, 'var(--a-edge)'], [5, 'var(--a-edge2)'], [14, 'var(--a-clear)'], [40, 'var(--a-body)'], [74, 'var(--a-clear)'], [92, 'var(--a-edge2)'], [100, 'var(--a-edge)']]) +
        grad('sdRod', [[0, 'var(--a-rod2)'], [16, 'var(--a-rod0)'], [34, 'var(--a-rod1)'], [70, 'var(--a-rod1)'], [100, 'var(--a-rod2)']]) +
        grad('sdVane', [[0, 'var(--a-rod0)'], [38, 'var(--a-rod0)'], [52, 'var(--a-rod2)'], [100, 'var(--a-rod1)']]) +
        grad('sdHub', [[0, 'var(--a-edge)'], [20, 'var(--a-hi)', 0.85], [42, 'var(--a-hub)'], [78, 'var(--a-hub)'], [100, 'var(--a-edge)']]) +
        grad('sdUnder', [[0, '#000', 0.34], [100, '#000', 0]], true) +
        grad('sdDeep', [[0, 'var(--l2)', 0], [100, 'var(--l2)', 0.4]], true) +
        '<radialGradient id="sdBubble" cx="38%" cy="32%" r="65%"><stop offset="0" style="stop-color:#fff;stop-opacity:.95"></stop><stop offset=".35" style="stop-color:#fff;stop-opacity:.25"></stop><stop offset="1" style="stop-color:#fff;stop-opacity:.55"></stop></radialGradient>' +
        '<clipPath id="sdVialIn"><path d="' + SY_VIAL_IN + '"></path></clipPath>';

      var ticks = '', labels = '', bubbles = '', i;
      for (i = 0; i < SY.ticks; i++) ticks += '<line data-part="scale tick" data-r="tick" x1="75" y1="0" x2="82" y2="0" stroke="var(--a-tick)" stroke-width="0.8"></line>';
      for (i = 0; i < SY.labels; i++) labels += '<text data-part="scale number" data-r="label" x="88" y="0" fill="var(--a-num)" font-size="11" font-weight="600" font-family="' + MONO + '"></text>';
      for (i = 0; i < SY.bubbles; i++) bubbles += '<circle data-part="air bubble" data-r="bubble" cx="62" cy="80" r="1" fill="url(#sdBubble)" opacity="0"></circle>';

      var art =
        // vial: the wall behind the liquid, then the needle standing in it
        '<path data-part="vial glass" d="' + SY_VIAL + '" fill="url(#sdGlass)"></path>' +
        '<path data-part="needle" d="M60.5 60 L60.5 27.5 L62.9 20 L63.5 22.5 L63.5 60 Z" fill="url(#sdSteel)"></path>' +
        '<g clip-path="url(#sdVialIn)">' +
          '<path data-part="vial liquid" data-r="vLiquid" d="" fill="url(#sdLiquid)"></path>' +
          '<rect data-part="vial liquid depth" x="30" y="6" width="64" height="26" fill="url(#sdDeep)" data-r="vDeep"></rect>' +
          '<path data-part="vial liquid surface" data-r="vDisc" d="" fill="var(--l0)" fill-opacity="0.75"></path>' +
          '<path data-part="vial liquid edge" data-r="vEdge" d="" fill="none" stroke="#fff" stroke-opacity="0.8" stroke-width="0.9"></path>' +
          '<path data-part="needle tip in the vial" d="M60.5 31 L60.5 27.5 L62.9 20 L63.5 22.5 L63.5 31 Z" fill="url(#sdSteel)" opacity="0.72"></path>' +
          '<circle data-part="air bubble in the vial" data-r="vBubble" cx="62" cy="20" r="1.2" fill="url(#sdBubble)" opacity="0"></circle>' +
          '<circle data-part="air bubble in the vial" data-r="vBubble" cx="62" cy="20" r="0.8" fill="url(#sdBubble)" opacity="0"></circle>' +
          '<circle data-part="air bubble in the vial" data-r="vBubble" cx="62" cy="20" r="1" fill="url(#sdBubble)" opacity="0"></circle>' +
        '</g>' +
        '<path data-part="vial outline" d="' + SY_VIAL + '" fill="none" stroke="var(--a-line)" stroke-width="0.9"></path>' +
        '<g data-r="glintV">' +
          '<path data-part="vial reflection" d="M37 -30 L37 9 C37 15.5 49 15 49.6 23" fill="none" stroke="var(--a-hi)" stroke-width="3.4" stroke-linecap="round" opacity="0.8"></path>' +
          '<path data-part="vial rim light" d="M88.6 -30 L88.6 10 C88.6 14.5 76.5 15.5 75.4 22" fill="none" stroke="var(--a-hi)" stroke-width="1.1" stroke-linecap="round" opacity="0.6"></path>' +
        '</g>' +
        // crimp cap: rolled edge at the glass, flat face, the stopper bulging out
        '<path data-part="vial stopper face" d="M50 45 L74 45 L73.4 48 Q72.8 49.6 70 49.6 L54 49.6 Q51.2 49.6 50.6 48 Z" fill="url(#sdRubber)"></path>' +
        '<path data-part="vial crimp cap" d="M42.6 30.6 Q42.6 29.2 44.4 29.2 L79.6 29.2 Q81.4 29.2 81.4 30.6 L82 33.6 L82 43.4 Q82 46 79.4 46 L44.6 46 Q42 46 42 43.4 L42 33.6 Z" fill="url(#sdSteel)"></path>' +
        '<path data-part="vial crimp groove" d="M42 33.9 L82 33.9" stroke="#1d2430" stroke-opacity="0.45" stroke-width="0.9"></path>' +
        '<path data-part="vial crimp edge light" d="M42.4 34.9 L81.6 34.9" stroke="#fff" stroke-opacity="0.6" stroke-width="0.6"></path>' +
        '<path data-part="vial cap lower edge" d="M43 44.9 L81 44.9" stroke="#1d2430" stroke-opacity="0.35" stroke-width="1"></path>' +
        '<rect data-part="shadow on the needle" x="60.5" y="49.6" width="3" height="5" fill="url(#sdUnder)"></rect>' +

        // barrel: back wall, liquid, plunger, front wall, print
        '<path data-part="barrel" data-r="barrel" d="" fill="url(#sdBarrel)"></path>' +
        '<path data-part="liquid in the barrel" data-r="fill" d="" fill="url(#sdLiquid)" opacity="0"></path>' +
        bubbles +
        '<g data-part="plunger" data-r="plunger">' +
          '<rect data-part="plunger rod vane" x="46.5" y="11" width="31" height="520" fill="url(#sdRod)"></rect>' +
          '<rect data-part="plunger rod edge vane" x="57.6" y="11" width="8.8" height="520" fill="url(#sdVane)" stroke="var(--a-rodline)" stroke-width="0.5"></rect>' +
          '<rect data-part="plunger rod shadow" x="46.5" y="11" width="31" height="9" fill="url(#sdUnder)"></rect>' +
          // stopper: three sealing rings pressed against the wall; the top one is the reading edge
          '<path data-part="plunger stopper" d="M44.2 1 Q44.2 0 45.4 0 L78.6 0 Q79.8 0 79.8 1 L79.8 2.4 Q79.8 3.5 78.7 3.8 Q78.7 4.5 79.8 4.8 L79.8 6.6 Q79.8 7.7 78.7 8 Q78.7 8.7 79.8 9 L79.8 10.6 Q79.8 12 78.4 12 L45.6 12 Q44.2 12 44.2 10.6 L44.2 9 Q45.3 8.7 45.3 8 Q45.3 7.7 44.2 6.6 L44.2 4.8 Q45.3 4.5 45.3 3.8 Q44.2 3.5 44.2 2.4 Z" fill="url(#sdRubber)"></path>' +
          '<path data-part="plunger stopper groove" d="M45.2 4.2 L78.8 4.2 M45.2 8.4 L78.8 8.4" stroke="#000" stroke-opacity="0.55" stroke-width="1"></path>' +
          '<path data-part="plunger stopper ring light" d="M46 5.3 L78 5.3 M46 9.5 L78 9.5" stroke="#fff" stroke-opacity="0.16" stroke-width="0.6"></path>' +
          '<path data-part="plunger stopper edge" d="M45.4 0.5 L78.6 0.5" stroke="#fff" stroke-opacity="0.42" stroke-width="0.7"></path>' +
        '</g>' +
        '<path data-part="barrel outline" data-r="barrelLine" d="" fill="none" stroke="var(--a-line)" stroke-width="0.9"></path>' +
        '<path data-part="barrel inner wall" d="M44 600 L44 80.5 M80 600 L80 80.5" fill="none" stroke="var(--a-line)" stroke-opacity="0.45" stroke-width="0.6"></path>' +
        '<g data-r="glintB">' +
          '<rect data-part="barrel reflection" data-r="shineB" x="47.4" y="80" width="4.4" height="100" rx="2.2" fill="url(#sdLight)" opacity="0.85"></rect>' +
          '<rect data-part="barrel rim light" data-r="rimB" x="77" y="84" width="1.3" height="100" rx="0.65" fill="url(#sdLight)" opacity="0.6"></rect>' +
        '</g>' +
        // hub: a frosted collar on the barrel's convex end, then a faceted cone
        '<path data-part="hub collar" d="M54.4 70 Q54.4 68.8 55.8 68.8 L68.2 68.8 Q69.6 68.8 69.6 70 L69.6 74.6 Q62 73.2 54.4 74.6 Z" fill="url(#sdHub)" stroke="var(--a-line)" stroke-width="0.6"></path>' +
        '<path data-part="hub body" d="M56.6 68.8 L58.6 59.6 Q58.8 58.6 59.8 58.6 L64.2 58.6 Q65.2 58.6 65.4 59.6 L67.4 68.8 Z" fill="url(#sdHub)" stroke="var(--a-line)" stroke-width="0.6"></path>' +
        '<path data-part="hub facet" d="M60.4 68.4 L61 59.4" stroke="var(--a-hi)" stroke-width="0.8" opacity="0.8"></path>' +
        '<path data-part="hub facet" d="M64.2 68.4 L63.6 59.4" stroke="var(--a-line)" stroke-width="0.6" opacity="0.6"></path>' +
        ticks + labels +
        '<line data-part="dose marker line" data-r="mark" x1="37" y1="82" x2="86" y2="82" stroke="var(--a-mark)" stroke-width="1.5" stroke-dasharray="4 3" opacity="0"></line>' +
        '<rect data-part="dose marker badge" data-r="badge" x="7" y="72" width="30" height="18" rx="6" fill="var(--a-mark)" opacity="0"></rect>' +
        '<text data-part="dose marker label" data-r="markText" x="22" y="85" fill="var(--a-mark)" font-size="11" text-anchor="middle" font-weight="700" font-family="' + MONO + '" opacity="0"></text>';
      var shade = '<path d="M30 0 L94 0 L94 12 C94 19 79 18 79 24 L79 29 L82 31 L82 46 L74 46 L73 50 L63.5 50 L63.5 59 L65.4 59 L68 69 L69.6 69 L69.6 74 L54.4 74 L54.4 69 L56 69 L58.6 59 L60.5 59 L60.5 50 L51 50 L50 46 L42 46 L42 31 L45 29 L45 24 C45 18 30 19 30 12 Z"></path><path data-r="shadeBarrel" d=""></path>';
      return wrap('syringe-viz', '0 0 160 320', shade, defs, art);
    })(),

    key: function(a) { return [a.units, a.water, a.mlPerUnit, a.overflow].join('|'); },
    bind: refs,
    idle: function(s) { return !(s.target > 0); },
    reset: function(s) {
      s.v = 0;
      s.fluid = s.fluid || new Fluid(19, 15, 3.4, 5);
      s.fluid.still();
      s.bub = [];
      s.vb = [];
      s.speed = 0;
    },

    layout: function(s) {
      var a = s.args, r = s.r;
      // the drawing never goes past the chosen syringe: a larger dose fills it
      // to the top, in red, instead of stretching the page
      var cap = a.cap > 0 ? a.cap : Infinity, target = s.target = Math.min(a.units, cap);
      if (s.played && !s.playing) s.v = target;
      // the scale runs down to the height of the text beside it (fitH, in the
      // drawing's units), always with a few units below the dose, packed
      // tighter only when the dose would not fit otherwise
      var room = a.fitH ? a.fitH - 22 - SY.y0 : 0;
      var range = Math.max(10, Math.ceil(target) + 3), px = 6.5 * Math.min(1, 40 / range);
      if (room) {
        px = clamp(room / range, 2.5, 6.5);
        range = Math.max(range, room / px);
      }
      if (range > cap) {
        range = Math.max(target, cap);
        px = room ? clamp(room / range, 2.5, 6.5) : 6.5 * Math.min(1, 40 / range);
      }
      s.px = px;
      var H = s.H = Math.round((SY.y0 + range * px + 22) * 100) / 100, box = '0 0 160 ' + H;
      set(r.svg, 'viewBox', box);
      if (r.shadeSvg) set(r.shadeSvg, 'viewBox', box);
      // fades out just past the last number, without a mask over the moving parts
      if (r.body) r.body.style.setProperty('--fade', ((SY.y0 + range * px + 6) / H * 100).toFixed(1) + '%');
      set(r.barrel, 'd', syBarrel(H + 10));
      set(r.barrelLine, 'd', syBarrel(H + 10));
      if (r.shadeBarrel) set(r.shadeBarrel, 'd', syBarrel(H + 10));
      set(r.shineB, 'height', f2(H - 86));
      set(r.rimB, 'height', f2(H - 90));
      if (r.body) r.body.classList.toggle('over', !!a.overflow);

      // the scale goes on past the window, as on a real syringe, but ends at
      // the syringe's own capacity
      var last = Math.floor((H - SY.y0) / px);
      if (a.cap > 0) last = Math.min(last, Math.floor(a.cap));
      var stepU = range > 50 ? 2 : 1, every = range > 50 ? 10 : 5, ti = 0, li = 0;
      for (var i = 0; i <= last && ti < r.tick.length; i += stepU) {
        var y = f2(SY.y0 + i * px), major = i % every === 0, el = r.tick[ti++];
        show(el, true);
        set(el, 'y1', y);
        set(el, 'y2', y);
        set(el, 'x1', major ? '69' : '74.5');
        set(el, 'stroke-width', major ? '1.2' : '0.8');
        set(el, 'stroke-opacity', major ? '1' : '0.62');
        if (major && li < r.label.length) {
          var lb = r.label[li++];
          show(lb, true);
          set(lb, 'y', f2(SY.y0 + i * px + 3.5));
          setText(lb, String(i));
        }
      }
      for (; ti < r.tick.length; ti++) show(r.tick[ti], false);
      for (; li < r.label.length; li++) show(r.label[li], false);
    },

    start: function(s) { s.v = 0; s.bub = []; s.vb = []; s.seed = 0; },
    rest: function(s) { s.v = s.target; s.fluid.still(); s.bub = []; s.vb = []; },

    step: function(s, dt, ax, ay) {
      if (s.playing) {
        var m = reach(s.target, s.t), v = Math.max(0, m.x);
        s.speed = (v - s.v) / dt * s.px;
        s.v = v;
        // suction pulls a dent into the surface above the needle and keeps it restless
        ay += Math.abs(s.speed) * 0.55;
        ax += s.speed * 0.5 * Math.sin(s.t * 6.3);
        // fine air bubbles come in with the liquid while the plunger is quick;
        // they rise and are gone before the dose is reached
        s.seed += Math.max(0, s.speed) * dt;
        if (s.seed > 13 && s.t < m.dur * 0.6 && s.bub.length < SY.bubbles) {
          s.seed = 0;
          var k = s.bub.length;
          s.bub.push({ x: 62 + [-9, 6, -3, 11, 2, -12][k % 6], y: SY.y0 + v * s.px - 3, r: [1.5, 1, 1.8, 0.9, 1.3, 1.1][k % 6], p: k * 1.7 });
          if (s.vb.length < 3) s.vb.push({ x: 62 + [5, -4, 8][s.vb.length], y: 27, p: k });
        }
        if (m.done) { s.playing = false; s.v = s.target; s.speed = 0; }
      }
      var i, b;
      for (i = s.bub.length - 1; i >= 0; i--) {
        b = s.bub[i];
        b.y -= (34 + b.r * 14 + Math.max(0, SY.y0 + s.v * s.px - b.y) * 0.35) * dt;
        b.p += dt * 7;
        if (b.y < 78) b.gone = true;
      }
      for (i = s.vb.length - 1; i >= 0; i--) {
        b = s.vb[i];
        if (b.gone) continue;
        b.y -= 15 * dt;
        b.p += dt * 6;
        if (b.y < s.level + 1) { b.gone = true; s.fluid.poke((b.x - 62) / 30, -16); }
      }
      s.fluid.step(dt, ax, ay);
    },
    moving: function(s) {
      for (var i = 0; i < s.bub.length; i++) if (!s.bub[i].gone) return true;
      return s.fluid.moving();
    },

    draw: function(s) {
      var r = s.r, a = s.args, v = s.v, py = SY.y0 + v * s.px, i, b;
      var level = s.level = 8 + Math.min(a.water, v * a.mlPerUnit) * 22 / a.water;
      var top = surface(s.fluid, 32.4, 91.6, level, 2.2, 1);
      set(r.vLiquid, 'd', curve(top.xs, top.front) + 'L91.6 32L32.4 32Z');
      set(r.vDisc, 'd', discPath(top));
      set(r.vEdge, 'd', curve(top.xs, top.front));

      set(r.plunger, 'transform', 'translate(0 ' + f2(py) + ')');
      // the liquid follows the stopper all the way from the hub
      set(r.fill, 'opacity', f2(clamp(v * s.px / 2, 0, 1)));
      set(r.fill, 'd', 'M44 ' + f2(py + 0.6) + ' L44 80 C44 77 52 75.6 62 75.6 C72 75.6 80 77 80 80 L80 ' + f2(py + 0.6) + ' Z');

      for (i = 0; i < r.bubble.length; i++) {
        b = s.bub[i];
        var on = b && !b.gone && b.y < py - 1;
        set(r.bubble[i], 'opacity', on ? f2(clamp((b.y - 78) / 6, 0, 1) * 0.9) : '0');
        if (!on) continue;
        set(r.bubble[i], 'cx', f2(b.x + Math.sin(b.p) * 0.8));
        set(r.bubble[i], 'cy', f2(b.y));
        set(r.bubble[i], 'r', f2(b.r));
      }
      for (i = 0; i < r.vBubble.length; i++) {
        b = s.vb[i];
        set(r.vBubble[i], 'opacity', b && !b.gone ? '0.9' : '0');
        if (!b || b.gone) continue;
        set(r.vBubble[i], 'cx', f2(b.x + Math.sin(b.p) * 0.7));
        set(r.vBubble[i], 'cy', f2(b.y));
      }

      var marked = v > 0.05;
      set(r.mark, 'opacity', marked ? '0.9' : '0');
      set(r.badge, 'opacity', marked ? '0.2' : '0');
      set(r.markText, 'opacity', marked ? '1' : '0');
      set(r.mark, 'y1', f2(py));
      set(r.mark, 'y2', f2(py));
      set(r.badge, 'y', f2(py - 9));
      set(r.markText, 'y', f2(py + 4));
      // the label rounds like a reading would, so it never shows a number past the dose
      // and counts in whole units while it moves
      s.label = s.target < 1
        ? num(Math.min(s.target, Math.round(v * 100) / 100), 2)
        : num(Math.min(s.target, s.playing ? Math.round(v) : Math.round(v * 2) / 2), 1);
      setText(r.markText, s.label + 'u');
      var wide = clamp((s.label.length + 1) * 6.6 + 4, 30, 37);
      set(r.badge, 'width', f2(wide));
      set(r.badge, 'x', f2(37 - wide));
      set(r.markText, 'x', f2(37 - wide / 2));

      var gl = 'translate(' + f2(s.light * 2.4) + ' 0)';
      set(r.glintB, 'transform', gl);
      set(r.glintV, 'transform', gl);
    }
  });

  // =====================================================================
  // Vial: the blend, one coloured layer per peptide, or the water to add to a
  // vial, where the powder at the bottom dissolves as the water comes in.
  // =====================================================================
  var VI = { x0: 44.4, x1: 105.6, top: 146, zero: 246, bottom: 252, bands: 8, ticks: 21, labels: 6 };
  var VI_GLASS = 'M54 119 L96 119 L96 131 C96 138 108 136 108 145 L108 240 Q108 252 96 252 L54 252 Q42 252 42 240 L42 145 C42 136 54 138 54 131 Z';
  var VI_IN = 'M56.2 119 L93.8 119 L93.8 131.6 C93.8 139.6 105.6 138 105.6 146 L105.6 237 Q105.6 246.6 95 246.6 Q75 244.8 55 246.6 Q44.4 246.6 44.4 237 L44.4 146 C44.4 138 56.2 139.6 56.2 131.6 Z';

  var vial = scene({
    reach: 9,
    swing: 1,
    markup: (function() {
      var defs =
        glass('blGlass') + metal('blSteel') + rubber('blRubber') + lightFade('blLight') +
        // laid over the coloured layers: the lens effect of a full round glass
        grad('blLens', [[0, 'var(--a-lens)', 1], [9, 'var(--a-lens)', 0.35], [22, '#fff', 0.34], [36, '#fff', 0.06], [66, 'var(--a-lens)', 0.12], [88, '#fff', 0.2], [94, 'var(--a-lens)', 0.3], [100, 'var(--a-lens)', 1]]) +
        grad('blGlow', [[0, '#fff', 0], [62, '#fff', 0], [100, '#fff', 0.34]], true) +
        grad('blBase', [[0, 'var(--a-edge)'], [12, 'var(--a-hi)', 0.7], [30, 'var(--a-body)'], [62, 'var(--a-edge2)'], [84, 'var(--a-hi)', 0.5], [100, 'var(--a-edge)']]) +
        grad('blTop', [[0, '#aeb6c3'], [30, '#ffffff'], [60, '#c9d0da'], [100, '#8d96a6']]) +
        grad('blUnder', [[0, '#000', 0.4], [100, '#000', 0]], true) +
        grad('blPowder', [[0, '#ffffff'], [55, '#eef1f7'], [100, '#c3cbd9']], true) +
        '<radialGradient id="blFloor"><stop offset="0" style="stop-color:var(--a-floor);stop-opacity:.75"></stop><stop offset="1" style="stop-color:var(--a-floor);stop-opacity:0"></stop></radialGradient>' +
        '<clipPath id="blIn"><path d="' + VI_IN + '"></path></clipPath>';
      var bands = '', ticks = '', labels = '', i;
      for (i = 0; i < VI.bands; i++) bands += '<path data-part="peptide layer" data-r="band" d="" fill="none" fill-opacity="0.62"></path>';
      for (i = 0; i < VI.bands - 1; i++) bands += '<path data-part="layer boundary" data-r="seam" d="" fill="none" stroke="#fff" stroke-opacity="0.3" stroke-width="2.6"></path>';
      for (i = 0; i < VI.ticks; i++) ticks += '<line data-part="scale tick" data-r="tick" x1="108.6" y1="0" x2="113" y2="0" stroke="var(--a-tick)" stroke-width="0.8"></line>';
      for (i = 0; i < VI.labels; i++) labels += '<text data-part="scale number" data-r="label" x="121" y="0" fill="var(--a-num)" font-size="11" font-family="' + MONO + '"></text>';
      var art =
        '<ellipse data-part="contact shadow" cx="77" cy="252.4" rx="38" ry="4.2" fill="url(#blFloor)"></ellipse>' +
        '<path data-part="vial glass" d="' + VI_GLASS + '" fill="url(#blGlass)"></path>' +
        // the stopper plugs the neck and shows through the glass
        '<path data-part="rubber stopper" d="M56.4 119 L93.6 119 L93.6 131.6 Q93.6 136.8 88.4 136.8 L61.6 136.8 Q56.4 136.8 56.4 131.6 Z" fill="url(#blRubber)"></path>' +
        '<path data-part="stopper ring" d="M57 126.4 L93 126.4" stroke="#000" stroke-opacity="0.45" stroke-width="1"></path>' +
        '<path data-part="stopper ring light" d="M57.4 127.4 L92.6 127.4" stroke="#fff" stroke-opacity="0.2" stroke-width="0.6"></path>' +
        '<rect data-part="cap shadow" x="54.6" y="119" width="40.8" height="6" fill="url(#blUnder)"></rect>' +
        '<g clip-path="url(#blIn)">' +
          '<path data-part="powder" data-r="powder" d="M43 247 L43 236.5 Q50 233.6 58 235.4 Q66 232.8 76 234.6 Q86 232.6 94 235.2 Q101 233.8 107 236.6 L107 247 Z" fill="url(#blPowder)" opacity="0"></path>' +
          bands +
          '<path data-part="liquid depth" data-r="lens" d="" fill="url(#blLens)"></path>' +
          '<path data-part="light in the liquid" data-r="glow" d="" fill="url(#blGlow)"></path>' +
          '<path data-part="liquid surface" data-r="disc" d="" fill="#fff" fill-opacity="0.42"></path>' +
          '<path data-part="liquid edge" data-r="edge" d="" fill="none" stroke="#fff" stroke-opacity="0.85" stroke-width="1"></path>' +
          '<path data-part="water jet" data-r="jet" d="" fill="none" stroke="var(--l0)" stroke-width="1.1" stroke-linecap="round" opacity="0"></path>' +
        '</g>' +
        // thick glass base with its inner floor at 0 ml
        '<path data-part="glass base" d="M43 238 Q43.6 246.8 55 246.8 Q75 245 95 246.8 Q106.4 246.8 107 238 L107.4 240 Q107.4 251.4 96 251.4 L54 251.4 Q42.6 251.4 42.6 240 Z" fill="url(#blBase)"></path>' +
        '<path data-part="glass base light" d="M52 249.4 Q75 247.8 98 249.4" fill="none" stroke="var(--a-hi)" stroke-width="0.9" stroke-linecap="round" opacity="0.8"></path>' +
        '<path data-part="vial outline" d="' + VI_GLASS + '" fill="none" stroke="var(--a-line)" stroke-width="0.9"></path>' +
        '<g data-r="glint">' +
          '<path data-part="glass reflection" d="M47.6 150 Q47.6 143.4 52.4 142.6 L54.6 142.6 Q53.6 145 53.6 150 L53.6 232 Q53.6 238 50.4 236 Q47.6 234 47.6 229 Z" fill="url(#blLight)" opacity="0.85"></path>' +
          '<path data-part="glass rim light" d="M102.4 150 L102.4 234" stroke="var(--a-hi)" stroke-width="1.3" stroke-linecap="round" opacity="0.5"></path>' +
          '<path data-part="shoulder light" d="M57.4 133 C57 139.6 50 139.4 47.8 143" fill="none" stroke="var(--a-hi)" stroke-width="1.5" stroke-linecap="round" opacity="0.75"></path>' +
          '<path data-part="shoulder light" d="M93 134 C93.4 139 100 139.4 102.2 143.4" fill="none" stroke="var(--a-hi)" stroke-width="0.9" stroke-linecap="round" opacity="0.5"></path>' +
        '</g>' +
        // aluminium cap: top face, wall, rolled lower edge
        '<path data-part="aluminium cap" d="M44 98.4 L106 98.4 L106 115.8 Q106 117 105.2 117.6 L105.2 119 Q105.2 120.6 103 120.6 L47 120.6 Q44.8 120.6 44.8 119 L44.8 117.6 Q44 117 44 115.8 Z" fill="url(#blSteel)"></path>' +
        '<ellipse data-part="cap top" cx="75" cy="98.4" rx="31" ry="3.1" fill="url(#blTop)"></ellipse>' +
        '<ellipse data-part="cap opening" cx="75" cy="98.3" rx="12" ry="1.1" fill="#4b5160"></ellipse>' +
        '<path data-part="cap edge light" d="M44.2 98.9 C46 102.3 104 102.3 105.8 98.9" fill="none" stroke="#fff" stroke-opacity="0.85" stroke-width="0.7"></path>' +
        '<path data-part="cap crimp" d="M44.4 116.6 Q75 118.4 105.6 116.6" fill="none" stroke="#1d2430" stroke-opacity="0.5" stroke-width="0.9"></path>' +
        '<path data-part="cap crimp light" d="M45 117.8 Q75 119.5 105 117.8" fill="none" stroke="#fff" stroke-opacity="0.55" stroke-width="0.6"></path>' +
        ticks + labels +
        '<text data-part="scale unit" x="122" y="138" fill="var(--a-num)" opacity="0.8" font-size="10" font-family="' + MONO + '">ml</text>' +
        '<text data-part="total" data-r="total" x="75" y="266" fill="var(--a-num)" font-size="9" font-weight="500" text-anchor="middle" font-family="' + SANS + '"></text>';
      var shade = '<path d="M44 98 Q75 92 106 98 L106 119 L96 121 L96 131 C96 138 108 136 108 145 L108 240 Q108 252 96 252 L54 252 Q42 252 42 240 L42 145 C42 136 54 138 54 131 L54 121 L44 119 Z"></path>';
      return wrap('syringe-viz', '36 92 106 178', shade, defs, art);
    })(),

    key: function(a) {
      return a.water + '|' + a.totalMg + '|' + a.components.map(function(c) { return c.name + ':' + c.mg; }).join(',');
    },
    bind: refs,
    idle: function(s) { return !(s.args.water > 0); },
    reset: function(s) {
      s.fluid = s.fluid || new Fluid(23, 12.5, 2.7, 9);
      s.inner = s.inner || new Fluid(23, 5.2, 1.9, 8);
      s.fluid.still();
      s.inner.still();
      s.part = 1;
      s.jet = 0;
    },

    layout: function(s) {
      var a = s.args, r = s.r, w = Math.max(0, a.water || 0);
      // a real vial: 3 ml for up to 3 ml of water, then 5 ml, at most 10 ml
      var max = w > 5 ? 10 : w > 3 ? 5 : 3, px = (VI.zero - VI.top) / max, i;
      s.fullH = Math.min(max, w) * px;
      if (r.body) r.body.classList.toggle('over', w > max);
      // half-ml ticks, a number every ml (every 2 ml on the 10 ml vial)
      for (i = 0; i < r.tick.length; i++) {
        var on = i <= max * 2, y = f2(VI.zero - i / 2 * px), major = i % (max > 5 ? 4 : 2) === 0;
        show(r.tick[i], on);
        if (!on) continue;
        set(r.tick[i], 'y1', y);
        set(r.tick[i], 'y2', y);
        set(r.tick[i], 'x2', major ? '117' : '113');
        set(r.tick[i], 'stroke-width', major ? '1.2' : '0.8');
        set(r.tick[i], 'stroke-opacity', major ? '0.85' : '0.5');
      }
      var every = max > 5 ? 2 : 1;
      for (i = 0; i < r.label.length; i++) {
        show(r.label[i], i * every <= max);
        set(r.label[i], 'y', f2(VI.zero - i * every * px + 4));
        setText(r.label[i], String(i * every));
      }
      setText(r.total, num(a.totalMg) + ' ' + (a.unit || 'mg') + ' / ' + num(w, 2) + ' ml');
      // the drawing brings eight layers; a longer blend adds its own
      while (r.band.length < a.components.length) {
        ['band', 'seam'].forEach(function(name) {
          var copy = r[name][0].cloneNode(false);
          r.lens.parentNode.insertBefore(copy, name === 'band' ? r.seam[0] : r.lens);
          r[name].push(copy);
        });
      }
      for (i = 0; i < r.band.length; i++) {
        var c = a.components[i];
        show(r.band[i], !!c);
        if (c) set(r.band[i], 'fill', w > max ? '#f87171' : c.color === 'water' ? 'var(--l1)' : c.color);
        if (r.seam[i]) show(r.seam[i], i < a.components.length - 1);
      }
      set(r.disc, 'fill', a.fill && w <= max ? 'var(--l0)' : '#fff');
      if (a.fill && !s.played) s.part = 0;
    },

    start: function(s) {
      s.part = s.args.fill ? 0 : 1;
      s.shakes = s.args.fill ? 0 : 3;
      s.next = 0;
    },
    rest: function(s) { s.part = 1; s.jet = 0; s.fluid.still(); s.inner.still(); },

    step: function(s, dt, ax, ay) {
      if (s.playing && s.args.fill) {
        // the water runs in through the stopper and dissolves the powder
        var dur = 1.1 + s.fullH / 60, q = clamp(s.t / dur, 0, 1);
        s.part = q * q * (3 - 2 * q);
        s.jet = clamp(s.t / 0.15, 0, 1) * clamp((dur * 0.93 - s.t) / 0.12, 0, 1);
        if (s.jet > 0.1) s.fluid.poke(0.12 * Math.sin(s.t * 5), 170 * dt * s.jet * (1.4 + Math.sin(s.t * 31)));
        if (q >= 1) { s.playing = false; s.jet = 0; }
      } else if (s.playing) {
        // a short swirl of the hand: three pushes, each against the last
        if (s.shakes > 0 && s.t >= s.next) {
          s.leanV += (s.shakes % 2 ? 1 : -1) * [0, 70, 105, 85][s.shakes];
          s.next += 0.19;
          s.shakes--;
        }
        if (!s.shakes) s.playing = false;
      }
      s.fluid.step(dt, ax, ay);
      // the layers inside are nearly as heavy as each other, so they answer
      // slowly and go on rolling after the surface is calm
      s.inner.step(dt, ax * 0.42, ay * 0.3);
    },
    moving: function(s) { return s.fluid.moving() || s.inner.moving(); },

    draw: function(s) {
      var r = s.r, a = s.args, full = s.fullH * s.part, level = VI.zero - full, n = a.components.length, i, k;
      var wet = full > 0.6;
      show(r.lens, wet); show(r.glow, wet); show(r.disc, wet); show(r.edge, wet);
      set(r.powder, 'opacity', a.fill && s.part < 1 ? f2(1 - clamp(s.part * 1.35, 0, 1)) : '0');
      if (wet) {
        // a nearly empty vial has no room for waves
        var amp = clamp(full / 14, 0.1, 1);
        var top = surface(s.fluid, VI.x0, VI.x1, level, 3.4 * clamp(full / 8, 0.3, 1), amp);
        var closed = 'L' + VI.x1 + ' 248L' + VI.x0 + ' 248Z';
        var under = null, y = VI.zero, front = curve(top.xs, top.front);
        for (i = 0; i < n; i++) {
          var part = full * a.components[i].mg / a.totalMg, upper;
          y -= part;
          if (i === n - 1) upper = top.front;
          else {
            // a thin layer can only move as far as its neighbours leave room
            var room = clamp(Math.min(part, full * a.components[i + 1].mg / a.totalMg) / 14, 0.08, 1);
            upper = new Array(s.inner.n);
            for (k = 0; k < upper.length; k++) {
              var u = k / (upper.length - 1) * 2 - 1;
              upper[k] = y - 2 + 2 * Math.sqrt(Math.max(0, 1 - u * u)) + (s.inner.h[k] * (i % 2 ? 0.8 : 1) + s.fluid.h[k] * 0.25) * room;
            }
          }
          var line = i === n - 1 ? front : curve(top.xs, upper);
          set(r.band[i], 'd', line + (under ? curve(top.xs.slice().reverse(), under.slice().reverse(), 'L') + 'Z' : closed));
          if (i < n - 1) set(r.seam[i], 'd', line);
          under = upper;
        }
        set(r.lens, 'd', front + closed);
        set(r.glow, 'd', front + closed);
        set(r.disc, 'd', discPath(top));
        set(r.edge, 'd', front);
      } else {
        for (i = 0; i < n; i++) set(r.band[i], 'd', '');
      }
      set(r.jet, 'opacity', f2(s.jet * (0.62 + 0.1 * Math.sin(s.t * 37))));
      if (s.jet > 0) set(r.jet, 'd', 'M75 137Q' + f2(75 + Math.sin(s.t * 23) * 0.5) + ' 180 ' + f2(75 + Math.sin(s.t * 19) * 0.7) + ' ' + f2(level + 3));
      set(r.glint, 'transform', 'translate(' + f2(s.light * 2.6) + ' 0)');
    }
  });

  // =====================================================================
  // Nasal spray: the pump is pressed once per spray, the liquid climbs the
  // dip tube, leaves the nozzle as mist, and the bottle empties a little.
  // =====================================================================
  var SP = { presses: 6, cycle: 0.9, drops: 26, base: 236 };
  var SP_BOTTLE = 'M45 199 L85 199 L85 211 C85 220 99 222 99 236 L99 360 L31 360 L31 236 C31 222 45 220 45 211 Z';
  var SP_IN = 'M47.4 199 L82.6 199 L82.6 212 C82.6 222 96.4 224 96.4 237 L96.4 360 L33.6 360 L33.6 237 C33.6 224 47.4 222 47.4 212 Z';
  var SP_TUBE = 'M54 346 C58 322 76 300 72 270 C69 246 62 228 66 199';

  var spray = scene({
    reach: 7,
    swing: 1,
    markup: (function() {
      var defs =
        glass('spGlass') + black('spBlack') + liquid('spLiquid') + lightFade('spLight') +
        grad('spDeep', [[0, 'var(--l2)', 0], [100, 'var(--l2)', 0.45]], true) +
        grad('spUnder', [[0, '#000', 0.6], [100, '#000', 0]], true) +
        grad('spTile', [[0, 'var(--a-tile0)'], [100, 'var(--a-tile1)']], true) +
        '<radialGradient id="spMist"><stop offset="0" style="stop-color:var(--a-mist);stop-opacity:.5"></stop><stop offset=".55" style="stop-color:var(--a-mist);stop-opacity:.16"></stop><stop offset="1" style="stop-color:var(--a-mist);stop-opacity:0"></stop></radialGradient>' +
        '<clipPath id="spIn"><path d="' + SP_IN + '"></path></clipPath>' +
        '<clipPath id="spAbove"><rect data-r="above" x="30" y="190" width="70" height="46"></rect></clipPath>' +
        '<clipPath id="spBelow"><rect data-r="below" x="30" y="236" width="70" height="130"></rect></clipPath>';
      var i, th, x, ribs = '', drops = '';
      // the ribs stand evenly around the cap, so they crowd towards its edges
      for (i = -11; i <= 11; i++) {
        th = i * 7.6 * Math.PI / 180;
        x = 65 + 29 * Math.sin(th);
        var w = 2.3 * Math.cos(th), lit = 0.05 + 0.34 * Math.max(0, Math.cos(th + 0.75)) + (i > 9 ? 0.12 : 0);
        ribs += '<rect data-part="cap rib" x="' + f2(x - w / 2) + '" y="175.4" width="' + f2(w * 0.62) + '" height="21.8" rx="0.5" fill="#fff" fill-opacity="' + f2(lit) + '"></rect>' +
          '<rect data-part="cap groove" x="' + f2(x + w * 0.14) + '" y="175.4" width="' + f2(w * 0.5) + '" height="21.8" fill="#000" fill-opacity="0.6"></rect>';
      }
      for (i = 0; i < SP.drops; i++) drops += '<circle data-part="spray droplet" data-r="drop" cx="0" cy="0" r="1" fill="var(--' + (i % 3 ? 'a-drop0' : 'a-drop1') + ')" opacity="0"></circle>';
      var art =
        '<path data-part="bottle glass" d="' + SP_BOTTLE + '" fill="url(#spGlass)"></path>' +
        // the tube above the liquid; below, the liquid bends its image sideways
        '<g clip-path="url(#spAbove)">' +
          '<path data-part="dip tube" d="' + SP_TUBE + '" fill="none" stroke="var(--a-tube0)" stroke-width="4"></path>' +
          '<path data-part="dip tube bore" d="' + SP_TUBE + '" fill="none" stroke="var(--a-tube1)" stroke-width="1.8"></path>' +
        '</g>' +
        '<g clip-path="url(#spIn)">' +
          '<path data-part="liquid" data-r="liquid" d="" fill="url(#spLiquid)"></path>' +
          '<g clip-path="url(#spBelow)"><g data-r="bent" transform="translate(2.6 0)">' +
            '<path data-part="dip tube in the liquid" d="' + SP_TUBE + '" fill="none" stroke="var(--a-tube0)" stroke-width="4.6" opacity="0.7"></path>' +
            '<path data-part="dip tube bore in the liquid" d="' + SP_TUBE + '" fill="none" stroke="var(--a-tube1)" stroke-width="2" opacity="0.7"></path>' +
          '</g></g>' +
          '<rect data-part="liquid depth" x="31" y="250" width="68" height="60" fill="url(#spDeep)"></rect>' +
          '<path data-part="liquid surface" data-r="disc" d="" fill="var(--l0)" fill-opacity="0.8"></path>' +
          '<path data-part="liquid edge" data-r="edge" d="" fill="none" stroke="#fff" stroke-opacity="0.85" stroke-width="1"></path>' +
        '</g>' +
        '<path data-part="liquid rising in the tube" data-r="rise" d="' + SP_TUBE + '" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100" fill="none" stroke="var(--l1)" stroke-width="2" stroke-linecap="round" opacity="0"></path>' +
        '<path data-part="bottle outline" d="' + SP_BOTTLE + '" fill="none" stroke="var(--a-line)" stroke-width="0.9"></path>' +
        '<g data-r="glint">' +
          '<path data-part="bottle reflection" d="M50 210 C50 223 38.6 224 38.6 238 L38.6 330" fill="none" stroke="var(--a-hi)" stroke-width="4" stroke-linecap="round" opacity="0.75"></path>' +
          '<path data-part="bottle rim light" d="M80.6 212 C80.6 223.6 93.4 225 93.4 238 L93.4 330" fill="none" stroke="var(--a-hi)" stroke-width="1.2" stroke-linecap="round" opacity="0.5"></path>' +
        '</g>' +
        '<path data-part="bottle neck thread" d="M45.4 203.4 Q65 205.4 84.6 203.4 M45.4 208 Q65 210 84.6 208" fill="none" stroke="var(--a-line)" stroke-width="0.8" opacity="0.8"></path>' +
        '<rect data-part="cap shadow on the glass" x="45.4" y="199.6" width="39.2" height="7" fill="url(#spUnder)" opacity="0.6"></rect>' +
        // the sprays given so far, on a small label
        '<rect data-part="spray count tile" x="45" y="242" width="40" height="34" rx="9" fill="url(#spTile)" stroke="var(--a-tileline)" stroke-width="0.8"></rect>' +
        '<text data-part="spray count" data-r="count" x="65" y="266" text-anchor="middle" font-size="20" font-weight="700" font-family="' + MONO + '" fill="var(--a-tiletext)"></text>' +
        // pump: ribbed screw cap, waist, the collar under the finger flange
        '<path data-part="screw cap" d="M36 175.4 Q36 172 39.4 172 L90.6 172 Q94 172 94 175.4 L94 197 Q94 200 91 200 L39 200 Q36 200 36 197 Z" fill="url(#spBlack)"></path>' +
        ribs +
        '<path data-part="screw cap edge light" d="M38.6 173.2 L91.4 173.2" stroke="#fff" stroke-opacity="0.34" stroke-width="0.9"></path>' +
        '<path data-part="screw cap lower edge" d="M38 198.6 L92 198.6" stroke="#fff" stroke-opacity="0.12" stroke-width="0.7"></path>' +
        '<rect data-part="pump waist" x="43" y="157" width="44" height="15.4" fill="url(#spBlack)"></rect>' +
        '<rect data-part="pump waist shadow" x="43" y="158" width="44" height="6" fill="url(#spUnder)"></rect>' +
        '<path data-part="pump collar" d="M38 131 L92 131 L92 155.6 Q92 158 89.6 158 L40.4 158 Q38 158 38 155.6 Z" fill="url(#spBlack)"></path>' +
        '<path data-part="pump collar lower edge" d="M40.4 157 L89.6 157" stroke="#fff" stroke-opacity="0.16" stroke-width="0.8"></path>' +
        '<g data-part="pump head" data-r="head">' +
          '<rect data-part="flange shadow" x="38" y="131" width="54" height="9" fill="url(#spUnder)"></rect>' +
          '<path data-part="nozzle" d="M59 78 L59 50 Q59 44 65 44 Q71 44 71 50 L71 78 C71 81 75 82 75 86 L76.4 116 L53.6 116 L55 86 C55 82 59 81 59 78 Z" fill="url(#spBlack)"></path>' +
          '<path data-part="nozzle light" d="M61.6 50.4 L61.6 78 C61.6 81.4 58.2 83 58 88 L57 113" fill="none" stroke="#fff" stroke-opacity="0.42" stroke-width="1.3" stroke-linecap="round"></path>' +
          '<path data-part="nozzle rim light" d="M69.9 51 L69.9 78.4 C69.9 81.6 73.8 83 73.9 87 L75 113" fill="none" stroke="#fff" stroke-opacity="0.16" stroke-width="0.7" stroke-linecap="round"></path>' +
          '<ellipse data-part="nozzle tip" cx="65" cy="45.8" rx="3.6" ry="1.5" fill="#2f3137"></ellipse>' +
          '<ellipse data-part="nozzle opening" data-r="hole" cx="65" cy="45.7" rx="1.3" ry="0.7" fill="#000"></ellipse>' +
          '<rect data-part="nozzle ring" x="52" y="115" width="26" height="8" rx="2" fill="url(#spBlack)"></rect>' +
          '<path data-part="nozzle ring light" d="M54 116 L76 116" stroke="#fff" stroke-opacity="0.25" stroke-width="0.7"></path>' +
          '<rect data-part="finger flange" x="30" y="122" width="70" height="9" rx="3.8" fill="url(#spBlack)"></rect>' +
          '<path data-part="finger flange light" d="M34 123.2 L96 123.2" stroke="#fff" stroke-opacity="0.36" stroke-width="1" stroke-linecap="round"></path>' +
        '</g>' +
        '<g data-part="mist">' +
          '<ellipse data-part="mist cloud" data-r="mist" cx="65" cy="30" rx="6" ry="6" fill="url(#spMist)" opacity="0"></ellipse>' +
          '<ellipse data-part="mist cloud" data-r="mist" cx="65" cy="30" rx="6" ry="6" fill="url(#spMist)" opacity="0"></ellipse>' +
          '<ellipse data-part="mist cloud" data-r="mist" cx="65" cy="30" rx="6" ry="6" fill="url(#spMist)" opacity="0"></ellipse>' +
          drops +
        '</g>';
      return wrap('spray-viz', '0 -30 130 324', '', defs, art);
    })(),

    key: function(a) { return String(a.n); },
    bind: refs,
    idle: function() { return false; },
    reset: function(s) {
      s.fluid = s.fluid || new Fluid(21, 13, 3, 8);
      s.fluid.still();
      s.count = s.args.n;
      s.press = 0;
      s.burst = 9;
      s.rise = s.riseFade = 0;
      s.low = Math.min(40, s.args.n * 4);
    },
    layout: function() {},
    start: function(s) { s.count = 0; s.i = -1; s.burst = 9; s.low = 0; },
    rest: function(s) {
      s.count = s.args.n;
      s.press = 0;
      s.burst = 9;
      s.rise = s.riseFade = 0;
      s.low = Math.min(40, s.args.n * 4);
      s.fluid.still();
    },

    step: function(s, dt, ax, ay) {
      s.burst += dt;
      if (s.playing) {
        // a large dose is shown as six presses with the count jumping ahead
        var n = s.args.n, presses = Math.min(n, SP.presses);
        var i = Math.min(presses - 1, Math.floor(s.t / SP.cycle)), u = s.t - i * SP.cycle;
        if (i !== s.i) { s.i = i; s.fired = false; }
        // finger down fast, a short hold, the spring brings the head back up
        if (u < 0.13) { var q = u / 0.13; s.press = q * q * (3 - 2 * q); }
        else if (u < 0.21) s.press = 1;
        else { var e = u - 0.21; s.press = Math.exp(-13 * e) * Math.cos(15 * e); }
        if (u >= 0.1 && !s.fired) {
          s.fired = true;
          s.burst = 0;
          s.count = Math.round((i + 1) * n / presses);
          s.fluid.poke(0.2, 34);
        }
        // the head stopping and jumping back shakes the bottle
        if (u > 0.1 && u < 0.16) ay += 520;
        if (u > 0.22 && u < 0.3) ay -= 380;
        s.rise = clamp((u - 0.2) / 0.3, 0, 1);
        s.riseFade = clamp((0.72 - u) / 0.2, 0, 1) * clamp((u - 0.18) / 0.05, 0, 1);
        if (s.t > presses * SP.cycle + 0.3) { s.playing = false; s.press = 0; s.riseFade = 0; }
      }
      // the bottle empties while the pump refills, not all at once
      s.low += (Math.min(40, s.count * 4) - s.low) * (1 - Math.exp(-dt * 7));
      s.fluid.step(dt, ax, ay);
    },
    moving: function(s) { return s.burst < 1.1 || s.fluid.moving() || Math.abs(Math.min(40, s.count * 4) - s.low) > 0.05; },

    draw: function(s) {
      var r = s.r, level = SP.base + s.low, i;
      var top = surface(s.fluid, 33.6, 96.4, level, 3, 1), front = curve(top.xs, top.front);
      set(r.liquid, 'd', front + 'L96.4 360L33.6 360Z');
      set(r.disc, 'd', discPath(top));
      set(r.edge, 'd', front);
      set(r.above, 'height', f2(level - 190));
      set(r.below, 'y', f2(level));
      set(r.head, 'transform', 'translate(0 ' + f2(s.press * 8) + ')');
      set(r.rise, 'stroke-dashoffset', f2(100 - s.rise * 100));
      set(r.rise, 'opacity', f2(s.riseFade * 0.8));
      setText(r.count, String(s.count));

      // each spray is one burst: fine droplets shot out in a cone, slowed by the
      // air and drifting, with a soft cloud that spreads and thins out
      var b = s.burst, live = b < 1.05;
      for (i = 0; i < r.drop.length; i++) {
        var late = (i % 5) * 0.022, t = b - late, on = live && t > 0;
        var life = 0.62 + (i * 7 % 6) * 0.07;
        set(r.drop[i], 'opacity', on ? f2(clamp(t / 0.04, 0, 1) * Math.max(0, 1 - t / life) * 0.9) : '0');
        if (!on) continue;
        var ang = ((i * 11) % 26 / 25 - 0.5) * 0.86, sp = 46 + (i * 5 % 9) * 5.4;
        var far = sp * (1 - Math.exp(-4.4 * t));
        set(r.drop[i], 'cx', f2(65 + Math.sin(ang) * far + Math.sin(i * 2.1 + t * 6) * 2.2 * t));
        set(r.drop[i], 'cy', f2(46 + s.press * 8 - Math.cos(ang) * far + 15 * t * t));
        set(r.drop[i], 'r', f2(0.55 + (i * 3 % 5) * 0.2 + t * 0.5));
      }
      for (i = 0; i < r.mist.length; i++) {
        var tm = b - i * 0.06, mo = live && tm > 0;
        set(r.mist[i], 'opacity', mo ? f2(clamp(tm / 0.08, 0, 1) * Math.pow(Math.max(0, 1 - tm / 0.98), 1.4)) : '0');
        if (!mo) continue;
        var g = 1 - Math.exp(-3.6 * tm);
        set(r.mist[i], 'cx', f2(65 + (i - 1) * 13 * g + Math.sin(tm * 4 + i) * 1.5));
        set(r.mist[i], 'cy', f2(42 - (26 + i * 9) * g));
        set(r.mist[i], 'rx', f2(3 + (17 + i * 3) * g));
        set(r.mist[i], 'ry', f2(4 + (18 + i * 3) * g));
      }
      set(r.glint, 'transform', 'translate(' + f2(s.light * 2.4) + ' 0)');
    }
  });

  // =====================================================================
  // Pen dial: the dial end of an injector pen. The crown turns one click per
  // unit and screws out of the barrel, then the end button gets a short push.
  // =====================================================================
  var PEN_MAX = 80, RAD = Math.PI / 180;

  var pen = scene({
    markup: (function() {
      // the numbers squeeze as they turn away: geometricPrecision keeps the
      // browser from fitting the font anew for every one of those sizes
      function pg(id, stops) { return grad(id, stops, true); }
      var defs =
        pg('pdBarrel', [[0, 'var(--pen-b0)'], [9, 'var(--pen-b1)'], [22, 'var(--pen-b2)'], [33, 'var(--pen-b3)'], [58, 'var(--pen-b4)'], [82, 'var(--pen-b5)'], [92, 'var(--pen-b6)'], [96, 'var(--pen-b5)'], [100, 'var(--pen-b0)']]) +
        pg('pdHousing', [[0, '#0b0b0d'], [10, '#33353b'], [20, '#4b4e56'], [32, '#26282c'], [56, '#141518'], [86, '#08090a'], [95, '#26282d'], [100, '#050506']]) +
        pg('pdFrame', [[0, '#6f7580'], [18, '#aeb3bc'], [50, '#c9cdd4'], [92, '#e3e6ea'], [100, '#ffffff']]) +
        pg('pdSleeve', [[0, '#8a909b'], [16, '#dcdfe5'], [40, '#ffffff'], [66, '#f3f4f7'], [88, '#cdd1d9'], [100, '#949aa5']]) +
        pg('pdSleeveShade', [[0, '#000000', 0.42], [100, '#000000', 0]]) +
        pg('pdLens', [[0, '#ffffff', 0.75], [100, '#ffffff', 0.08]]) +
        pg('pdPointer', [[0, 'var(--pen-p0)'], [30, 'var(--pen-p1)'], [58, 'var(--pen-p2)'], [100, 'var(--pen-p3)']]) +
        pg('pdScrew', [[0, '#7f8591'], [8, '#b9bec7'], [22, '#f1f2f5'], [36, '#ffffff'], [60, '#eff1f4'], [82, '#c9cdd5'], [93, '#9da3af'], [100, '#7a808c']]) +
        grad('pdExit', [[0, '#000000', 0.55], [45, '#000000', 0.16], [100, '#000000', 0]]) +
        grad('pdExitR', [[0, '#000000', 0], [55, '#000000', 0.14], [100, '#000000', 0.46]]) +
        pg('pdKnob', [[0, '#050506'], [12, '#2b2d32'], [24, '#4a4d55'], [38, '#26282c'], [66, '#121316'], [90, '#0a0a0c'], [96, '#26282e'], [100, '#050506']]) +
        pg('pdKnobShade', [[0, '#000000', 0.6], [18, '#000000', 0], [62, '#000000', 0], [92, '#000000', 0.55], [100, '#000000', 0.2]]) +
        pg('pdCap', [[0, '#050506'], [10, '#33363c'], [23, '#6b6f79'], [36, '#34363c'], [66, '#141518'], [92, '#0a0a0c'], [97, '#2c2f35'], [100, '#060607']]) +
        grad('pdBevelL', [[0, '#ffffff', 0.34], [100, '#ffffff', 0]]) +
        grad('pdBevelR', [[0, '#000000', 0], [100, '#000000', 0.6]]) +
        '<radialGradient id="pdFloor"><stop offset="0" style="stop-color:var(--a-floor);stop-opacity:.8"></stop><stop offset="1" style="stop-color:var(--a-floor);stop-opacity:0"></stop></radialGradient>' +
        pg('pdGloss', [[0, '#fff', 0], [38, '#fff', 0.62], [55, '#fff', 0.5], [100, '#fff', 0]]) +
        grad('pdSheen', [[0, '#fff', 0], [35, '#fff', 0.05], [68, '#fff', 0.2], [100, '#fff', 0.14]]) +
        '<clipPath id="pdWinClip"><rect x="81" y="51" width="50" height="30" rx="2.4"></rect></clipPath>' +
        '<clipPath id="pdScrewClip"><rect data-r="screwClip" x="148" y="32" width="0" height="68"></rect></clipPath>' +
        '<clipPath id="pdKnobClip"><rect width="58" height="84" rx="5"></rect></clipPath>' +
        '<clipPath id="pdBarrelClip"><path d="M-50 24 H145 Q148 24 148 27 V105 Q148 108 145 108 H-50 Z"></path></clipPath>';
      var art =
        '<g transform="translate(-16 0)">' +
          '<ellipse data-part="shadow under the pen" data-r="floor" cx="150" cy="112" rx="150" ry="9" fill="url(#pdFloor)"></ellipse>' +
          // coloured barrel with its gloss, and the black housing running into it
          '<path data-part="barrel" d="M-50 24 H145 Q148 24 148 27 V105 Q148 108 145 108 H-50 Z" fill="url(#pdBarrel)"></path>' +
          '<path data-part="housing" d="M148 34 V98 H100 C62 97 34 86 -16 82 V50 C34 46 62 35 100 34 Z" fill="url(#pdHousing)"></path>' +
          '<path data-part="housing upper edge" d="M-16 50 C34 46 62 35 100 34 H148" fill="none" stroke="#fff" stroke-opacity="0.3" stroke-width="0.9"></path>' +
          '<path data-part="housing lower edge" d="M-16 82 C34 86 62 97 100 98 H148" fill="none" stroke="#000" stroke-opacity="0.6" stroke-width="1"></path>' +
          '<g clip-path="url(#pdBarrelClip)"><g data-r="glint">' +
            '<rect data-part="barrel gloss" x="-20" y="25.6" width="168" height="7" fill="url(#pdGloss)"></rect>' +
            '<path data-part="housing gloss" d="M148 37 H102 C64 38.4 38 47 -10 51 V58 C38 55 64 47.6 102 46.4 H148 Z" fill="url(#pdSheen)"></path>' +
          '</g></g>' +
          '<rect data-part="barrel end" x="144.6" y="25" width="3.4" height="82" fill="url(#pdBevelR)"></rect>' +
          // dose window: a bevel sunk into the housing, the number sleeve, a lens over it
          '<rect data-part="window frame" x="77.6" y="47.6" width="56.8" height="36.8" rx="5" fill="#050506"></rect>' +
          '<rect data-part="window bevel" x="78.6" y="48.6" width="54.8" height="34.8" rx="4.2" fill="url(#pdFrame)"></rect>' +
          '<rect data-part="number sleeve" x="81" y="51" width="50" height="30" rx="2.4" fill="url(#pdSleeve)"></rect>' +
          '<g clip-path="url(#pdWinClip)"><g data-part="numbers in the window" data-r="nums" text-rendering="geometricPrecision"></g>' +
            '<rect data-part="window shade" x="81" y="51" width="50" height="8" fill="url(#pdSleeveShade)"></rect></g>' +
          '<path data-part="pointer shadow" d="M81 61 C86.5 61 87.6 64.2 90.2 65.2 A2.3 2.3 0 0 1 90.2 69.6 C87.6 70.6 86.5 74 81 74 Z" fill="#000" opacity="0.22"></path>' +
          '<path data-part="pointer" d="M81 59.5 C86 59.5 87 62.9 89.6 63.9 A2.2 2.2 0 0 1 89.6 68.1 C87 69.1 86 72.5 81 72.5 Z" fill="url(#pdPointer)"></path>' +
          '<path data-part="pointer light" d="M82 61 C85.5 61 86.6 63.3 89.2 64.5" fill="none" stroke="#fff" stroke-opacity="0.65" stroke-width="0.8" stroke-linecap="round"></path>' +
          '<g clip-path="url(#pdWinClip)"><path data-part="window reflection" data-r="lens" d="M112 48 L133 48 L133 60 C122 60 112 62 100 84 L90 84 Z" fill="url(#pdLens)" opacity="0.3"></path></g>' +
          // threaded sleeve between barrel and crown, clipped to how far it is out
          '<g clip-path="url(#pdScrewClip)">' +
            '<rect data-part="threaded sleeve" x="148" y="32" width="200" height="68" fill="url(#pdScrew)"></rect>' +
            '<g data-part="sleeve numbers" data-r="screw" text-rendering="geometricPrecision"></g>' +
            '<rect data-part="shadow at the barrel" x="148" y="32" width="17" height="68" fill="url(#pdExit)"></rect>' +
            '<rect data-part="shadow at the crown" data-r="exitR" x="0" y="32" width="12" height="68" fill="url(#pdExitR)"></rect>' +
          '</g>' +
          // end button, behind the crown: pushed in, it slides into the crown
          '<g data-part="end button" data-r="cap">' +
            '<path data-part="end button body" d="M2.5 0 Q14 0 14 14 V62 Q14 76 2.5 76 Q0 76 0 73.5 V2.5 Q0 0 2.5 0 Z" fill="url(#pdCap)"></path>' +
            '<path data-part="end button edge light" d="M7 1.6 Q13 4.4 13 14 V50 Q12.2 15 7 1.6 Z" fill="#fff" fill-opacity="0.34"></path>' +
            '<rect data-part="end button seam" x="0" y="1" width="6" height="74" fill="url(#pdSeam)"></rect>' +
          '</g>' +
          // crown: rubber grip with ribs that turn with the screw
          '<g data-part="crown" data-r="knob">' +
            '<rect data-part="crown body" width="58" height="84" rx="5" fill="url(#pdKnob)"></rect>' +
            '<g data-part="crown ribs" data-r="ribs" clip-path="url(#pdKnobClip)"></g>' +
            '<rect data-part="crown shading" width="58" height="84" rx="5" fill="url(#pdKnobShade)"></rect>' +
            '<rect data-part="crown front edge" x="0.4" y="3" width="3" height="78" rx="1.5" fill="url(#pdBevelL)"></rect>' +
            '<rect data-part="crown back edge" x="52" y="1" width="6" height="82" rx="3" fill="url(#pdBevelR)"></rect>' +
            '<circle data-part="crown mark" cx="8.4" cy="42" r="2" fill="#f2f3f5"></circle>' +
          '</g>' +
        '</g>';
      defs += grad('pdSeam', [[0, '#000000', 0.7], [100, '#000000', 0]]);
      return wrap('pen-dial-svg', '0 0 326 132', '', defs, art);
    })(),

    key: function(a) { return String(a.target); },
    bind: function(el) {
      var r = refs(el), i;
      r.n = []; r.k = [];
      r.rib = [];
      for (i = 0; i < 25; i++) {
        r.rib.push([make(r.ribs, 'rect', { x: 4, y: 0, width: 50, height: 1, rx: 1, fill: '#fff' }),
          make(r.ribs, 'rect', { x: 3, y: 0, width: 52, height: 1, fill: '#000', 'fill-opacity': 0.72 })]);
      }
      return r;
    },
    idle: function(s) { return !(s.args.target > 0); },
    reset: function(s) { s.v = 0; s.push = 0; s.rock = 0; s.rockV = 0; },
    layout: function(s) { if (s.played && !s.playing) s.v = s.args.target; },
    start: function(s) { s.v = 0; s.push = 0; },
    rest: function(s) { s.v = s.args.target; s.push = 0; s.rock = s.rockV = 0; },

    step: function(s, dt, ax, ay) {
      // a real dial has a little play in its thread: carried along by the page
      // it rocks between two clicks, never far enough to show another number
      s.rockV += (-900 * s.rock - 16 * s.rockV + clamp(ay * 0.22, -60, 60) + clamp(ax * 0.05, -60, 60)) * dt;
      s.rock = clamp(s.rock + s.rockV * dt, -0.16, 0.16);
      if (!s.playing) return;
      var target = s.args.target, m = reach(target, s.t);
      if (!m.done) {
        // ease each unit into its click so the knob ratchets instead of gliding,
        // fading in after the start and out before the dose so both stay smooth
        var x = m.x;
        if (s.t < m.dur) {
          var n = Math.floor(x), f = x - n;
          var w = s.args.detents === false ? 0 : Math.max(0, Math.min(1, x / 1.5, (target - 1 - x) / 1.5));
          x += w * (f * f * f * (f * (f * 6 - 15) + 10) - f);
        }
        s.v = Math.max(0, x);
        return;
      }
      s.v = target;
      // once set, only the end button is pressed in and springs back
      var e = s.t - m.dur - 0.9;
      if (e < 0.14) s.push = -7 * (1 - Math.pow(1 - e / 0.14, 3));
      else if (e < 1.2) s.push = -7 * Math.exp(-6 * (e - 0.14)) * Math.cos(2 * Math.PI * (e - 0.14) / 0.32);
      else { s.push = 0; s.playing = false; }
    },
    moving: function(s) { return Math.abs(s.rock) > 0.004 || Math.abs(s.rockV) > 0.05; },

    draw: function(s) {
      var r = s.r, target = Math.max(1, s.args.target), k, phi, cos, el;
      var v = s.v, seen = Math.max(0, v + (s.playing ? 0 : s.rock));

      // Dose sleeve in the window: every number is printed, higher ones below,
      // so the scale rolls upwards as you dial; the neighbours fade to grey
      var from = Math.max(0, Math.floor(seen) - 3), to = Math.min(PEN_MAX, Math.floor(seen) + 4);
      for (k = from; k <= to; k++) {
        phi = (k - seen) * 30 * RAD;
        if (!r.n[k]) {
          r.n[k] = make(r.nums, 'text', { 'dominant-baseline': 'central', 'font-size': 16, 'font-weight': 600, fill: '#111214', 'font-family': SANS });
          r.n[k].textContent = k;
        }
        cos = Math.cos(phi);
        show(r.n[k], Math.abs(phi) < 1.4);
        set(r.n[k], 'transform', 'translate(99 ' + f2(66 + 26 * Math.sin(phi)) + ') scale(1 ' + Math.max(0.01, cos).toFixed(3) + ')');
        set(r.n[k], 'opacity', f2(0.12 + 0.88 * Math.pow(Math.max(0, cos), 4)));
      }
      for (k in r.n) if (k < from || k > to) show(r.n[k], false);

      // From 20 units up the crown screws out until its button stops 10px from
      // the right edge; a smaller dose moves it the same distance per unit
      var p = 116 / Math.max(20, target), ext = v * p;

      // The print on the sleeve runs from 0 at the crown up to the dose where it
      // leaves the barrel, every number of it. A large dose packs it at the real
      // pen's density (16 per turn), a small one spreads it out. It is fixed on
      // the screw, so it turns and travels with the crown.
      var pp = Math.max(2.6, p), perTurn = clamp(42 / pp, 9, 16);
      var turn = 360 * ext / (pp * perTurn) + s.rock * 14;
      var font = Math.min(15, 0.95 * 30 * Math.sin(Math.min(90, 360 / perTurn) * RAD));
      var last = Math.min(PEN_MAX + 8, Math.floor((ext + 14) / pp) + 1), prev = null;
      for (k = 0; k <= last; k++) {
        var x = ext - 12 - k * pp;
        phi = (k * 360 / perTurn - turn) * RAD;
        cos = Math.cos(phi);
        var X = 136 + x, Y = 66 + 30 * Math.sin(phi), vis = cos > 0.15 && x > -14;
        // fades in as it comes out of the barrel instead of showing cut in half
        var emerge = clamp((x - 2) / 12, 0, 1), joined = vis && prev;
        el = r.k[k];
        if (!el) {
          if (!vis) { prev = null; continue; }
          el = r.k[k] = {
            line: make(r.screw, 'line', { stroke: '#3d4047', 'stroke-width': 1 }),
            tick: make(r.screw, 'line', { stroke: '#3d4047', 'stroke-width': k % 2 ? 0.9 : 1.2 }),
            text: make(r.screw, 'text', { 'dominant-baseline': 'central', 'font-weight': 500, fill: '#33363d', 'font-family': SANS })
          };
          el.text.textContent = k;
        }
        show(el.line, joined);
        show(el.tick, vis);
        show(el.text, vis);
        if (joined) {
          set(el.line, 'x1', f2(prev[0])); set(el.line, 'y1', f2(prev[1]));
          set(el.line, 'x2', f2(X)); set(el.line, 'y2', f2(Y));
          set(el.line, 'opacity', f2(Math.min(prev[2], cos) * emerge));
        }
        prev = vis ? [X, Y, cos] : null;
        if (!vis) continue;
        var len = (k % 2 ? 6 : 9) * font / 13, op = f2((0.3 + 0.7 * cos) * emerge);
        set(el.tick, 'x1', f2(X)); set(el.tick, 'x2', f2(X + len));
        set(el.tick, 'y1', f2(Y)); set(el.tick, 'y2', f2(Y));
        set(el.tick, 'opacity', op);
        set(el.text, 'font-size', font.toFixed(1));
        set(el.text, 'transform', 'translate(' + f2(X + len + 1.5) + ' ' + f2(Y) + ') scale(1 ' + (0.35 + 0.65 * cos).toFixed(3) + ')');
        set(el.text, 'opacity', op);
      }
      for (; k < r.k.length; k++) {
        if (r.k[k]) { show(r.k[k].line, false); show(r.k[k].tick, false); show(r.k[k].text, false); }
      }

      set(r.screwClip, 'width', f2(ext));
      set(r.exitR, 'x', f2(136 + ext));
      set(r.knob, 'transform', 'translate(' + f2(148 + ext) + ' 24)');
      // the button starts 4px under the crown's edge so the two read as one part
      set(r.cap, 'transform', 'translate(' + f2(202 + ext + s.push) + ' 28)');
      set(r.floor, 'cx', f2(98 + ext / 2));
      set(r.floor, 'rx', f2(122 + ext / 2));

      // 48 ribs around the crown; those facing the light above are brightest
      var first = Math.ceil((turn - 90) / 7.5);
      for (k = 0; k < r.rib.length; k++) {
        var th = (first + k) * 7.5 - turn, on = Math.abs(th) < 88;
        show(r.rib[k][0], on);
        show(r.rib[k][1], on);
        if (!on) continue;
        cos = Math.cos(th * RAD);
        var h = Math.max(0.5, 2.8 * cos), y = 42 + 40 * Math.sin(th * RAD) - h / 2;
        set(r.rib[k][0], 'y', f2(y));
        set(r.rib[k][0], 'height', f2(h));
        set(r.rib[k][0], 'fill-opacity', (0.03 + 0.27 * Math.pow(Math.max(0, Math.cos((th + 46 - s.light * 10) * RAD)), 3)).toFixed(3));
        set(r.rib[k][1], 'y', f2(y + h));
        set(r.rib[k][1], 'height', f2(Math.max(0.4, 2.1 * cos)));
      }
      // a lamp overhead: the gloss line wanders over the round barrel
      set(r.glint, 'transform', 'translate(0 ' + f2(s.light * 1.8) + ')');
      set(r.lens, 'transform', 'translate(' + f2(s.light * 7) + ' 0)');
    }
  });

  return { syringe: syringe, vial: vial, spray: spray, pen: pen, num: num, PEN_MAX: PEN_MAX };
})();
