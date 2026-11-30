/*
 * Variant switcher — a floating, draggable button that lists every branch build
 * published under ./variants/ (from variants.json) and switches between them.
 * Loaded by the main site and injected into every variant copy.
 */
(function () {
  if (window.__variantSwitcher) return;
  window.__variantSwitcher = true;

  var me = document.currentScript && document.currentScript.src;
  var ROOT = me ? me.replace(/variant-switcher\.js(\?.*)?$/, "") : "./";
  var POS_KEY = "__variant_fab_pos";
  var APP_KEYS = ["airtel-refer-proto-v1"];

  function currentSlug() {
    var m = location.pathname.match(/\/variants\/([^/]+)\//);
    return m ? m[1] : "main";
  }

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) {
      if (k === "text") n.textContent = attrs[k];
      else if (k.indexOf("on") === 0) n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }

  var CSS =
    ":host{all:initial}" +
    "*{box-sizing:border-box;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif}" +
    ".fab{position:fixed;z-index:2147483646;display:flex;align-items:center;gap:6px;height:44px;padding:0 14px 0 10px;border-radius:22px;border:0;" +
    "background:#111;color:#fff;font-size:13px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.28),0 0 0 1px rgba(255,255,255,.12) inset;" +
    "cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;max-width:220px}" +
    ".fab:active{cursor:grabbing}" +
    ".dot{width:22px;height:22px;border-radius:11px;background:#E4002B;display:flex;align-items:center;justify-content:center;flex:none}" +
    ".dot svg{width:12px;height:12px}" +
    ".lbl{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".car{opacity:.7;flex:none}" +
    ".scrim{position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.35);display:none}" +
    ".scrim.on{display:block}" +
    ".panel{position:fixed;z-index:2147483647;width:min(340px,calc(100vw - 24px));max-height:min(70vh,560px);display:none;flex-direction:column;" +
    "background:#fff;color:#1d1d1f;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.3);overflow:hidden}" +
    ".panel.on{display:flex}" +
    ".hd{padding:14px 16px 10px;border-bottom:1px solid #eee}" +
    ".hd b{display:block;font-size:15px}" +
    ".hd span{font-size:12px;color:#6b6b70}" +
    ".list{overflow:auto;padding:6px;-webkit-overflow-scrolling:touch}" +
    ".it{display:block;width:100%;text-align:left;border:0;background:none;padding:10px 12px;border-radius:12px;cursor:pointer;color:inherit}" +
    ".it:hover{background:#f4f4f6}" +
    ".it.cur{background:#fdecef}" +
    ".it .n{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14px;font-weight:600}" +
    ".it .t{font-size:10px;font-weight:700;color:#E4002B;text-transform:uppercase;letter-spacing:.06em}" +
    ".it .m{display:block;margin-top:2px;font-size:11.5px;color:#6b6b70;line-height:15px}" +
    ".it .s{display:block;margin-top:2px;font-size:11px;color:#9a9aa0;font-family:ui-monospace,Menlo,monospace}";

  function mount(variants) {
    var host = el("div", { id: "variant-switcher", "data-testid": "variant-switcher" });
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    root.appendChild(el("style", { text: CSS }));

    var slug = currentSlug();
    var cur = variants.filter(function (v) { return v.slug === slug; })[0];

    var fab = el("button", { class: "fab", "aria-label": "Switch variant", "aria-haspopup": "listbox", type: "button" }, [
      el("span", { class: "dot" }, []),
      el("span", { class: "lbl", text: cur ? cur.name : "Variants" }),
      el("span", { class: "car", text: "▾" }),
    ]);
    fab.firstChild.innerHTML =
      '<svg viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M2 3h8M2 6h8M2 9h8"/></svg>';

    var scrim = el("div", { class: "scrim" });
    var panel = el("div", { class: "panel", role: "dialog", "aria-label": "Variants" });
    panel.appendChild(
      el("div", { class: "hd" }, [
        el("b", { text: "Variants" }),
        el("span", { text: variants.length + " builds · drag the button anywhere" }),
      ]),
    );
    var list = el("div", { class: "list", role: "listbox" });
    variants.forEach(function (v) {
      var isCur = v.slug === slug;
      var item = el("button", { class: "it" + (isCur ? " cur" : ""), role: "option", "aria-selected": String(isCur), type: "button" }, [
        el("span", { class: "n" }, [el("span", { text: v.name }), el("span", { class: "t", text: isCur ? "Viewing" : v.date || "" })]),
        el("span", { class: "m", text: v.summary || "" }),
        el("span", { class: "s", text: v.branch + (v.sha ? " @ " + v.sha : "") }),
      ]);
      item.addEventListener("click", function () { go(v); });
      list.appendChild(item);
    });
    panel.appendChild(list);
    root.appendChild(scrim);
    root.appendChild(panel);
    root.appendChild(fab);
    document.body.appendChild(host);

    function go(v) {
      if (v.slug === slug) return close();
      // Each variant stores its own app state shape; start the next one clean.
      try {
        APP_KEYS.forEach(function (k) { localStorage.removeItem(k); });
        sessionStorage.clear();
      } catch (e) {}
      location.href = ROOT + v.path;
    }

    // Position (persisted, clamped to the viewport)
    var pos;
    try { pos = JSON.parse(localStorage.getItem(POS_KEY) || "null"); } catch (e) {}
    function clamp() {
      var w = fab.offsetWidth, h = fab.offsetHeight;
      var x = pos ? pos.x : window.innerWidth - w - 16;
      var y = pos ? pos.y : window.innerHeight - h - 96;
      x = Math.max(8, Math.min(window.innerWidth - w - 8, x));
      y = Math.max(8, Math.min(window.innerHeight - h - 8, y));
      pos = { x: x, y: y };
      fab.style.left = x + "px";
      fab.style.top = y + "px";
    }
    clamp();
    window.addEventListener("resize", function () { clamp(); if (open) place(); });

    // Drag vs tap
    var drag = null, open = false;
    fab.addEventListener("pointerdown", function (e) {
      drag = { sx: e.clientX, sy: e.clientY, x: pos.x, y: pos.y, moved: false };
      fab.setPointerCapture(e.pointerId);
    });
    fab.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
      drag.moved = true;
      pos = { x: drag.x + dx, y: drag.y + dy };
      clamp();
      if (open) place();
    });
    fab.addEventListener("pointerup", function () {
      if (!drag) return;
      var moved = drag.moved;
      drag = null;
      if (moved) {
        try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch (e) {}
      } else toggle();
    });
    fab.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
    scrim.addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

    function place() {
      var pw = panel.offsetWidth, ph = panel.offsetHeight, fh = fab.offsetHeight;
      var x = Math.max(12, Math.min(window.innerWidth - pw - 12, pos.x + fab.offsetWidth - pw));
      var below = pos.y + fh + 8;
      var y = below + ph < window.innerHeight - 8 ? below : Math.max(12, pos.y - ph - 8);
      panel.style.left = x + "px";
      panel.style.top = y + "px";
    }
    function toggle() { open ? close() : show(); }
    function show() {
      open = true;
      scrim.classList.add("on");
      panel.classList.add("on");
      place();
      var c = list.querySelector(".cur");
      if (c) c.scrollIntoView({ block: "nearest" });
    }
    function close() {
      open = false;
      scrim.classList.remove("on");
      panel.classList.remove("on");
    }
  }

  function start() {
    fetch(ROOT + "variants.json", { cache: "no-cache" })
      .then(function (r) { return r.json(); })
      .then(function (d) { mount(d.variants || []); })
      .catch(function () {});
  }
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
