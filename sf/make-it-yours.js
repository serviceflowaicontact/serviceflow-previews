/* ServiceFlow "Make it yours" bar + pricing panel + tracking.
   ONE config spot for every page that sells: the 5 previews, / and /plans.

   On a preview:   <script src="/sf/make-it-yours.js" data-slug="bc" data-business="B&amp;C Stump Grinding" defer></script>
   On offer pages: <script src="/sf/make-it-yours.js" data-slug="plans" data-bar="off" defer></script>
                   and any link with data-sf-buy="149" or data-sf-buy="997" gets the right Stripe URL.

   Exclude your own visits from the numbers: open any page once with ?sfme=1 on each of your devices.
   Turn it back off with ?sfme=0. */
(function () {
  "use strict";

  // ===================== CONFIG: the only lines to edit =====================
  var CONFIG = {
    STRIPE_149: "https://buy.stripe.com/4gMdR9epO7kY5k1bHk0kE03",       // Stripe Payment Link: Website Plan, 149/mo
    STRIPE_997: "https://buy.stripe.com/fZu5kDdlK5cQeUB8v80kE04",    // Stripe Payment Link: Own it, 997 once + Watch 49/mo
    UMAMI_ID: "43b9072b-de29-4e03-867e-8004aff4e612",        // Umami Cloud website ID (Settings > Websites > Edit)
    PHONE_DISPLAY: "(251) 270-2313",
    PHONE_E164: "+12512702313",
    AGREEMENT_URL: "/agreement",
    PLANS_URL: "/plans"
  };
  // ==========================================================================

  var me = document.currentScript;
  var SLUG = (me && me.getAttribute("data-slug")) || location.pathname.split("/")[1] || "home";
  var BUSINESS = me && me.getAttribute("data-business");
  var SHOW_BAR = !(me && me.getAttribute("data-bar") === "off") && !!BUSINESS;

  function isSet(v) { return v && v.indexOf("[") !== 0; }

  // ---------- tracking (Umami Cloud) ----------
  try {
    var q = new URLSearchParams(location.search);
    if (q.get("sfme") === "1") localStorage.setItem("umami.disabled", "1");
    if (q.get("sfme") === "0") localStorage.removeItem("umami.disabled");
  } catch (e) {}
  if (isSet(CONFIG.UMAMI_ID)) {
    var u = document.createElement("script");
    u.defer = true;
    u.src = "https://cloud.umami.is/script.js";
    u.setAttribute("data-website-id", CONFIG.UMAMI_ID);
    u.setAttribute("data-domains", "previews.myserviceflowapp.com");
    document.head.appendChild(u);
  }
  function track(name) {
    try { if (window.umami && umami.track) umami.track(name, { preview: SLUG }); } catch (e) {}
  }

  // ---------- checkout links ----------
  // Unset link falls back to a text message, so a button never goes nowhere.
  function buyHref(which) {
    var base = which === "149" ? CONFIG.STRIPE_149 : CONFIG.STRIPE_997;
    if (!isSet(base)) return "sms:" + CONFIG.PHONE_E164;
    return base + (base.indexOf("?") > -1 ? "&" : "?") + "client_reference_id=" + encodeURIComponent(SLUG);
  }
  function wireBuyLinks(root) {
    root.querySelectorAll("[data-sf-buy]:not([data-sf-wired])").forEach(function (a) {
      a.setAttribute("data-sf-wired", "1");
      var which = a.getAttribute("data-sf-buy");
      a.href = buyHref(which);
      a.addEventListener("click", function () { track(which === "149" ? "click-149" : "click-997"); });
    });
  }

  // ---------- bar + panel (previews only) ----------
  var CSS = "" +
    ":root{--sfbar-h:0px}" +
    "body.sf-has-bar{padding-top:var(--sfbar-h)}" +
    "body.sf-has-bar #hd{top:var(--sfbar-h)!important}" +
    ".sf-bar{position:fixed;top:0;left:0;right:0;z-index:70;background:#0F2F44;color:#fff;font:14px/1.35 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;box-shadow:0 1px 0 rgba(255,255,255,.08)}" +
    ".sf-bar .sf-in{max-width:1120px;margin:0 auto;padding:8px 14px;display:flex;align-items:center;justify-content:center;gap:12px}" +
    ".sf-bar .sf-msg{min-width:0}" +
    ".sf-bar .sf-msg b{color:#F2A03D;font-weight:700}" +
    ".sf-bar .sf-short{display:none}" +
    "@media(max-width:400px){.sf-bar .sf-long{display:none}.sf-bar .sf-short{display:inline}}" +
    ".sf-bar button{flex:none;background:#F2A03D;color:#0F2F44;border:0;border-radius:8px;padding:7px 14px;font:inherit;font-weight:800;cursor:pointer;white-space:nowrap}" +
    "@media(max-width:560px){.sf-bar{font-size:13px}.sf-bar .sf-in{padding:7px 10px;gap:10px;justify-content:space-between}.sf-bar .sf-q{display:none}}" +
    ".sf-ov{position:fixed;inset:0;z-index:100;background:rgba(8,20,30,.55);display:none;align-items:flex-end;justify-content:center}" +
    ".sf-ov.open{display:flex}" +
    "@media(min-width:640px){.sf-ov{align-items:center}}" +
    ".sf-panel{background:#fff;color:#1A2230;width:100%;max-width:460px;max-height:92vh;overflow:auto;border-radius:18px 18px 0 0;padding:22px 20px calc(20px + env(safe-area-inset-bottom));font:15px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;box-shadow:0 -10px 40px rgba(0,0,0,.25)}" +
    "@media(min-width:640px){.sf-panel{border-radius:18px}}" +
    ".sf-panel h2{font-size:21px;line-height:1.2;margin:0 34px 4px 0;font-weight:800;letter-spacing:-.01em}" +
    ".sf-panel .sf-sub{color:#5B6675;margin:0 0 14px}" +
    ".sf-x{position:absolute;right:12px;top:10px;background:none;border:0;font-size:28px;line-height:1;color:#5B6675;cursor:pointer;padding:6px}" +
    ".sf-opt{border:1px solid #e3e8ef;border-radius:14px;padding:16px;margin-top:10px}" +
    ".sf-opt.main{border:2px solid #0e8f7e}" +
    ".sf-tag{display:inline-block;background:#0e8f7e;color:#fff;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;border-radius:999px;padding:3px 10px;margin-bottom:8px}" +
    ".sf-price{font-size:22px;font-weight:800;letter-spacing:-.01em}" +
    ".sf-opt p{margin:4px 0 0;color:#5B6675;font-size:14px}" +
    ".sf-btn{display:block;text-align:center;margin-top:12px;background:#F2A03D;color:#0F2F44;font-weight:800;text-decoration:none;border-radius:11px;padding:13px 16px;font-size:16px}" +
    ".sf-opt:not(.main) .sf-btn{background:#0F2F44;color:#fff}" +
    ".sf-foot{margin-top:14px;font-size:14px;color:#5B6675}" +
    ".sf-foot a{color:#0e8f7e;font-weight:700}" +
    ".sf-g{margin-top:10px;font-size:13px;color:#5B6675}";

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (html != null) n.innerHTML = html;
    return n;
  }

  function buildBar() {
    var style = el("style", {}, CSS);
    document.head.appendChild(style);

    var bar = el("div", { "class": "sf-bar", role: "region", "aria-label": "About this preview" });
    var inner = el("div", { "class": "sf-in" });
    var msg = el("div", { "class": "sf-msg" });
    msg.appendChild(el("span", { "class": "sf-long" }, "This site was built for "));
    msg.appendChild(el("span", { "class": "sf-short" }, "Built for "));
    var b = document.createElement("b"); b.textContent = BUSINESS; msg.appendChild(b);
    msg.appendChild(document.createTextNode("."));
    var q = el("span", { "class": "sf-q" }, " Want it live?");
    msg.appendChild(q);
    var btn = el("button", { type: "button", "aria-haspopup": "dialog" }, "Make it yours");
    inner.appendChild(msg); inner.appendChild(btn); bar.appendChild(inner);
    document.body.insertBefore(bar, document.body.firstChild);
    document.body.classList.add("sf-has-bar");

    function setH() { document.documentElement.style.setProperty("--sfbar-h", bar.offsetHeight + "px"); }
    setH();
    if (window.ResizeObserver) new ResizeObserver(setH).observe(bar); else addEventListener("resize", setH);

    // panel
    var ov = el("div", { "class": "sf-ov", role: "dialog", "aria-modal": "true", "aria-labelledby": "sf-h" });
    var p = el("div", { "class": "sf-panel", style: "position:relative" });
    p.innerHTML =
      '<button class="sf-x" type="button" aria-label="Close">&times;</button>' +
      '<h2 id="sf-h"></h2>' +
      '<p class="sf-sub">Two ways to go live. Your domain is registered in your name either way.</p>' +
      '<div class="sf-opt main"><span class="sf-tag">Most popular</span>' +
        '<div class="sf-price">$149/mo, $0 down</div>' +
        '<p>Your site built and launched, then hosting, updates and small edits. 12 month minimum, then month to month.</p>' +
        '<a class="sf-btn" data-sf-buy="149" href="#">Start for $149/mo</a></div>' +
      '<div class="sf-opt">' +
        '<div class="sf-price">Own it: $997 one time + $49/mo Watch plan</div>' +
        '<p>The site is yours. Watch covers hosting, monitoring and backups, and you can cancel it anytime.</p>' +
        '<a class="sf-btn" data-sf-buy="997" href="#">Own it for $997</a></div>' +
      '<p class="sf-g">Live in 14 days or it’s free. 30 day money back.</p>' +
      '<p class="sf-foot">Questions first? Just reply to my email or text <a href="sms:' + CONFIG.PHONE_E164 + '">' + CONFIG.PHONE_DISPLAY + '</a>.<br>' +
      '<a href="' + CONFIG.AGREEMENT_URL + '">Read the plain English agreement</a> · <a href="' + CONFIG.PLANS_URL + '">Compare plans</a></p>';
    p.querySelector("#sf-h").textContent = "Make it yours, " + BUSINESS;
    ov.appendChild(p);
    document.body.appendChild(ov);
    wireBuyLinks(p);

    var last = null;
    function open() {
      last = document.activeElement;
      ov.classList.add("open");
      document.documentElement.style.overflow = "hidden";
      p.querySelector(".sf-btn").focus();
      track("banner-open");
    }
    function close() {
      ov.classList.remove("open");
      document.documentElement.style.overflow = "";
      if (last && last.focus) last.focus();
    }
    btn.addEventListener("click", open);
    p.querySelector(".sf-x").addEventListener("click", close);
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && ov.classList.contains("open")) close(); });
  }

  function init() {
    if (SHOW_BAR) buildBar();
    wireBuyLinks(document);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
