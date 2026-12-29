/* Reaslity Verify. Docs: https://docs.reaslity.com  |  No tracking cookies. What it reads: https://reaslity.com/verify */
(function () {
  if (window.ReaslityVerify) return;
  var script = document.currentScript;
  var source = new URL(script && script.src ? script.src : "/verify.js", location.href);
  var api = source.origin + "/api/v1/verify";
  // ?compat=turnstile or ?compat=recaptcha takes over the markup and calls a website already has.
  var COMPAT = { turnstile: ["cf-turnstile", "cf-turnstile-response", "turnstile"], recaptcha: ["g-recaptcha", "g-recaptcha-response", "grecaptcha"] }[source.searchParams.get("compat")];
  var GATE = script && script.dataset.gate;
  // box, working, done, failed, challenge, prompt, another, try again, protected, privacy, terms, motion prompt
  var TEXT = {
    es: ["No soy un robot", "Verificando…", "Verificado", "No se pudo verificar. Toca para reintentar.", "Completa el desafío", "Toca el círculo que está abierto", "Otra imagen", "No era ese. Prueba con esta.", "Protegido por Reaslity Verify", "Privacidad", "Condiciones", "Toca el círculo que se mueve distinto"],
    en: ["I'm not a robot", "Verifying…", "Verified", "Verification failed. Tap to retry.", "Complete the challenge", "Tap the circle that is open", "Another picture", "Not that one. Try this one.", "Protected by Reaslity Verify", "Privacy", "Terms", "Tap the circle that moves differently"],
    pt: ["Não sou um robô", "Verificando…", "Verificado", "Não foi possível verificar. Toque para tentar de novo.", "Complete o desafio", "Toque no círculo que está aberto", "Outra imagem", "Não era esse. Tente com esta.", "Protegido por Reaslity Verify", "Privacidade", "Termos", "Toque no círculo que se move diferente"],
    fr: ["Je ne suis pas un robot", "Vérification…", "Vérifié", "Échec de la vérification. Touchez pour réessayer.", "Terminez le défi", "Touchez le cercle ouvert", "Autre image", "Pas celui-là. Essayez avec celle-ci.", "Protégé par Reaslity Verify", "Confidentialité", "Conditions", "Touchez le cercle qui bouge autrement"],
  };
  var POLICY = "https://reaslity.com/verify";

  // Only how much the page was used is counted, never where the pointer went or what was typed.
  var started = Date.now(), moves = 0, keys = 0, taps = 0;
  addEventListener("pointermove", function (e) { if (e.isTrusted) moves++; }, { passive: true, capture: true });
  addEventListener("keydown", function (e) { if (e.isTrusted) keys++; }, { passive: true, capture: true });
  addEventListener("pointerdown", function (e) { if (e.isTrusted) taps++; }, { passive: true, capture: true });

  /** What the browser says about itself, looking for the marks automation leaves. */
  function signals() {
    var gpu = "";
    try {
      var gl = document.createElement("canvas").getContext("webgl");
      var info = gl && gl.getExtension("WEBGL_debug_renderer_info");
      if (info) gpu = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
      var lose = gl && gl.getExtension("WEBGL_lose_context");
      if (lose) lose.loseContext();
    } catch (e) {}
    var traces = Object.keys(window).concat(Object.keys(document)).filter(function (k) {
      return /^(\$?cdc_|__playwright|__pw|__puppeteer|__selenium|__webdriver|__driver|_phantom|callPhantom|__nightmare|domAutomation)/i.test(k);
    }).slice(0, 5);
    return JSON.stringify({
      wd: navigator.webdriver === true,
      ua: navigator.userAgent,
      languages: (navigator.languages || []).length,
      screen: screen.width,
      outer: window.outerWidth,
      gpu: gpu,
      chrome: !!window.chrome,
      touch: navigator.maxTouchPoints || 0,
      // A real browser defines this on the prototype; scripts that hide it usually redefine it here.
      patched: Object.getOwnPropertyNames(navigator).indexOf("webdriver") >= 0,
      traces: traces,
      moves: moves,
      keys: keys,
      taps: taps,
      age: Date.now() - started,
    });
  }

  var K = [];
  for (var n = 2; K.length < 64; n++) {
    for (var d = 2; d * d <= n && n % d; d++);
    if (d * d > n) K.push((Math.pow(n, 1 / 3) * 4294967296) | 0);
  }
  function zeroBits(text) {
    // SHA-256 of an ASCII string; returns how many leading bits of the digest are zero.
    var len = text.length, words = [], i, t;
    for (i = 0; i < len; i++) words[i >> 2] |= text.charCodeAt(i) << (24 - (i % 4) * 8);
    words[len >> 2] |= 128 << (24 - (len % 4) * 8);
    words[(((len + 8) >> 6) << 4) + 15] = len * 8;
    var H = [1779033703, -1150833019, 1013904242, -1521486534, 1359893119, -1694144372, 528734635, 1541459225], W = [];
    for (var j = 0; j < words.length; j += 16) {
      var a = H[0], b = H[1], c = H[2], e = H[4], f = H[5], g = H[6], h = H[7], dd = H[3];
      for (t = 0; t < 64; t++) {
        if (t < 16) W[t] = words[j + t] | 0;
        else {
          var x = W[t - 15], y = W[t - 2];
          W[t] = (W[t - 16] + W[t - 7] + (((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3)) + (((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10))) | 0;
        }
        var T1 = (h + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + K[t] + W[t]) | 0;
        var T2 = ((((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (dd + T1) | 0; dd = c; c = b; b = a; a = (T1 + T2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + dd) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var bits = 0;
    for (i = 0; i < 8; i++) {
      if (H[i]) return bits + Math.clz32(H[i]);
      bits += 32;
    }
    return bits;
  }
  function post(path, data) {
    return fetch(api + path, { method: "POST", body: new URLSearchParams(data) }).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) throw new Error((j["error-codes"] || ["error"])[0]);
        return j;
      });
    });
  }
  function work(challenge, bits) {
    return new Promise(function (resolve) {
      var i = 0;
      // Short slices keep the page responsive. A message, unlike a timer, is not slowed down in a background tab.
      var channel = new MessageChannel();
      channel.port1.onmessage = function () {
        for (var end = i + 3000; i < end; i++) if (zeroBits(challenge + ":" + i) >= bits) {
          channel.port1.close();
          return resolve(String(i));
        }
        channel.port2.postMessage(0);
      };
      channel.port2.postMessage(0);
    });
  }
  function element(tag, css, text) {
    var el = document.createElement(tag);
    if (css) el.style.cssText = css;
    if (text) el.textContent = text;
    return el;
  }
  function policyLinks(lang) {
    var span = element("span", "display:inline-flex;gap:1rem");
    [["#privacy", lang[9]], ["#terms", lang[10]]].forEach(function (item) {
      var a = element("a", "color:inherit;text-decoration:underline;font-weight:600;padding:.3rem 0", item[1]);
      a.href = POLICY + item[0];
      a.target = "_blank";
      a.rel = "noopener";
      span.appendChild(a);
    });
    return span;
  }

  /** The manual challenge. Resolves with the server's answer to one tap, or null for another picture. */
  function ask(panel, manual, lang, notice) {
    return new Promise(function (resolve, reject) {
      panel.textContent = "";
      panel.style.display = "grid";
      var prompt = manual.kind === "motion" ? lang[11] : lang[5];
      var title = element("strong", "font-size:14px", prompt + " (" + manual.round + "/" + manual.rounds + ")");
      var frame = element("div", "position:relative;width:100%;max-width:320px;line-height:0");
      var img = element("img", "width:100%;border-radius:8px;cursor:pointer;touch-action:manipulation");
      img.src = manual.image;
      img.alt = prompt;
      img.tabIndex = 0;
      var cross = element("span", "position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border:3px solid #16161d;border-radius:50%;pointer-events:none;display:none");
      frame.append(img, cross);
      var status = element("span", "font-size:12px;color:#b3261e", notice || "");
      status.setAttribute("role", "status");
      var other = element("button", "border:0;background:none;padding:0;color:#4b3df5;font:600 12px system-ui,sans-serif;cursor:pointer;justify-self:start", lang[6]);
      other.type = "button";
      other.onclick = function () { resolve(null); };
      panel.append(title, frame, status, other);
      var sent = false, x = 160, y = 100;
      function send(px, py) {
        if (sent) return;
        sent = true;
        img.style.opacity = ".5";
        post("/answer", { id: manual.id, x: Math.round(px), y: Math.round(py) }).then(resolve, reject);
      }
      img.addEventListener("click", function (e) {
        if (!e.isTrusted) return;
        var r = img.getBoundingClientRect();
        send(((e.clientX - r.left) * 320) / r.width, ((e.clientY - r.top) * 200) / r.height);
      });
      // Without a mouse: arrows move the ring, Enter chooses.
      img.addEventListener("keydown", function (e) {
        var step = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
        if (step) { x = Math.max(0, Math.min(320, x + step[0])); y = Math.max(0, Math.min(200, y + step[1])); }
        else if (e.key !== "Enter" || !e.isTrusted) return;
        e.preventDefault();
        cross.style.display = "block";
        cross.style.left = x / 3.2 + "%";
        cross.style.top = y / 2 + "%";
        if (!step) send(x, y);
      });
    });
  }

  var LOGO = "data:image/png;base64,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";

  var widgets = [];
  function render(el, options) {
    if (el.__rv) return el.__rv;
    var o = Object.assign({}, el.dataset, options || {});
    var lang = TEXT[(o.lang || o.language || o.hl || document.documentElement.lang || navigator.language || "en").slice(0, 2)] || TEXT.en;
    var lower = String(o.size || o.appearance || "");
    var mode = o.mode || (COMPAT && lower !== "invisible" && lower !== "interaction-only" ? "box" : "auto");
    var box = mode === "box" || mode === "manual";
    // Turnstile checks by itself while showing its box; so does our pre-entry page.
    var autostart = box && (!!o.autostart || (!o.mode && !!COMPAT && COMPAT[2] === "turnstile"));
    var input = element("input");
    input.type = "hidden";
    input.name = o.responseFieldName || o["response-field-name"] || (COMPAT ? COMPAT[1] : "reaslity-verify-response");
    var shell = element("div", "display:inline-grid;grid-template-columns:minmax(0,1fr);gap:.4rem;max-width:100%;font-family:system-ui,sans-serif;text-align:left");
    var panel = element("div", "display:none;gap:.5rem;padding:.75rem;width:344px;max-width:100%;box-sizing:border-box;border:1px solid #c9c9d6;border-radius:12px;background:#fff;color:#16161d");
    el.append(input, shell);
    var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var button, mark, label, spinner, running = null, timer, turn = 0;
    function call(name, value) {
      var given = o[name] || o[name.replace(/-(\w)/g, function (_, c) { return c.toUpperCase(); })];
      var fn = typeof given === "function" ? given : window[given];
      if (fn) fn(value);
    }
    var callback = function (token) { call("callback", token); };
    /** Our hosted websites under attack: exchange the token for the pass and load the page. */
    function enter(token) {
      fetch("/.reaslity/pass", { method: "POST", body: new URLSearchParams({ sitekey: o.sitekey, response: token }) })
        .then(function (r) { if (!r.ok) throw new Error("pass"); return r.json(); })
        .then(function (j) {
          document.cookie = "reaslity_pass=" + j.pass + "; path=/; max-age=" + j.maxAge + "; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : "");
          location.reload();
        })
        .catch(function () { setTimeout(reset, 3000); });
    }
    if (box) {
      button = element("button", "display:flex;align-items:center;gap:.7rem;padding:.7rem 1rem;min-width:260px;width:344px;max-width:100%;box-sizing:border-box;border:1px solid #c9c9d6;border-radius:12px;background:#fff;color:#16161d;font:600 14px system-ui,sans-serif;cursor:pointer;text-align:left");
      button.type = "button";
      button.setAttribute("role", "checkbox");
      button.setAttribute("aria-checked", "false");
      mark = element("span", "width:22px;height:22px;flex:none;box-sizing:border-box;display:grid;place-items:center");
      label = element("span");
      var brand = element("small", "margin-left:auto;display:grid;justify-items:center;gap:3px;font-weight:600;color:#6a6a7c;font-size:9px;line-height:1.1;white-space:nowrap");
      // Embedded so that it shows on any website, whatever its content rules allow to be loaded.
      var logo = element("img");
      logo.src = LOGO;
      logo.alt = "";
      logo.width = logo.height = 24;
      brand.append(logo, "Reaslity Verify");
      button.append(mark, label, brand);
      shell.appendChild(button);
      if (shell.animate && !calm) shell.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 350, easing: "ease-out" });
      button.addEventListener("pointerdown", function () {
        if (button.animate && !calm) button.animate([{ transform: "scale(1)" }, { transform: "scale(.97)" }, { transform: "scale(1)" }], { duration: 220, easing: "ease-out" });
      });
    }
    var footer = element("small", "display:flex;gap:.6rem;flex-wrap:wrap;justify-content:" + (box ? "flex-end" : "flex-start") + ";align-items:center;font-size:14px");
    if (!box) footer.appendChild(element("span", "", lang[8]));
    footer.appendChild(policyLinks(lang));
    shell.append(panel, footer);

    // 0 unticked, 1 working, 2 verified, 3 failed, 4 waiting for the manual challenge.
    function paint(state) {
      if (!box) return;
      label.textContent = lang[state];
      button.setAttribute("aria-checked", String(state === 2));
      button.setAttribute("aria-busy", String(state === 1));
      if (spinner) spinner.cancel();
      spinner = null;
      mark.textContent = "";
      mark.style.border = state === 1 ? "3px solid #d9d7fb" : "2px solid " + (state === 2 ? "#1a9b5c" : "#8a8a9e");
      mark.style.borderTopColor = state === 1 ? "#4b3df5" : state === 2 ? "#1a9b5c" : "#8a8a9e";
      mark.style.borderRadius = state === 1 ? "50%" : "6px";
      mark.style.background = state === 2 ? "#1a9b5c" : "transparent";
      mark.style.color = "#fff";
      // Animated from script, which works even where a page forbids added style sheets.
      if (state === 2) tick();
      if (state === 1 && mark.animate) spinner = mark.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], { duration: 700, iterations: Infinity });
    }
    /** The tick is drawn stroke by stroke after the square fills. */
    function tick() {
      var NS = "http://www.w3.org/2000/svg";
      var svg = document.createElementNS(NS, "svg");
      var path = document.createElementNS(NS, "path");
      [["viewBox", "0 0 24 24"], ["width", "18"], ["height", "18"], ["aria-hidden", "true"]].forEach(function (a) { svg.setAttribute(a[0], a[1]); });
      [["d", "M5 12.5l4.5 4.5L19 7.5"], ["fill", "none"], ["stroke", "#fff"], ["stroke-width", "3"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["stroke-dasharray", "22"]].forEach(function (a) { path.setAttribute(a[0], a[1]); });
      svg.appendChild(path);
      mark.appendChild(svg);
      if (calm || !mark.animate) return;
      mark.animate([{ background: "transparent", transform: "scale(.6)" }, { background: "#1a9b5c", transform: "scale(1.15)", offset: .7 }, { background: "#1a9b5c", transform: "scale(1)" }], { duration: 450, easing: "ease-out" });
      path.animate([{ strokeDashoffset: 22 }, { strokeDashoffset: 0 }], { duration: 450, delay: 250, easing: "ease-out", fill: "backwards" });
    }
    function close() {
      panel.textContent = "";
      panel.style.display = "none";
    }
    function attempt(mine, mistakes, notice) {
      paint(1);
      var began = Date.now();
      return post("/challenge", { sitekey: o.sitekey, action: o.action || "" })
        .then(function (c) {
          return work(c.challenge, c.bits).then(function (solution) {
            return post("/solve", { challenge: c.challenge, solution: solution, signals: signals(), box: box && !autostart ? "1" : "0" });
          });
        })
        // The wheel stays long enough to be seen.
        .then(function (r) {
          return new Promise(function (go) { setTimeout(function () { go(r); }, box ? Math.max(0, 700 - (Date.now() - began)) : 0); });
        })
        .then(function step(r) {
          if (mine !== turn) return "";
          if (r.token) return r.token;
          paint(4);
          return ask(panel, r.manual, lang, notice).then(function (next) {
            notice = "";
            return next ? step(next) : attempt(mine, mistakes, "");
          });
        })
        .catch(function (error) {
          if (mine === turn && error.message === "wrong-answer" && mistakes < 3) return attempt(mine, mistakes + 1, lang[7]);
          throw error;
        });
    }
    function run() {
      if (running) return running;
      var mine = ++turn;
      running = attempt(mine, 0, "")
        .then(function (token) {
          if (mine !== turn || !token) return "";
          close();
          input.value = token;
          paint(2);
          // Tokens last five minutes.
          clearTimeout(timer);
          timer = setTimeout(function () { call("expired-callback"); reset(); }, 270000);
          if (o.pass) enter(token);
          callback(token);
          return token;
        })
        .catch(function (error) {
          if (mine !== turn) return "";
          running = null;
          close();
          paint(3);
          console.warn("Reaslity Verify:", error.message);
          call("error-callback", error.message);
          return "";
        });
      return running;
    }
    function reset() {
      clearTimeout(timer);
      turn++;
      running = null;
      input.value = "";
      close();
      paint(0);
      if (!box || autostart) run();
      callback("");
    }
    paint(0);
    if (box) button.addEventListener("click", function (e) { if (e.isTrusted && !input.value) run(); });
    if (!box || autostart) run();
    var form = el.closest("form");
    // A quick visitor may press send before the invisible check ends: finish it, then send.
    if (form && !box) form.addEventListener("submit", function (e) {
      if (input.value) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      var submitter = e.submitter;
      run().then(function (token) { if (token) form.requestSubmit(submitter); });
    }, true);
    var widget = { reset: reset, getResponse: function () { return input.value; }, remove: function () { turn++; clearTimeout(timer); input.remove(); shell.remove(); delete el.__rv; } };
    el.__rv = widget;
    widgets.push(widget);
    return widget;
  }
  window.ReaslityVerify = {
    render: render,
    reset: function () { widgets.forEach(function (w) { w.reset(); }); },
    getResponse: function () { return widgets.length ? widgets[0].getResponse() : ""; },
  };

  // The calls Turnstile and reCAPTCHA pages already make, answered by the same widgets.
  if (COMPAT) {
    var pick = function (id) { return widgets[COMPAT[2] === "grecaptcha" ? id || 0 : id === undefined ? 0 : id]; };
    window[COMPAT[2]] = {
      render: function (target, params) {
        var el = typeof target === "string" ? document.getElementById(target) || document.querySelector(target) : target;
        return widgets.indexOf(el && render(el, params));
      },
      reset: function (id) { if (pick(id)) pick(id).reset(); },
      getResponse: function (id) { return pick(id) ? pick(id).getResponse() : ""; },
      remove: function (id) { if (pick(id)) pick(id).remove(); },
      ready: function (fn) { fn(); },
    };
  }

  /** A website hosted elsewhere, whose owner says it is under attack: cover it until the check passes. */
  function gate() {
    var key = "reaslity-pass:" + GATE;
    try { if (Number(localStorage.getItem(key)) > Date.now()) return; } catch (e) {}
    post("/status", { sitekey: GATE }).then(function (r) {
      if (!r.underAttack) return;
      var cover = element("div", "position:fixed;inset:0;z-index:2147483647;display:grid;place-content:center;justify-items:center;gap:1rem;padding:1.5rem;background:#0d0b1c;color:#f2f1ff");
      var holder = element("div");
      cover.appendChild(holder);
      document.body.appendChild(cover);
      render(holder, {
        sitekey: GATE, mode: "box", autostart: "1",
        callback: function (token) {
          if (!token) return;
          try { localStorage.setItem(key, String(Date.now() + 3600000)); } catch (e) {}
          cover.remove();
        },
      });
    }).catch(function () {});
  }

  function auto() {
    if (GATE) gate();
    if (source.searchParams.get("render") !== "explicit") {
      var names = ".reaslity-verify[data-sitekey]" + (COMPAT ? ", ." + COMPAT[0] + "[data-sitekey]" : "");
      document.querySelectorAll(names).forEach(function (el) { render(el); });
    }
    var onload = window[source.searchParams.get("onload")];
    if (typeof onload === "function") onload();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto);
  else auto();
})();
