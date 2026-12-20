(function () {
  "use strict";

  var S = seedState();
  function freshUi() {
    return { celebrate: false, userId: null, tab: "", loginRole: "", loginStep: "role", authError: "", showPw: false, focus: "", sheet: null, lotId: null, page: "",
      drafts: {}, toast: "", toastKind: "ok", security: [], securityTitle: "", demoOpen: false, top: false };
  }
  var ui = freshUi();

  var STATUS_LABEL = { listed: "Listed", reserved: "Reserved", ontheway: "On the way", weighed: "Weighed", disputed: "Disputed", confirmed: "Accepted", paid: "Paid", withdrawn: "Withdrawn" };
  var STEPS = ["Listed", "Reserved", "On the way", "Weighed", "Accepted", "Paid"];
  var STEP_AT = { listed: 0, reserved: 1, ontheway: 2, weighed: 3, disputed: 3, confirmed: 4, paid: 5, withdrawn: 0 };
  var KIND_LABEL = { Recycle: "Recycler", Reuse: "Reuse partner", Repair: "Repair shop", Recover: "Recovery facility" };
  var SIZES = [["5", "Small bag \u00B7 5 kg"], ["15", "Big bag \u00B7 15 kg"], ["40", "Sack \u00B7 40 kg"], ["120", "Bulk \u00B7 120 kg"]];

  // ---------- icons (inline SVG, so the page works offline) ----------
  var ICONS = {
    logo: '<path d="M20 12a8 8 0 01-14 5.3M4 12a8 8 0 0114-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>',
    truck: '<path d="M2 6h11v10H2zM13 9h4l3 3v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z" fill="currentColor" stroke="none"/>',
    card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
    logout: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
    home2: '<path d="M4 20V9l8-5 8 5v11zM9 20v-6h6v6"/>',
    paper: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h6M9 16h6"/>',
    bottle: '<path d="M10 2h4v3l1.5 2.5V21a1 1 0 01-1 1h-5a1 1 0 01-1-1V7.5L10 5z"/><path d="M8.5 11h7M8.5 16h7"/>',
    can: '<ellipse cx="12" cy="5.5" rx="5" ry="2"/><path d="M7 5.5v13c0 1.1 2.2 2 5 2s5-.9 5-2v-13M7 11c0 1.1 2.2 2 5 2s5-.9 5-2"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
    jar: '<path d="M8 3h8v3H8zM7 6h10l1 3v10a2 2 0 01-2 2H8a2 2 0 01-2-2V9z"/><path d="M6.5 12h11"/>',
    chair: '<path d="M7 3h10v8H7zM5 11h14v4H5zM7 15v6M17 15v6"/>',
    washer: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13.5" r="4.5"/><path d="M7 7h2M12 7h5"/>',
    shirt: '<path d="M8 3l-5 3.5L5.500 10 8 8.500V21h8V8.500l2.500 1.500L21 6.500 16 3c-.5 1.500-2 2.500-4 2.500S8.500 4.500 8 3z"/>',
    sell: '<path d="M12 5v14M5 12h14"/>'
  };
  // Two-tone illustrations for the eight materials. Colour comes from CSS (.m-Paper and so on), so each material has its own look.
  var ART = {
    "Paper": '<rect x="11" y="7" width="22" height="30" rx="3" fill="currentColor" opacity=".35" transform="rotate(-9 22 22)"/><rect x="15" y="9" width="22" height="31" rx="3" fill="currentColor"/><path d="M20 18h12M20 24h12M20 30h8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
    "Plastic": '<rect x="19" y="3" width="10" height="5" rx="1.8" fill="currentColor" opacity=".55"/><path d="M20 8h8v4l3.5 5V40a4 4 0 01-4 4h-7a4 4 0 01-4-4V17l3.5-5z" fill="currentColor"/><rect x="16.5" y="24" width="15" height="10" fill="#fff" opacity=".85"/><path d="M20 28.500h8M20 31h5" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/>',
    "Metal": '<ellipse cx="24" cy="12" rx="11" ry="4" fill="currentColor" opacity=".55"/><path d="M13 12v24c0 2.200 4.900 4 11 4s11-1.800 11-4V12c0 2.200-4.900 4-11 4s-11-1.800-11-4z" fill="currentColor"/><path d="M13 25c0 2.200 4.900 4 11 4s11-1.800 11-4" stroke="#fff" stroke-width="2.200" fill="none" opacity=".75"/><rect x="17" y="19" width="3" height="15" rx="1.500" fill="#fff" opacity=".45"/>',
    "E-waste": '<path d="M18 5v7M24 5v7M30 5v7M18 36v7M24 36v7M30 36v7M5 18h7M5 24h7M5 30h7M36 18h7M36 24h7M36 30h7" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" opacity=".7"/><rect x="11" y="11" width="26" height="26" rx="5" fill="currentColor"/><rect x="18" y="18" width="12" height="12" rx="2.500" fill="#fff" opacity=".9"/><circle cx="24" cy="24" r="2.600" fill="currentColor"/>',
    "Glass": '<rect x="16" y="4" width="16" height="7" rx="2.200" fill="currentColor" opacity=".55"/><path d="M14 15c0-2.500 1.800-4 4.500-4h11c2.700 0 4.500 1.500 4.500 4v22a6 6 0 01-6 6H20a6 6 0 01-6-6z" fill="currentColor"/><path d="M19.500 18v18" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/><rect x="14" y="25" width="20" height="3" fill="#fff" opacity=".3"/>',
    "Furniture": '<path d="M14 5h20a2 2 0 012 2v18H12V7a2 2 0 012-2z" fill="currentColor"/><rect x="8" y="25" width="32" height="8" rx="3" fill="currentColor" opacity=".7"/><path d="M14 33v10M34 33v10" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M18 11h12M18 17h12" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".7"/>',
    "Appliance": '<rect x="9" y="4" width="30" height="40" rx="5" fill="currentColor"/><circle cx="24" cy="27" r="10.500" fill="#fff" opacity=".9"/><circle cx="24" cy="27" r="6.500" fill="currentColor" opacity=".4"/><circle cx="16" cy="11" r="2" fill="#fff"/><rect x="21" y="9" width="12" height="4" rx="2" fill="#fff" opacity=".6"/>',
    "Clothes": '<path d="M17 5c1 3.200 3.500 5 7 5s6-1.800 7-5l11 6-5 9-5-2.500V42H16V17.500L11 20l-5-9z" fill="currentColor"/><path d="M19.500 6.500c1.500 3 3 4.500 4.500 4.500s3-1.500 4.500-4.500" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>'
  };
  function art(cat, size) {
    return '<svg class="ico" width="' + size + '" height="' + size + '" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + (ART[cat] || "") + "</svg>";
  }
  var ORBIT = '<svg class="orbit" viewBox="0 0 200 200" aria-hidden="true" focusable="false"><circle cx="100" cy="100" r="86" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><circle cx="100" cy="100" r="58" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><circle cx="100" cy="100" r="30" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><circle cx="100" cy="100" r="13" fill="#FFC93C"/>' +
    '<g class="spin s1"><circle cx="100" cy="14" r="9" fill="#19D3C5"/></g><g class="spin s2"><circle cx="100" cy="42" r="7" fill="#FF8A3D"/></g><g class="spin s3"><circle cx="100" cy="70" r="5.500" fill="#3DDC84"/></g></svg>';
  function icon(name, size) {
    var s = size || 24;
    return '<svg class="ico" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || "") + "</svg>";
  }

  // ---------- small helpers ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function poss(name) { return name + (/s$/i.test(name) ? "'" : "'s"); }
  function money(n) { return "\u20B9" + Number(n || 0).toLocaleString("en-IN"); }
  function el(id) { return document.getElementById(id); }
  function me() { return ui.userId ? getAccount(S, ui.userId) : null; }
  function D(k, def) { return Object.prototype.hasOwnProperty.call(ui.drafts, k) ? ui.drafts[k] : def; }
  function clearDrafts(prefix) { Object.keys(ui.drafts).forEach(function (k) { if (k.indexOf(prefix) === 0) delete ui.drafts[k]; }); }
  function toast(msg, kind) { ui.toast = msg; ui.toastKind = kind || "ok"; }
  function stars(a) { var r = avgRating(a); return r == null ? "No ratings yet" : "\u2605 " + r.toFixed(1) + " (" + a.rep.n + ")"; }
  function pips(n) {
    var h = '<span class="pips" role="img" aria-label="' + n + ' out of 5">';
    for (var i = 1; i <= 5; i++) h += '<i class="' + (i <= n ? "on" : "") + '"></i>';
    return h + "</span>";
  }
  function pill(status) { return '<span class="pill st-' + status + '">' + STATUS_LABEL[status] + "</span>"; }
  function opts(list, sel) {
    return list.map(function (o) {
      var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o;
      return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? " selected" : "") + ">" + esc(t) + "</option>";
    }).join("");
  }
  function localityOpts(sel) { return opts(Object.keys(LOCALITIES), sel); }
  function catIcon(cat) { return '<span class="cat-ico m-' + esc(cat) + '">' + art(cat, 32) + "</span>"; }
  function rangeShort(r) { return money(r.low) + "\u2013" + Number(r.high).toLocaleString("en-IN"); }
  function rangeLong(r) { return money(r.low) + " \u2013 " + money(r.high); }
  function kgShort(v) { return (v.finalWeightKg != null ? v.finalWeightKg : v.weightKg) + " kg"; }
  function chip(key, val, label, pressed) {
    return '<button type="button" class="chipbtn" data-act="setDraft" data-key="' + key + '" data-val="' + esc(val) + '" aria-pressed="' + pressed + '">' + esc(label) + "</button>";
  }
  function switchRows(prefix, source) {
    return CHECKLIST.map(function (c) {
      var on = D(prefix + c.id, !!(source && source[c.id]));
      return '<label class="switch-row"><span>' + esc(c.label) + '</span><input type="checkbox" role="switch" data-draft="' + prefix + c.id + '"' + (on ? " checked" : "") + "></label>";
    }).join("");
  }
  function readChecks(prefix, source) {
    var o = {};
    CHECKLIST.forEach(function (c) { o[c.id] = !!D(prefix + c.id, !!(source && source[c.id])); });
    return o;
  }
  function photoField(key, label) {
    var src = D(key, null);
    return '<label class="photo">' + icon("camera", 22) + "<span>" + esc(label) + '</span><input type="file" accept="image/*" data-file="' + key + '"></label>' +
      (src ? '<div class="thumbs"><figure><img src="' + src + '" alt="Attached photo preview"><figcaption>Attached</figcaption></figure></div>' : "");
  }
  function readPhoto(file, cb) {
    if (!file || !/^image\//.test(file.type)) { cb(null); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var sc = Math.min(1, 360 / Math.max(img.width, img.height));
        var c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * sc)); c.height = Math.max(1, Math.round(img.height * sc));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL("image/jpeg", 0.6));
      };
      img.onerror = function () { cb(null); };
      img.src = fr.result;
    };
    fr.onerror = function () { cb(null); };
    fr.readAsDataURL(file);
  }
  function routeList(route, open) {
    return '<ul class="route" aria-label="Best-use route">' + ROUTES.map(function (r) {
      return '<li class="r-' + r + (r === route ? " on" : (open && open.indexOf(r) !== -1 ? " open" : "")) + '">' + r + "</li>";
    }).join("") + "</ul>";
  }
  // The four things the buyer's agent checks at the door. Shown to households as information only, never as inputs.
  function checkFacts() {
    var hues = ["aqua", "violet", "yellow", "pink"];
    return '<div class="card facts"><h3 class="h3">What sets your price</h3>' +
      '<p class="small muted" style="margin:-4px 0 10px">The buyer\'s agent checks these four things at your door. You do not need to tick anything.</p>' +
      CHECKLIST.map(function (c, i) { return '<div class="fact"><span class="fdot ' + hues[i] + '">' + icon("check", 14) + "</span><span>" + esc(c.label) + "</span></div>"; }).join("") +
      '<p class="small muted" style="margin:10px 0 0">Score is 1 plus the checks that pass. Score 1 pays 0.5\u00D7, score 5 pays 1.15\u00D7.</p></div>';
  }
  function logHtml(v) {
    return "<details><summary>Activity log (" + v.history.length + ')</summary><ul class="log">' + v.history.map(function (h) {
      return "<li><b>" + esc(h.t) + "</b> " + esc(h.who) + ": " + esc(h.text) + "</li>";
    }).join("") + "</ul></details>";
  }
  function needAttention(a) {
    if (a.role === "household") return S.lots.filter(function (l) { return l.ownerId === a.id && l.status === "weighed"; }).length;
    return S.lots.filter(function (l) { return l.buyerId === a.id && ["reserved", "ontheway", "disputed", "confirmed"].indexOf(l.status) !== -1; }).length;
  }
  function fitCount(lot) {
    return S.accounts.filter(function (b) {
      return b.role === "buyer" && S.demands.some(function (d) { return d.buyerId === b.id && demandFits(lot, d, b); });
    }).length;
  }
  function thumbsFor(v, ownLabel) {
    if (!v.photo && !v.scalePhoto) return "";
    return '<div class="thumbs">' +
      (v.photo ? '<figure><img src="' + v.photo + '" alt="Photo of the lot"><figcaption>' + ownLabel + "</figcaption></figure>" : "") +
      (v.scalePhoto ? '<figure><img src="' + v.scalePhoto + '" alt="Photo of the scale reading"><figcaption>Scale photo</figcaption></figure>' : "") + "</div>";
  }

  // ---------- status copy and timeline ----------
  function statusHead(a, v, owner, buyer) {
    var h = a.role === "household";
    var bn = buyer ? buyer.name : "", on = owner ? owner.name : "";
    switch (v.status) {
      case "listed":
        var n = fitCount(v);
        return { tone: "", title: "Finding a buyer", sub: n + " buyer" + (n === 1 ? " has" : "s have") + " an open request that fits." + (v.priorityUntil > S.clock ? " Plus buyers get a 30 minute first look." : "") };
      case "reserved":
        return h ? { tone: "good", title: "A buyer reserved your lot", sub: bn + " \u00B7 " + v.slot }
                 : { tone: "good", title: "Reserved for you", sub: "Send an agent in this slot: " + v.slot };
      case "ontheway":
        return h ? { tone: "good", title: "Agent is on the way", sub: (v.agent ? v.agent + " from " + bn + ". " : "") + "Keep your handover code ready." }
                 : { tone: "", title: "Pickup in progress", sub: "Weigh the lot and make the four checks yourself at the door." };
      case "weighed":
        return h ? { tone: "amber", title: "Review the weighing", sub: poss(bn) + " agent weighed your lot. Accept or dispute." }
                 : { tone: "amber", title: "Waiting for " + on, sub: "They have 24 hours to accept or dispute. No answer counts as accepted." };
      case "disputed":
        return h ? { tone: "bad", title: "You disputed this weighing", sub: "Waiting for " + bn + " to re-weigh or release the lot." }
                 : { tone: "bad", title: "Household disputed the weighing", sub: "Re-weigh and check again, or release the lot." };
      case "confirmed":
        return h ? { tone: "good", title: "Accepted. Give the code at the door", sub: "The agent types your 4-digit code to finish the handover." }
                 : { tone: "good", title: "Accepted. Ask for the code", sub: on + " accepted " + v.finalWeightKg + " kg at score " + v.finalScore + "/5." };
      case "paid":
        return h ? { tone: "good", title: "Paid " + money(v.dealValue), sub: "From " + bn + ". The lot is locked." }
                 : { tone: "good", title: "Handover complete", sub: "The lot is locked." };
    }
    return { tone: "", title: STATUS_LABEL[v.status] || "", sub: "" };
  }
  function stepSub(v, i, role, owner, buyer) {
    var at = STEP_AT[v.status];
    if (i > at && v.status !== "paid") return "";
    if (i === 0) return v.locality + (v.heavy ? " \u00B7 heavy lot" : "");
    if (i === 1) return buyer ? (role === "household" ? buyer.name + " \u00B7 " : "") + (v.slot || "") : "";
    if (i === 2) return v.agent ? "Agent " + v.agent : "";
    if (i === 3) return v.finalWeightKg != null ? v.finalWeightKg + " kg \u00B7 score " + v.finalScore + "/5" : "";
    if (i === 4) return v.status === "confirmed" || v.status === "paid" ? (role === "household" ? "You accepted" : (owner ? owner.name + " accepted" : "")) : "";
    if (i === 5) return v.status === "paid" ? money(v.dealValue) : "";
    return "";
  }
  function tracker(v, role, owner, buyer) {
    var at = STEP_AT[v.status];
    return '<ol class="track" aria-label="Pickup progress">' + STEPS.map(function (s, i) {
      var cls = v.status === "paid" || i < at ? "done" : (i === at ? (v.status === "disputed" ? "bad" : "cur") : "todo");
      var sub = stepSub(v, i, role, owner, buyer);
      return '<li class="' + cls + '"><span class="dot">' + (cls === "done" ? icon("check", 12) : "") + "</span><b>" + (i === 3 && v.status === "disputed" ? "Disputed" : s) + "</b>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</li>";
    }).join("") + "</ol>";
  }
  function statusBox(h) {
    return '<div class="status ' + h.tone + '"><b>' + esc(h.title) + "</b>" + (h.sub ? esc(h.sub) : "") + "</div>";
  }
  function lotRow(a, v) {
    var owner = getAccount(S, v.ownerId), buyer = v.buyerId ? getAccount(S, v.buyerId) : null;
    var h = statusHead(a, v, owner, buyer);
    var dem = v.demandId && a.role === "buyer" ? getDemand(S, v.demandId) : null;
    var price = v.dealValue != null ? money(v.dealValue) : rangeShort(estimateRange(v.category, v.weightKg, dem ? dem.pricePerKg : null));
    return '<button class="row-item" data-act="open" data-lot="' + v.id + '">' + catIcon(v.category) +
      '<span class="grow"><b>' + esc(v.category) + " \u00B7 " + kgShort(v) + "</b><small>" + esc(h.title) + "</small></span>" +
      '<span class="right"><b>' + price + "</b>" + pill(v.status) + "</span>" + icon("chevron", 18) + "</button>";
  }

  // ---------- login and sign-up (a separate page for each role) ----------
  var ROLE_COPY = {
    household: { word: "household", title: "Household", icon: "home2", lede: "Sell your sorted waste and see what you earn.", other: "buyer", otherLabel: "Are you a buyer? Log in here" },
    buyer: { word: "buyer", title: "Buyer", icon: "truck", lede: "Find sorted lots near you and post what you want to buy.", other: "household", otherLabel: "Selling waste? Log in as a household" }
  };
  function fieldVal(key, def) {
    var n = document.querySelector('[data-draft="' + key + '"]');
    return n ? n.value : D(key, def);
  }
  function pwField(key, autocomplete) {
    return '<label class="field"><span>Password</span><div class="pwwrap"><input type="' + (ui.showPw ? "text" : "password") + '" autocomplete="' + autocomplete + '" maxlength="64" data-draft="' + key + '" value="' + esc(D(key, "")) + '">' +
      '<button type="button" class="pwtoggle" data-act="togglePw" aria-pressed="' + ui.showPw + '" aria-label="' + (ui.showPw ? "Hide password" : "Show password") + '">' + (ui.showPw ? "Hide" : "Show") + "</button></div></label>";
  }
  function errBox() { return ui.authError ? '<div class="note bad" role="alert">' + esc(ui.authError) + "</div>" : ""; }
  function roleBadge(role, what) { return '<span class="rolebadge">' + icon(ROLE_COPY[role].icon, 18) + ROLE_COPY[role].title + " " + what + "</span>"; }
  function accountRow(x) {
    var tag = x.role === "household" ? x.type : KIND_LABEL[x.kind] + (x.heavy ? ", heavy lots" : "");
    return '<button type="button" class="row-item" data-act="fillDemo" data-id="' + x.id + '"><span class="avatar">' + esc(x.name.charAt(0).toUpperCase()) + "</span>" +
      '<span class="grow"><b>' + esc(x.name) + "</b><small>" + esc(x.email) + "</small><small>" + esc(tag) + " \u00B7 " + esc(x.locality) + "</small></span></button>";
  }
  function loginView() {
    if (ui.loginStep === "role") {
      return '<div class="screen"><h1 class="h1">Welcome to LoopRoute</h1><p class="lede">Choose your login.</p>' +
        '<button class="rolecard" data-act="loginRole" data-role="household"><span class="cat-ico">' + icon("home2", 24) + '</span><span class="grow"><b>I have waste to sell</b><small>Household login. Households, apartments, shops and offices.</small></span>' + icon("chevron", 18) + "</button>" +
        '<button class="rolecard" data-act="loginRole" data-role="buyer"><span class="cat-ico">' + icon("truck", 24) + '</span><span class="grow"><b>I buy sorted waste</b><small>Buyer login. Recyclers, reuse partners, repair shops, recovery facilities.</small></span>' + icon("chevron", 18) + "</button>" +
        '<p class="small muted" style="margin-top:20px">Two separate logins. A household sees only its own lots. A buyer sees only open lots near it and its own pickups.</p></div>';
    }
    var role = ui.loginRole, c = ROLE_COPY[role], isH = role === "household";
    if (ui.loginStep === "signup") return signupView(role, c, isH);
    var accts = S.accounts.filter(function (a) { return a.role === role; });
    return '<div class="screen">' + roleBadge(role, "login") + '<h1 class="h1">Log in as a ' + c.word + '</h1><p class="lede">' + c.lede + "</p>" +
      '<form data-form="login" novalidate>' + errBox() +
      '<label class="field"><span>Email</span><input type="text" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="80" data-draft="li.email" value="' + esc(D("li.email", "")) + '"></label>' +
      pwField("li.pw", "current-password") +
      '<button type="submit" class="btn block">Log in</button></form>' +
      '<div class="divider"></div><p class="lede" style="margin-bottom:10px">New to LoopRoute?</p>' +
      '<button class="btn sec block" data-act="showSignup">Create a ' + c.word + " account</button>" +
      '<details class="card" style="margin-top:16px"><summary>Use a demo account</summary><p class="small muted">Tap one to fill in the email and password. Every demo account uses the password <b>' + DEMO_PASSWORD + "</b>. Prototype only.</p>" + accts.map(accountRow).join("") + "</details>" +
      '<button class="btn text block" data-act="switchRole" data-role="' + c.other + '">' + c.otherLabel + "</button></div>";
  }
  function signupView(role, c, isH) {
    var roleFields = isH
      ? '<label class="field"><span>Account type</span><select data-draft="su.type">' + opts(["Household", "Bulk generator"], D("su.type", "Household")) + "</select></label>" +
        '<label class="field"><span>Address (shared only with the buyer who reserves)</span><input type="text" maxlength="80" data-draft="su.address" value="' + esc(D("su.address", "")) + '"></label>'
      : '<label class="field"><span>What kind of buyer are you?</span><select data-draft="su.kind">' + opts(ROUTES.map(function (r) { return [r, KIND_LABEL[r]]; }), D("su.kind", "Recycle")) + "</select></label>" +
        '<label class="switch-row"><span>I can take lots over ' + HEAVY_KG + " kg (vehicle and platform scale)</span>" + '<input type="checkbox" role="switch" data-draft="su.heavy"' + (D("su.heavy", false) ? " checked" : "") + "></label>";
    return '<div class="screen">' + roleBadge(role, "sign-up") + '<h1 class="h1">Create a ' + c.word + " account</h1><p class=\"lede\">" + c.lede + "</p>" +
      '<form data-form="signup" novalidate>' + errBox() +
      '<label class="field"><span>' + (isH ? "Your name or building name" : "Business name") + '</span><input type="text" maxlength="40" autocomplete="name" data-draft="su.name" value="' + esc(D("su.name", "")) + '"></label>' +
      '<label class="field"><span>Email</span><input type="text" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="80" data-draft="su.email" value="' + esc(D("su.email", "")) + '"></label>' +
      pwField("su.pw", "new-password") +
      '<p class="small muted" style="margin:-6px 0 12px">At least ' + PASSWORD_MIN + " characters, with a letter and a number.</p>" +
      '<label class="field"><span>Locality</span><select data-draft="su.locality">' + localityOpts(D("su.locality", "Madhapur")) + "</select></label>" +
      roleFields + '<button type="submit" class="btn block">Create account</button></form>' +
      '<div class="divider"></div><button class="btn sec block" data-act="showLogin">I already have an account</button></div>';
  }

  // ---------- household screens ----------
  function homeView(a) {
    var r = receiptFor(S, a.id);
    var mine = S.lots.filter(function (l) { return l.ownerId === a.id; });
    var promos = mine.filter(function (l) { return l.status === "weighed"; }).map(function (l) {
      var v = viewLot(S, a.id, l), b = getAccount(S, l.buyerId);
      return '<button class="promo" data-act="open" data-lot="' + l.id + '"><span class="grow"><b>Review the weighing</b><small>' + esc(b.name) + " weighed your " + esc(l.category) + " (" + l.finalWeightKg + ' kg). Accept or dispute.</small></span><span class="go">Review</span></button>';
    }).join("") + mine.filter(function (l) { return l.status === "confirmed"; }).map(function (l) {
      return '<button class="promo" data-act="open" data-lot="' + l.id + '"><span class="grow"><b>Your handover code is ready</b><small>' + esc(l.category) + " \u00B7 give it to the agent at the door.</small></span>" + '<span class="go">Open</span></button>';
    }).join("");
    var active = mine.filter(function (l) { return ACTIVE.indexOf(l.status) !== -1 || l.status === "listed"; }).sort(function (x, y) { return y.id - x.id; }).slice(0, 3);
    return '<div class="screen"><h1 class="h1">Hi, ' + esc(a.name) + '</h1><p class="lede">' + esc(a.locality) + " \u00B7 " + esc(stars(a)) + "</p>" +
      '<div class="hero-card"><span class="coin" aria-hidden="true">\u20B9</span><span class="lbl">You have earned</span><span class="big" data-count="' + r.gross + '" data-pre="\u20B9">' + money(r.gross) + "</span>" +
      '<span class="lbl">' + r.kg + " kg kept out of the dump \u00B7 " + r.co2 + ' kg CO2e avoided (estimate)</span><div style="margin-top:14px"><button class="btn block" data-act="tab" data-tab="receipt">See your receipt</button></div></div>' + promos +
      '<h2 class="h2">What are you selling?</h2><div class="cats">' + CATEGORIES.map(function (c) {
        return '<button class="cat" data-act="sell" data-cat="' + esc(c) + '">' + catIcon(c) + "<span>" + esc(c) + "</span></button>";
      }).join("") + "</div>" +
      '<p class="small muted" style="margin-top:12px">Just pick a material and a rough weight. The buyer\'s agent weighs it and checks its condition at your door, and you confirm the reading.</p>' +
      (active.length ? '<h2 class="h2">In progress</h2><div>' + active.map(function (l) { return lotRow(a, viewLot(S, a.id, l)); }).join("") + "</div>" : "") + "</div>";
  }

  function activityView(a) {
    var mine = S.lots.filter(function (l) { return l.ownerId === a.id && l.status !== "withdrawn"; }).sort(function (x, y) { return y.id - x.id; });
    var rank = { weighed: 0, confirmed: 1, disputed: 1, ontheway: 2, reserved: 3, listed: 4 };
    var open = mine.filter(function (l) { return l.status !== "paid"; }).sort(function (x, y) { return (rank[x.status] - rank[y.status]) || (y.id - x.id); });
    var done = mine.filter(function (l) { return l.status === "paid"; });
    function list(arr) { return "<div>" + arr.map(function (l) { return lotRow(a, viewLot(S, a.id, l)); }).join("") + "</div>"; }
    if (!mine.length) return '<div class="screen"><h1 class="h1">Activity</h1><div class="card"><b>No lots yet</b><p class="lede" style="margin:6px 0 14px">Pick a material on Home to sell your first lot.</p><button class="btn block" data-act="tab" data-tab="home">Sell waste</button></div></div>';
    return '<div class="screen"><h1 class="h1">Activity</h1>' + (open.length ? '<h2 class="h2">In progress</h2>' + list(open) : "") + (done.length ? '<h2 class="h2">Completed</h2>' + list(done) : "") + "</div>";
  }

  function sellSheet(a) {
    var cat = ui.sheet.category;
    var kg = D("new.kg", "12");
    return '<div class="screen with-cta" data-cat="' + esc(cat) + '"><h1 class="h1">Sell ' + esc(cat.toLowerCase()) + '</h1><p class="lede">Your best guess is fine. The buyer\'s agent weighs it on a proper scale at pickup.</p>' +
      '<h2 class="h2" style="margin-top:20px">How much?</h2><div class="chips two">' + SIZES.map(function (s) { return chip("new.kg", s[0], s[1], Number(kg) === Number(s[0])); }).join("") + "</div>" +
      '<label class="field"><span>Weight in kg</span><input id="new-kg" type="number" inputmode="decimal" min="0.1" max="' + MAX_KG + '" step="0.1" data-draft="new.kg" value="' + esc(kg) + '"></label>' +
      '<div id="preview-new" aria-live="polite"></div>' + checkFacts() +
      '<div style="margin-top:16px">' + photoField("new.photo", "Add a photo (optional)") + "</div>" +
      '<label class="field"><span>Pickup area</span><select data-draft="new.locality">' + localityOpts(D("new.locality", a.locality)) + "</select></label>" +
      '<div class="cta"><button class="btn block" data-act="listLot">Find a buyer</button></div></div>';
  }

  function ratingForm(a, v, other) {
    var mine = v.ratings[a.id];
    if (mine) return '<div class="note">You rated ' + esc(other.name) + " " + mine.stars + " of 5" + (mine.comment ? ": " + esc(mine.comment) : ".") + "</div>";
    var cur = Number(D("r." + v.id + ".stars", "5"));
    var starBtns = [1, 2, 3, 4, 5].map(function (n) {
      return '<button type="button" class="star' + (n <= cur ? " on" : "") + '" data-act="setDraft" data-key="r.' + v.id + '.stars" data-val="' + n + '" aria-label="' + n + ' star' + (n > 1 ? "s" : "") + '" aria-pressed="' + (n === cur) + '">' + icon("star", 26) + "</button>";
    }).join("");
    return '<div class="card"><h3 class="h3">Rate ' + esc(other.name) + '</h3><div class="stars">' + starBtns + "</div>" +
      '<label class="field" style="margin-top:8px"><span>Comment (optional)</span><input type="text" maxlength="120" data-draft="r.' + v.id + '.comment" value="' + esc(D("r." + v.id + ".comment", "")) + '"></label>' +
      '<button class="btn sec block" data-act="rate" data-lot="' + v.id + '">Send rating</button></div>';
  }
  function codeCard(v, text) {
    return '<div class="codecard"><span>Your handover code</span><b class="code">' + esc(v.otp) + "</b><small>" + text + "</small></div>";
  }

  function householdPanel(a, v, buyer, demand) {
    if (v.status === "listed") {
      return '<div class="actions"><button class="btn link" data-act="withdraw" data-lot="' + v.id + '">Withdraw this lot</button></div>';
    }
    if (v.status === "reserved" || v.status === "ontheway") {
      return codeCard(v, "Keep it private. The agent types it after you accept the weighing.") +
        '<p class="small muted">Reserved by ' + esc(buyer.name) + " (" + esc(stars(buyer)) + ").</p>" +
        '<div class="actions"><button class="btn sec sm" data-act="newCode" data-lot="' + v.id + '">Make a new code</button></div>';
    }
    if (v.status === "weighed") {
      var big = Math.abs(v.weightDiffPct) > WEIGHT_TOLERANCE * 100;
      return '<div class="card"><h3 class="h3">The weighing</h3><dl class="kv">' +
        "<dt>Your estimate</dt><dd>" + v.weightKg + " kg</dd>" +
        "<dt>Scale reading</dt><dd>" + v.finalWeightKg + " kg (" + (v.weightDiffPct > 0 ? "+" : "") + v.weightDiffPct + "%)</dd>" +
        "<dt>Score from the agent's checks</dt><dd>" + pips(v.finalScore) + " " + v.finalScore + "/5</dd>" +
        "<dt>Scale photo</dt><dd>" + (v.scalePhoto ? "Attached" : "Not attached") + "</dd>" +
        "<dt>You receive</dt><dd>" + money(v.dealValue) + "</dd></dl>" +
        '<p class="small muted" style="margin-top:10px">' + v.finalWeightKg + " kg \u00D7 " + money(demand.pricePerKg) + "/kg \u00D7 quality factor for score " + v.finalScore + "</p></div>" +
        (big ? '<div class="note bad">The scale reading differs from your estimate by more than ' + (WEIGHT_TOLERANCE * 100) + "%. Check it before you accept.</div>" : "") +
        '<div class="note">The platform fee is paid by the buyer on top. Nothing is taken from your amount. No answer within 24 hours counts as accepted.</div>' +
        '<div class="actions"><button class="btn block" data-act="accept" data-lot="' + v.id + '">Accept ' + money(v.dealValue) + "</button></div>" +
        '<label class="field"><span>Something looks wrong? Tell us what.</span><input type="text" maxlength="200" data-draft="dispute.' + v.id + '" value="' + esc(D("dispute." + v.id, "")) + '"></label>' +
        '<button class="btn danger block" data-act="dispute" data-lot="' + v.id + '">Dispute the weighing</button>';
    }
    if (v.status === "disputed") {
      return '<div class="note bad">You disputed: ' + esc(v.disputeReason) + "</div>";
    }
    if (v.status === "confirmed") {
      return codeCard(v, "Give this code to the agent at the door.") +
        (v.otpLocked ? '<div class="note bad">Handover is locked after 3 wrong codes. Make a new code.</div>' : (v.otpAttempts ? '<div class="note amber">' + v.otpAttempts + " wrong code" + (v.otpAttempts > 1 ? "s" : "") + " entered so far.</div>" : "")) +
        '<div class="actions"><button class="btn sec sm" data-act="newCode" data-lot="' + v.id + '">Make a new code</button></div>';
    }
    if (v.status === "paid") return ratingForm(a, v, buyer);
    return "";
  }

  function detailCard(v, buyerRate) {
    var open = routesOpenTo(v.category);
    return '<div class="card"><h3 class="h3">Material passport</h3><dl class="kv">' +
      (v.finalScore != null ? "<dt>Verified at pickup</dt><dd>" + pips(v.finalScore) + " " + v.finalScore + "/5</dd>"
        : "<dt>Quality</dt><dd>Checked at pickup</dd>") +
      (v.dealValue != null ? "<dt>Deal value</dt><dd>" + money(v.dealValue) + "</dd>"
        : "<dt>Price range</dt><dd>" + rangeLong(estimateRange(v.category, v.weightKg, buyerRate)) + "</dd>") +
      (v.route ? "<dt>Best use</dt><dd>" + v.route + "</dd>" : "<dt>Open to</dt><dd>" + open.join(", ") + "</dd>") + "</dl>" +
      routeList(v.route, open) + thumbsFor(v, "Your photo") + "</div>";
  }

  function householdLot(a, v) {
    var buyer = v.buyerId ? getAccount(S, v.buyerId) : null, demand = v.demandId ? getDemand(S, v.demandId) : null;
    var h = statusHead(a, v, a, buyer);
    return '<div class="screen" data-cat="' + esc(v.category) + '"><h1 class="h1">' + esc(v.category) + " \u00B7 " + kgShort(v) + '</h1><p class="lede">' + esc(v.locality) + (v.heavy ? ' \u00B7 <span class="pill heavy">Heavy lot</span>' : "") + "</p>" +
      statusBox(h) + householdPanel(a, v, buyer, demand) + tracker(v, "household", a, buyer) + detailCard(v, null) + logHtml(v) + "</div>";
  }

  // ---------- buyer screens ----------
  function jobsView(a) {
    var r = openLotsForBuyer(S, a.id);
    var mine = S.demands.filter(function (d) { return d.buyerId === a.id && demandOpen(d); });
    var head = '<div class="screen"><h1 class="h1">Jobs near you</h1><p class="lede">Matched to your requests. The exact address is shared after you reserve.</p>';
    if (!mine.length) return head + '<div class="card"><b>No open request yet</b><p class="lede" style="margin:6px 0 14px">Post a request and matching lots will show up here.</p><button class="btn block" data-act="tab" data-tab="requests">Post a request</button></div></div>';
    var banner = r.hidden ? '<div class="note amber">' + r.hidden + " new lot" + (r.hidden > 1 ? "s are" : " is") + " in the 30 minute Plus first-look window. Free buyers see " + (r.hidden > 1 ? "them" : "it") + ' after that. <button class="btn sec sm" data-act="setPlan" data-plan="Plus" style="margin-top:8px">Try the Plus plan</button></div>' : "";
    var cards = r.items.map(function (it) {
      var v = viewLot(S, a.id, it.lot), owner = getAccount(S, v.ownerId), slot = D("slot." + v.id, SLOTS[0]);
      return '<article class="card line"><div class="row-item" style="padding:0;border:0">' + catIcon(v.category) +
        '<span class="grow"><b>' + esc(v.category) + " \u00B7 " + v.weightKg + " kg</b><small>" + esc(v.locality) + " \u00B7 " + it.km.toFixed(1) + " km away</small></span>" +
        '<span class="right"><b>' + rangeShort(estimateRange(v.category, v.weightKg, it.demand.pricePerKg)) + '</b><small class="muted">at your price</small></span></div>' +
        '<div style="margin:12px 0 4px"><span class="match">' + it.score + "% match</span> " + '<span class="pill r-' + esc(it.demand.route) + '">' + esc(it.demand.route) + "</span> " + (v.heavy ? '<span class="pill heavy">Heavy lot</span> ' : "") + '<span class="pill">' + esc(stars(owner)) + "</span></div>" +
        '<dl class="kv" style="margin-top:12px">' +
        "<dt>Condition</dt><dd>Checked at pickup</dd>" +
        "<dt>Your request</dt><dd>#" + it.demand.id + " \u00B7 " + money(it.demand.pricePerKg) + "/kg</dd>" +
        "<dt>Address</dt><dd>Hidden until you reserve</dd></dl>" +
        (v.photo ? '<div class="thumbs"><figure><img src="' + v.photo + '" alt="Seller photo of the lot"><figcaption>Seller photo</figcaption></figure></div>' : "") +
        '<label class="field" style="margin-bottom:10px"><span>Pickup slot</span><select data-draft="slot.' + v.id + '">' + opts(SLOTS, slot) + "</select></label>" +
        '<button class="btn block" data-act="reserve" data-lot="' + v.id + '" data-demand="' + it.demand.id + '">Reserve this lot</button></article>';
    }).join("");
    return head + banner + (cards || '<div class="card">No open lot fits your requests right now.</div>') + "</div>";
  }

  function pickupsView(a) {
    var rank = { confirmed: 0, disputed: 0, weighed: 1, ontheway: 2, reserved: 3, paid: 5 };
    var mine = S.lots.filter(function (l) { return l.buyerId === a.id && (ACTIVE.indexOf(l.status) !== -1 || l.status === "paid"); })
      .sort(function (x, y) { return (rank[x.status] - rank[y.status]) || (y.id - x.id); });
    var open = mine.filter(function (l) { return l.status !== "paid"; }), done = mine.filter(function (l) { return l.status === "paid"; });
    function list(arr) { return "<div>" + arr.map(function (l) { return lotRow(a, viewLot(S, a.id, l)); }).join("") + "</div>"; }
    if (!mine.length) return '<div class="screen"><h1 class="h1">Pickups</h1><div class="card"><b>No pickups yet</b><p class="lede" style="margin:6px 0 14px">Reserve a lot in Jobs to start.</p><button class="btn block" data-act="tab" data-tab="jobs">See jobs</button></div></div>';
    return '<div class="screen"><h1 class="h1">Pickups</h1>' + (open.length ? '<h2 class="h2">In progress</h2>' + list(open) : "") + (done.length ? '<h2 class="h2">Completed</h2>' + list(done) : "") + "</div>";
  }

  function weighForm(a, v) {
    var id = v.id;
    return '<div class="card line"><h3 class="h3">Weigh and check at the door</h3>' +
      '<label class="field"><span>Scale reading (kg)</span><input type="number" inputmode="decimal" min="0.1" max="' + MAX_KG + '" step="0.1" data-draft="w.' + id + '.kg" value="' + esc(D("w." + id + ".kg", String(v.weightKg))) + '"></label>' +
      '<p class="small muted">Check the lot yourself. Switch on only what you can see is true. Nothing is pre-filled, and the score sets the price.</p><div>' + switchRows("w." + id + ".c.", null) + "</div>" +
      '<div style="margin-top:14px">' + photoField("w." + id + ".photo", "Photo of the scale reading") + "</div>" +
      '<div class="preview-weigh" data-lot="' + id + '" aria-live="polite"></div>' +
      '<div class="actions"><button class="btn block" data-act="weigh" data-lot="' + id + '">Record weight and score</button></div></div>';
  }

  function buyerPanel(a, v, owner) {
    var release = '<div class="actions"><button class="btn link" data-act="release" data-lot="' + v.id + '">Release this lot</button></div>';
    if (v.status === "reserved") {
      return '<div class="card line"><h3 class="h3">Start the pickup</h3><label class="field"><span>Agent name</span><input type="text" maxlength="40" data-draft="agent.' + v.id + '" value="' + esc(D("agent." + v.id, "")) + '"></label>' +
        '<button class="btn block" data-act="startPickup" data-lot="' + v.id + '">Start pickup</button></div>' + release;
    }
    if (v.status === "ontheway" || v.status === "disputed") {
      return (v.status === "disputed" ? '<div class="note bad">Household disputed: ' + esc(v.disputeReason) + "</div>" : "") + weighForm(a, v) + release;
    }
    if (v.status === "weighed") {
      return '<div class="note amber">' + v.finalWeightKg + " kg, score " + v.finalScore + "/5, deal value " + money(v.dealValue) + "</div>" + release;
    }
    if (v.status === "confirmed") {
      return (v.otpLocked ? '<div class="note bad">Locked after 3 wrong codes. The household can make a new code.</div>'
        : '<div class="card line"><h3 class="h3">Finish the handover</h3><label class="field"><span>4-digit code from the household</span><input class="otp-input" type="text" inputmode="numeric" maxlength="4" autocomplete="off" data-draft="otp.' + v.id + '" value="' + esc(D("otp." + v.id, "")) + '"></label>' +
          (v.otpAttempts ? '<div class="note amber">' + (OTP_MAX_ATTEMPTS - v.otpAttempts) + " tries left.</div>" : "") +
          '<button class="btn block" data-act="handover" data-lot="' + v.id + '">Complete handover</button></div>') + release;
    }
    if (v.status === "paid") {
      return '<div class="note good">The household receives <b>' + money(v.dealValue) + "</b>. You pay <b>" + money(v.dealValue + v.fee) + "</b> (platform fee " + money(v.fee) + ", " + PLAN_FEE_PCT[a.plan] + "% on the " + a.plan + " plan).</div>" + ratingForm(a, v, owner);
    }
    return "";
  }

  function buyerLot(a, v) {
    var owner = getAccount(S, v.ownerId), h = statusHead(a, v, owner, a);
    return '<div class="screen" data-cat="' + esc(v.category) + '"><h1 class="h1">' + esc(v.category) + " \u00B7 " + kgShort(v) + '</h1><p class="lede">Seller ' + esc(owner.name) + " \u00B7 " + esc(stars(owner)) + (v.heavy ? ' \u00B7 <span class="pill heavy">Heavy lot</span>' : "") + "</p>" +
      statusBox(h) +
      '<div class="card"><div class="row-item" style="padding:0;border:0">' + '<span class="cat-ico" style="background:#fff">' + icon("pin", 22) + '</span><span class="grow"><b>' + esc(v.address || "Hidden") + "</b><small>" + esc(v.locality) + " \u00B7 slot " + esc(v.slot || "") + "</small></span></div></div>" +
      buyerPanel(a, v, owner) + tracker(v, "buyer", owner, a) + detailCard(v, (getDemand(S, v.demandId) || {}).pricePerKg) + logHtml(v) + "</div>";
  }

  function requestSheet(a) {
    var cats = categoriesForKind(a.kind);
    var catField = a.kind === "Recover" ? '<div class="note">Recovery facilities take any material, so requests are for "any material".</div>'
      : '<label class="field"><span>Material</span><select data-draft="dm.category">' + opts(cats, D("dm.category", cats[0])) + "</select></label>";
    return '<div class="screen with-cta"><h1 class="h1">New request</h1><p class="lede">Tell sellers what you want and what you pay. Matching lots appear in Jobs.</p>' + catField +
      '<label class="field"><span>Quantity needed (kg)</span><input type="number" inputmode="decimal" min="1" data-draft="dm.qty" value="' + esc(D("dm.qty", "100")) + '"></label>' +
      '<label class="field"><span>Price per kg for a score-4 lot (\u20B9)</span><input type="number" inputmode="decimal" min="0.5" step="0.5" data-draft="dm.price" value="' + esc(D("dm.price", "17")) + '"></label>' +
      '<label class="field"><span>Locality</span><select data-draft="dm.locality">' + localityOpts(D("dm.locality", a.locality)) + "</select></label>" +
      '<p class="note">Your agent checks each lot at the door and sets its score. The score moves the price: score 1 pays 0.5\u00D7, 2 pays 0.7\u00D7, 3 pays 0.85\u00D7, 4 pays 1\u00D7, 5 pays 1.15\u00D7.</p>' +
      '<div class="cta"><button class="btn block" data-act="postDemand">Post request</button></div></div>';
  }

  function requestsView(a) {
    var mine = S.demands.filter(function (d) { return d.buyerId === a.id; }).sort(function (x, y) { return y.id - x.id; });
    var list = mine.map(function (d) {
      var pct = Math.min(100, Math.round((d.filledKg + d.reservedKg) / d.quantityKg * 100));
      return '<article class="card line"><div class="row-item" style="padding:0;border:0"><span class="grow"><b>#' + d.id + " \u00B7 " + esc(d.category === "*" ? "Any material" : d.category) + "</b><small>" + money(d.pricePerKg) + "/kg \u00B7 " + esc(d.locality) + "</small></span>" +
        '<span class="pill ' + (demandOpen(d) ? "st-ontheway" : "st-paid") + '">' + (demandOpen(d) ? "Open" : (d.isOpen ? "Filled" : "Closed")) + "</span></div>" +
        '<div class="bar two" style="margin-top:12px"><div><i style="width:' + pct + '%"></i></div><b>' + pct + "%</b></div>" +
        '<div class="small muted">Received ' + round(d.filledKg) + " kg \u00B7 on the way " + round(d.reservedKg) + " kg \u00B7 still needed " + round(demandRemaining(d)) + " kg of " + d.quantityKg + " kg</div>" +
        (d.isOpen ? '<div class="actions"><button class="btn danger sm" data-act="closeDemand" data-id="' + d.id + '">Close request</button></div>' : "") + "</article>";
    }).join("");
    return '<div class="screen"><h1 class="h1">Requests</h1><p class="lede">What you want to buy, and at what price.</p>' +
      '<button class="btn block" data-act="newRequest">New request</button>' + (list ? '<h2 class="h2">Your requests</h2>' + list : '<div class="card" style="margin-top:16px">No requests yet.</div>') + "</div>";
  }

  // ---------- receipt ----------
  function receiptText(a, r) {
    var lines = ["LoopRoute Circular Value Receipt (sample)", a.name + ", " + a.locality, ""];
    if (a.role === "household") {
      lines.push("Diverted: " + r.kg + " kg in " + r.matches + " verified pickup(s)", "You earned: " + money(r.gross), "Platform fee (paid by buyers on top): " + money(r.fees));
    } else {
      lines.push("Collected: " + r.kg + " kg in " + r.matches + " pickup(s)", "Paid to households: " + money(r.gross), "Platform fees paid: " + money(r.fees));
    }
    lines.push("Estimated CO2e avoided: " + r.co2 + " kg", "Average verified score: " + r.avgScore + " of 5",
      "By route: Reuse " + r.byRoute.Reuse + " kg, Repair " + r.byRoute.Repair + " kg, Recycle " + r.byRoute.Recycle + " kg, Recover " + r.byRoute.Recover + " kg",
      "", "Rates, fees and CO2 factors are placeholders for the demo.");
    return lines.join("\n");
  }
  function receiptView(a) {
    var r = receiptFor(S, a.id), isH = a.role === "household";
    var max = Math.max(1, r.byRoute.Reuse, r.byRoute.Repair, r.byRoute.Recycle, r.byRoute.Recover);
    var bars = ROUTES.map(function (k) {
      return '<div class="bar r-' + k + '"><span>' + k + '</span><div><i style="width:' + Math.round(r.byRoute[k] / max * 100) + '%"></i></div><b>' + r.byRoute[k] + " kg</b></div>";
    }).join("");
    var stats = '<div class="stats"><div class="stat t1"><b>' + r.kg + "</b><span>kg " + (isH ? "diverted from the dump" : "collected") + "</span></div>" +
      '<div class="stat t2"><b>' + money(r.gross) + "</b><span>" + (isH ? "you earned" : "paid to households") + "</span></div>" +
      '<div class="stat t3"><b>' + money(r.fees) + "</b><span>platform fee " + (isH ? "(paid by buyers, not you)" : "(you paid)") + "</span></div>" +
      '<div class="stat t4"><b>' + r.co2 + "</b><span>kg CO2e avoided (estimate)</span></div>" +
      '<div class="stat t5"><b>' + r.matches + "</b><span>verified pickups</span></div>" +
      '<div class="stat t6"><b>' + r.avgScore + "</b><span>average verified score</span></div></div>";
    var rows = r.lots.map(function (l) {
      return '<div class="ledger"><span>#' + l.id + " " + esc(l.category) + " \u00B7 " + l.kg + " kg \u00B7 score " + l.score + "/5 \u00B7 " + l.route + '<br><span class="small muted">Fee ' + money(l.fee) + " \u00B7 " + l.co2 + " kg CO2e</span></span><b>" + money(l.gross) + "</b></div>";
    }).join("");
    var compliance = "";
    if (isH && a.type === "Bulk generator") {
      compliance = a.plan === "Plus"
        ? '<div class="card"><h3 class="h3">Monthly waste summary (Plus)</h3><textarea readonly aria-label="Monthly waste summary">' + esc(complianceSummary(S, a.id)) + "</textarea></div>"
        : '<div class="note amber">Bulk generators on the Plus plan also get a monthly waste summary. See Plans in Account.</div>';
    }
    return '<div class="screen"><h1 class="h1">Circular Value Receipt</h1><p class="lede">' + esc(a.name) + " \u00B7 sample receipt</p>" + stats +
      '<h2 class="h2">By route</h2>' + bars +
      '<h2 class="h2">Pickups</h2>' + (r.lots.length ? "<div>" + rows + "</div>" : '<p class="muted">No completed pickups yet.</p>') +
      '<h2 class="h2">Where the money goes</h2><div class="card"><div class="ledger"><span>Household receives (deal value)</span><b>' + money(r.gross) + "</b></div>" +
      '<div class="ledger"><span>LoopRoute platform fee (paid by buyer on top)</span><b>' + money(r.fees) + "</b></div>" +
      '<div class="ledger"><span><b>Buyers pay in total</b></span><b>' + money(r.gross + r.fees) + "</b></div></div>" +
      '<details class="card"><summary>Formulas (nothing hidden)</summary><div class="stack small">' +
      "<p><b>Deal value</b> = final kg on the scale \u00D7 buyer's price per kg (for a score-4 lot) \u00D7 quality factor (score 1 = 0.5, 2 = 0.7, 3 = 0.85, 4 = 1.0, 5 = 1.15). The score comes only from the buyer's agent's checks at the door.</p>" +
      "<p><b>Platform fee</b> = fee % \u00D7 deal value, paid by the buyer on top. Free plan " + PLAN_FEE_PCT.Free + "%, Plus plan " + PLAN_FEE_PCT.Plus + "% (placeholders).</p>" +
      "<p><b>CO2e avoided</b> = final kg \u00D7 factor for the material (kg CO2e per kg): " + Object.keys(CO2_PER_KG).map(function (k) { return k + " " + CO2_PER_KG[k]; }).join(", ") + ". Placeholders, not certified factors.</p>" +
      "<p><b>Match score</b> = 40% quantity fit + 30% distance + 30% price.</p></div></details>" +
      '<details class="card"><summary>Text version to copy</summary><textarea readonly aria-label="Receipt as text">' + esc(receiptText(a, r)) + "</textarea></details>" +
      compliance + "</div>";
  }

  // ---------- account, plans, security ----------
  function accountView(a) {
    var sub = a.role === "household" ? a.type : KIND_LABEL[a.kind] + (a.heavy ? ", heavy lots" : "");
    return '<div class="screen"><h1 class="h1">Account</h1>' +
      '<div class="row-item" style="border:0;padding:12px 0"><span class="avatar big">' + esc(a.name.charAt(0).toUpperCase()) + '</span><span class="grow"><b style="font-size:20px">' + esc(a.name) + "</b><small>" + esc(a.email) + "</small><small>" + esc(sub) + " \u00B7 " + esc(a.locality) + "</small><small>" + esc(stars(a)) + '</small></span><span class="pill ' + (a.plan === "Plus" ? "plus" : "") + '">' + a.plan + " plan</span></div>" +
      '<div style="margin-top:8px">' +
      '<button class="row-item" data-act="page" data-page="plans"><span class="cat-ico">' + icon("card", 22) + '</span><span class="grow"><b>Plans</b><small>Fees and what each plan gives</small></span>' + icon("chevron", 18) + "</button>" +
      '<button class="row-item" data-act="page" data-page="security"><span class="cat-ico">' + icon("shield", 22) + '</span><span class="grow"><b>Security</b><small>What protects your lots and your address</small></span>' + icon("chevron", 18) + "</button>" +
      '<button class="row-item" data-act="logout"><span class="cat-ico">' + icon("logout", 22) + '</span><span class="grow"><b>Log out</b></span></button></div>' +
      '<p class="small muted" style="margin-top:20px">Prototype with sample data. All people and businesses are fictional. Rupee rates, platform fees and CO2 factors are placeholders for the demo. Replace them with sourced local numbers from a pilot before any real use.</p></div>';
  }

  function plansView(a) {
    var rows, intro;
    if (a.role === "household" && a.type === "Household") {
      intro = "Households never pay. You earn on every verified pickup, and the platform fee is paid by the buyer.";
      rows = [["Free, always", ["Unlimited lots", "Quality score and Material Passport", "Receipt with visible formulas", "Ratings"]]];
    } else if (a.role === "household") {
      intro = "Bulk generators (apartments, shops, offices) can add a Plus plan for proof of what they send for recycling.";
      rows = [["Free", ["Unlimited lots", "Receipt with visible formulas", "Ratings"]], ["Plus", ["Everything in Free", "Monthly waste summary", "Scheduled repeat pickups (future)"]]];
    } else {
      intro = "Buyers pay a small fee per matched lot. Plus lowers the fee and gives a 30 minute first look at new lots.";
      rows = [["Free", ["Platform fee " + PLAN_FEE_PCT.Free + "% of the deal value", "See new lots after the first-look window"]], ["Plus", ["Platform fee " + PLAN_FEE_PCT.Plus + "% of the deal value", "30 minute first look at new lots", "Monthly purchase summary (future)"]]];
    }
    var cards = rows.map(function (r) {
      var current = r[0].indexOf(a.plan) === 0;
      return '<div class="card line"><div class="row-item" style="padding:0;border:0"><span class="grow"><b style="font-size:18px">' + r[0] + "</b></span>" + (current ? '<span class="pill ok">Your plan</span>' : "") + "</div><ul style=\"margin:10px 0\">" +
        r[1].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
        (rows.length > 1 && !current ? '<button class="btn sec block" data-act="setPlan" data-plan="' + r[0] + '">Switch to ' + r[0] + " (demo)</button>" : "") +
        (rows.length > 1 ? '<p class="small muted" style="margin-top:8px">Price: to be set after a pilot.</p>' : "") + "</div>";
    }).join("");
    return '<div class="screen"><h1 class="h1">Plans</h1><p class="lede">' + intro + "</p>" + cards +
      '<div class="card"><h3 class="h3">How LoopRoute earns</h3><ol style="line-height:1.5"><li>A small fee on each matched lot, paid by the buyer on top. Households keep their full deal value.</li><li>Subscriptions from buyers and bulk generators who want a lower fee, first look or reporting.</li><li>Later: companies paying for verified receipts as proof of recycling.</li></ol>' +
      '<div class="note amber">All fee percentages and prices are placeholders to be tested in a pilot. No revenue is claimed.</div></div></div>';
  }

  function securityDemo(kind) {
    var T = seedState(), out = [], lot;
    function line(good, text) { out.push({ good: good, text: text }); }
    if (kind === "address") {
      lot = T.lots.filter(function (l) { return l.status === "weighed"; })[0];
      var other = viewLot(T, "B1", lot), owner = viewLot(T, lot.buyerId, lot);
      line(true, "Another buyer (Deccan Plastic Recyclers) opens the lot: address = " + (other.address || "hidden") + ", handover code = " + (other.otp || "hidden") + ". Only the locality (" + other.locality + ") is visible.");
      line(true, "The buyer who reserved it sees the address: " + owner.address + ", but still not the handover code (" + (owner.otp || "hidden") + ").");
      ui.securityTitle = "Who can see an address";
    } else if (kind === "confirm") {
      lot = T.lots.filter(function (l) { return l.status === "weighed"; })[0];
      var r = confirmWeighing(T, lot.buyerId, lot.id);
      line(!r.ok, (r.ok ? "Allowed" : "Denied") + ": the buyer tries to accept the weighing for the household. " + (r.error || ""));
      var r2 = confirmWeighing(T, "H1", lot.id);
      line(!r2.ok, (r2.ok ? "Allowed" : "Denied") + ": a different household tries to accept it. " + (r2.error || ""));
      ui.securityTitle = "Who can accept a weighing";
    } else if (kind === "otp") {
      lot = T.lots.filter(function (l) { return l.status === "weighed"; })[0];
      confirmWeighing(T, lot.ownerId, lot.id);
      var wrong = lot.otp === "0000" ? "1111" : "0000";
      for (var i = 0; i < 4; i++) {
        var h = handover(T, lot.buyerId, lot.id, wrong);
        line(!h.ok, "Try " + (i + 1) + " with a wrong code: " + (h.error || "accepted"));
      }
      var h2 = handover(T, lot.buyerId, lot.id, lot.otp);
      line(!h2.ok, "Then the right code while locked: " + (h2.ok ? "accepted" : h2.error));
      regenerateOtp(T, lot.ownerId, lot.id);
      var h3 = handover(T, lot.buyerId, lot.id, lot.otp);
      line(h3.ok, "After the household makes a new code, the right code works: " + (h3.ok ? "handover complete, lot locked." : h3.error));
      ui.securityTitle = "Handover code (OTP) attempts";
    } else if (kind === "password") {
      var pr;
      for (var j = 0; j < LOGIN_MAX_FAILS; j++) {
        pr = logIn(T, "household", "sneha@example.com", "guess-" + j + "x");
        line(!pr.ok, "Wrong password, try " + (j + 1) + ": " + pr.error);
      }
      var p2 = logIn(T, "household", "sneha@example.com", DEMO_PASSWORD);
      line(!p2.ok, "Then the correct password while locked: " + (p2.ok ? "accepted" : p2.error));
      fastForward(T, LOGIN_LOCK_MIN + 1);
      var p3 = logIn(T, "household", "sneha@example.com", DEMO_PASSWORD);
      line(p3.ok, "After " + LOGIN_LOCK_MIN + " minutes the correct password works: " + (p3.ok ? "logged in." : p3.error));
      var p4 = logIn(T, "buyer", "sneha@example.com", DEMO_PASSWORD);
      line(!p4.ok, "A household email on the buyer login: " + p4.error);
      ui.securityTitle = "Password guessing";
    } else if (kind === "score") {
      var all = { clean: true, separated: true, dry: true, noFood: true };
      var sneak = listLot(T, "H1", { category: "Plastic", weightKg: 12, locality: "Gachibowli", priority: false, checks: all, condition: "reusable", qualityScore: 5, estimatedValue: 99999 });
      line(sneak.ok && sneak.lot.finalScore == null && sneak.lot.checks === undefined && sneak.lot.qualityScore === undefined,
        "A household lists 12 kg of plastic and sends every box ticked, a score of 5 and a price of 99999. The lot is saved with no score and no price: " + (sneak.ok ? "score = " + (sneak.lot.finalScore == null ? "not set" : sneak.lot.finalScore) + ", price = none" : sneak.error));
      reserveLot(T, "B1", sneak.lot.id, 1, SLOTS[0]); startPickup(T, "B1", sneak.lot.id, "Agent");
      var own = recordWeighing(T, "H1", sneak.lot.id, { finalKg: 12, checks: all });
      line(!own.ok, (own.ok ? "Allowed" : "Denied") + ": the household tries to score its own lot at the door. " + (own.error || ""));
      var agent = recordWeighing(T, "B1", sneak.lot.id, { finalKg: 12, checks: { clean: true } });
      line(agent.ok && sneak.lot.finalScore === 2, "Only the buyer's agent can score it. With one check passed the score is " + sneak.lot.finalScore + " of 5 and the deal value is " + money(sneak.lot.dealValue) + ".");
      ui.securityTitle = "Claiming a better score";
    } else if (kind === "role") {
      lot = T.lots.filter(function (l) { return l.status === "listed"; })[0];
      var a1 = reserveLot(T, "H1", lot.id, 1, SLOTS[0]);
      line(!a1.ok, (a1.ok ? "Allowed" : "Denied") + ": a household tries to reserve a lot. " + (a1.error || ""));
      var a2 = listLot(T, "B1", { category: "Paper", weightKg: 5, locality: "Madhapur" });
      line(!a2.ok, (a2.ok ? "Allowed" : "Denied") + ": a buyer tries to list waste. " + (a2.error || ""));
      var big = T.lots.filter(function (l) { return l.heavy && l.status === "listed"; })[0];
      var a3 = reserveLot(T, "B1", big.id, 1, SLOTS[0]);
      line(!a3.ok, (a3.ok ? "Allowed" : "Denied") + ": a buyer without heavy-lot capacity tries to reserve a " + big.weightKg + " kg lot. " + (a3.error || ""));
      ui.securityTitle = "Role and capacity checks";
    }
    ui.security = out;
  }
  function securityView() {
    var results = ui.security.length ? '<div class="card line"><h3 class="h3">' + esc(ui.securityTitle) + '</h3><div class="stack">' + ui.security.map(function (x) {
      return '<div><span class="pill ' + (x.good ? "ok" : "st-disputed") + '">' + (x.good ? "Protected" : "Problem") + "</span> " + esc(x.text) + "</div>";
    }).join("") + "</div></div>" : "";
    var items = [
      "Separate login pages for households and buyers. Every action checks the role and who owns the lot.",
      "Passwords are stored as salted hashes, never as text. Five wrong tries lock an email for " + LOGIN_LOCK_MIN + " minutes. A wrong password, an unknown email and the wrong role all show the same message. (Prototype hashing. The real app uses Serverpod sign-in.)",
      "Buyers see only the locality. The exact address goes only to the buyer who reserved it.",
      "Handover needs a 4-digit code that only the household sees. Three wrong tries lock it.",
      "Households never declare quality. The buyer's agent weighs the lot and makes the four checks at the door, so a household cannot raise its own price. The household can still accept or dispute the result. No answer in 24 hours counts as accepted.",
      "After payment the lot is locked. Every step is written to an activity log with who and when.",
      "Heavy lots go only to buyers with a platform scale and a vehicle.",
      "No bank or card details are stored. Real payments would go through a UPI provider."
    ];
    return '<div class="screen"><h1 class="h1">Security</h1><p class="lede">What the prototype enforces. The checks below run the real rules on a throwaway copy of the demo data, so nothing in your session changes.</p>' +
      '<div class="card">' + items.map(function (t) { return '<div class="ledger" style="justify-content:flex-start;align-items:flex-start"><span style="color:var(--green)">' + icon("shield", 20) + "</span><span>" + t + "</span></div>"; }).join("") + "</div>" +
      '<h2 class="h2">Try to break it</h2><div class="actions" style="margin-top:0">' +
      '<button class="btn sec block" data-act="secDemo" data-kind="password">Guess a password</button>' +
      '<button class="btn sec block" data-act="secDemo" data-kind="address">Read someone else\'s address</button>' +
      '<button class="btn sec block" data-act="secDemo" data-kind="confirm">Accept for the household</button>' +
      '<button class="btn sec block" data-act="secDemo" data-kind="otp">Guess the handover code</button>' +
      '<button class="btn sec block" data-act="secDemo" data-kind="score">Claim a better score</button>' +
      '<button class="btn sec block" data-act="secDemo" data-kind="role">Act in the wrong role</button></div>' + results + "</div>";
  }

  // ---------- routing ----------
  function tabsFor(a) {
    var n = needAttention(a);
    if (a.role === "household") return [["home", "Home", "home", 0], ["activity", "Activity", "list", n], ["receipt", "Receipt", "receipt", 0], ["account", "Account", "user", 0]];
    return [["jobs", "Jobs", "briefcase", 0], ["pickups", "Pickups", "truck", n], ["requests", "Requests", "clipboard", 0], ["receipt", "Receipt", "receipt", 0], ["account", "Account", "user", 0]];
  }
  function tabView(a) {
    var tabs = tabsFor(a);
    if (!tabs.some(function (t) { return t[0] === ui.tab; })) ui.tab = tabs[0][0];
    if (ui.tab === "receipt") return receiptView(a);
    if (ui.tab === "account") return accountView(a);
    if (a.role === "household") return ui.tab === "activity" ? activityView(a) : homeView(a);
    if (ui.tab === "pickups") return pickupsView(a);
    if (ui.tab === "requests") return requestsView(a);
    return jobsView(a);
  }
  function lotView(a) {
    var lot = getLot(S, ui.lotId);
    var allowed = lot && (a.role === "household" ? lot.ownerId === a.id : lot.buyerId === a.id);
    if (!allowed) { ui.lotId = null; return null; }
    var v = viewLot(S, a.id, lot);
    return a.role === "household" ? householdLot(a, v) : buyerLot(a, v);
  }
  function sheetView(a) {
    if (ui.sheet.type === "sell" && a.role === "household") return sellSheet(a);
    if (ui.sheet.type === "request" && a.role === "buyer") return requestSheet(a);
    ui.sheet = null;
    return null;
  }

  function topHtml(a) {
    var back = a ? (ui.sheet || ui.lotId || ui.page) : ui.loginStep !== "role";
    var left = back
      ? '<button class="iconbtn" data-act="' + (a ? "back" : "loginBack") + '" aria-label="Back">' + icon("back") + "</button>"
      : '<span class="brand">' + icon("logo", 24) + "LoopRoute</span>";
    var pill = SYNC.base ? '<span class="sync-pill ' + (SYNC.live ? "on" : "off") + '" title="' + esc(SYNC.live ? "Saved in the Serverpod database and shared with every device" : (SYNC.note || "Not connected: data stays on this device")) + '">' + (SYNC.live ? "Live" : "Offline") + "</span>" : "";
    return left + '<span class="appbar-right">' + pill + '<button class="demo-chip" data-act="demo">Demo</button></span>';
  }
  function demoHtml() {
    var hh = S.accounts.filter(function (x) { return x.role === "household"; }), by = S.accounts.filter(function (x) { return x.role === "buyer"; });
    function sw(x) { return '<button class="chipbtn" data-act="switchTo" data-id="' + x.id + '" aria-pressed="' + (x.id === ui.userId) + '">' + esc(x.name) + "</button>"; }
    return '<div style="display:flex;justify-content:space-between;align-items:center"><h2>Demo controls</h2><button class="btn sec sm demo-close" data-act="demo">Close</button></div>' +
      '<p class="muted" style="margin-top:4px">Not part of the app. Use these while presenting.</p>' +
      "<h3>Clock (demo clock: +" + S.clock + ' min)</h3><div class="row2"><button class="btn sec sm" data-act="ff" data-min="30">+30 min</button><button class="btn sec sm" data-act="ff" data-min="1440">+24 h</button></div>' +
      "<h3>Switch account (skips the login, for presenting only)</h3><div class=\"small muted\" style=\"margin-bottom:6px\">Households</div><div class=\"chips\">" + hh.map(sw).join("") + '</div><div class="small muted" style="margin:10px 0 6px">Buyers</div><div class="chips">' + by.map(sw).join("") + "</div>" +
      '<h3>Data</h3><p class="small muted" style="margin:0 0 8px">' + (SYNC.live ? "Shared: saved in the Serverpod database (save " + SYNC.version + "). Reset wipes it for everyone." : (SYNC.base ? esc(SYNC.note || "Offline: this device only.") : "This device only.")) + '</p><button class="btn sec sm" data-act="reset">Reset demo data</button>' +
      "<h3>Two-minute demo</h3><ol class=\"small\"><li>Log in as a household: tap Use a demo account, pick Sneha, Log in. Tap Plastic, Find a buyer. No conditions to pick.</li><li>Deccan Plastic Recyclers: press +30 min, Jobs, Reserve.</li><li>Pickups: Start pickup, enter the scale reading, switch on what the agent sees, Record.</li><li>Sneha: Accept. Note the code.</li><li>Deccan: type the code, Complete handover. Rate each other.</li><li>Open Receipt on both sides.</li></ol>" +
      '<p class="small muted" style="margin-top:14px">Prototype with sample data. All people and businesses are fictional. Rupee rates, platform fees and CO2 factors are placeholders. ' + (SYNC.live ? "Data is saved in the Serverpod database and shared by everyone who opens this page." : "Data lives in this page only and resets on refresh.") + "</p>";
  }

  // ---------- colour and life: banner, entrance, count-up, confetti ----------
  var lastKey = "";
  function reducedMotion() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function decorate(view, a) {
    var scr = view.firstElementChild;
    if (!scr || !scr.classList.contains("screen")) return;
    var first = scr.firstElementChild, pre = null;
    if (first && first.classList.contains("rolebadge")) { pre = first; first = first.nextElementSibling; }
    if (first && first.classList.contains("h1")) {
      var head = document.createElement("header");
      head.className = "pagehead";
      scr.insertBefore(head, pre || first);
      if (pre) head.appendChild(pre);
      head.appendChild(first);
      if (head.nextElementSibling && head.nextElementSibling.classList.contains("lede")) head.appendChild(head.nextElementSibling);
      var cat = scr.getAttribute("data-cat");
      if (cat) {
        head.className += " m-" + cat;
        head.insertAdjacentHTML("beforeend", '<span class="bigart" aria-hidden="true">' + art(cat, 104) + "</span>");
      } else {
        head.insertAdjacentHTML("beforeend", '<span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span>');
      }
      if (!a && ui.loginStep === "role") { head.className += " tall"; head.insertAdjacentHTML("beforeend", ORBIT); }
    }
    var key = [ui.userId, ui.tab, ui.lotId, ui.sheet && ui.sheet.type, ui.sheet && ui.sheet.category, ui.page, ui.loginStep, ui.loginRole].join("|");
    if (key !== lastKey) {
      lastKey = key;
      scr.classList.add("enter");
      Array.prototype.forEach.call(scr.children, function (c, i) { c.style.setProperty("--i", Math.min(i, 10)); });
      if (!reducedMotion()) Array.prototype.forEach.call(scr.querySelectorAll("[data-count]"), countUp);
    }
  }
  function countUp(node) {
    var to = Number(node.getAttribute("data-count")) || 0, pre = node.getAttribute("data-pre") || "", t0 = null;
    if (!to) return;
    node.textContent = pre + "0";
    function step(ts) {
      if (t0 == null) t0 = ts;
      var p = Math.min(1, (ts - t0) / 900), e = 1 - Math.pow(1 - p, 3);
      node.textContent = pre + Math.round(to * e).toLocaleString("en-IN");
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }
  function burst() {
    if (reducedMotion()) return;
    var colors = ["#6C3BFF", "#FF4D8D", "#FFC93C", "#19D3C5", "#3DDC84", "#FF8A3D"];
    var box = document.createElement("div");
    box.className = "confetti";
    box.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 46; i++) {
      var c = document.createElement("i");
      c.style.cssText = "--x:" + Math.round(Math.random() * 340 - 170) + "px;--y:" + Math.round(-120 - Math.random() * 330) + "px;--r:" + Math.round(Math.random() * 720 - 360) + "deg;--d:" + (Math.random() * 0.25).toFixed(2) + "s;background:" + colors[i % colors.length] + ";left:" + Math.round(25 + Math.random() * 50) + "%";
      box.appendChild(c);
    }
    el("phone").appendChild(box);
    window.setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 2400);
  }

  function render() {
    var view = el("view"), keep = view.scrollTop;
    var a = me(), body = null;
    if (!a) body = loginView();
    else {
      if (ui.sheet) body = sheetView(a);
      if (body == null && ui.lotId) body = lotView(a);
      if (body == null && ui.page) body = ui.page === "plans" ? plansView(a) : (ui.page === "security" ? securityView() : (ui.page = "", null));
      if (body == null) body = tabView(a);
    }
    var inSub = a && (ui.sheet || ui.lotId || ui.page);
    el("top").innerHTML = topHtml(a);
    view.innerHTML = body;
    el("phone").setAttribute("data-role", a ? a.role : "");
    decorate(view, a);
    el("tabsNav").hidden = !a || !!inSub;
    el("tabs").innerHTML = a && !inSub ? tabsFor(a).map(function (t) {
      return '<button class="tab" data-act="tab" data-tab="' + t[0] + '"' + (ui.tab === t[0] ? ' aria-current="page"' : "") + ">" + icon(t[2], 24) + "<span>" + t[1] + "</span>" +
        (t[3] ? '<span class="badge" aria-label="needs your attention">' + t[3] + "</span>" : "") + "</button>";
    }).join("") : "";
    el("toast").innerHTML = ui.toast ? '<div class="toast ' + (ui.toastKind === "err" ? "err" : "ok") + '">' + esc(ui.toast) + "</div>" : "";
    ui.toast = "";
    el("demo").innerHTML = demoHtml();
    document.body.classList.toggle("demo-open", ui.demoOpen);
    view.scrollTop = ui.top ? 0 : keep;
    if (ui.focus) { var fe = document.querySelector('[data-draft="' + ui.focus + '"]'); if (fe) fe.focus(); ui.focus = ""; }
    ui.top = false;
    refreshPreviews();
    if (ui.celebrate) { ui.celebrate = false; burst(); }
  }

  function refreshPreviews() {
    var p = el("preview-new");
    if (p && ui.sheet && ui.sheet.category) {
      var kg = Number(D("new.kg", "12"));
      var okKg = isFinite(kg) && kg >= 0.1 && kg <= MAX_KG;
      p.innerHTML = okKg
        ? '<div class="est"><span>You could earn about</span><b>' + rangeLong(estimateRange(ui.sheet.category, kg)) + "</b><span>The final amount is set after the buyer's agent weighs and checks it at your door.</span></div>" +
          '<p class="small muted" style="margin:0 0 6px">Open to buyers who can take ' + esc(ui.sheet.category.toLowerCase()) + ":</p>" + routeList(null, routesOpenTo(ui.sheet.category)) +
          (kg > HEAVY_KG ? '<div class="note amber">Heavy lot. Only buyers with a vehicle and a platform scale can take it.</div>' : "")
        : '<div class="note">Enter a weight between 0.1 and ' + MAX_KG + " kg to see the estimate.</div>";
      Array.prototype.forEach.call(document.querySelectorAll('[data-act="setDraft"][data-key="new.kg"]'), function (b) {
        b.setAttribute("aria-pressed", String(kg === Number(b.getAttribute("data-val"))));
      });
    }
    Array.prototype.forEach.call(document.querySelectorAll(".preview-weigh"), function (box) {
      var id = Number(box.getAttribute("data-lot")), lot = getLot(S, id), a = me();
      if (!lot || !a) return;
      var demand = getDemand(S, lot.demandId);
      var kg = Number(D("w." + id + ".kg", String(lot.weightKg)));
      var checks = readChecks("w." + id + ".c.", null);
      if (!(isFinite(kg) && kg >= 0.1 && kg <= MAX_KG)) { box.innerHTML = '<div class="note">Enter the scale reading to see the deal value.</div>'; return; }
      var tmp = Object.assign({}, lot, { finalWeightKg: Math.round(kg * 10) / 10, finalScore: qualityScore(checks) });
      var gross = dealValue(tmp, demand), fee = platformFee(gross, a.plan), diff = Math.round((tmp.finalWeightKg - lot.weightKg) / lot.weightKg * 100);
      box.innerHTML = '<div class="card" style="margin-top:14px"><dl class="kv"><dt>Final score</dt><dd>' + pips(tmp.finalScore) + " " + tmp.finalScore + "/5</dd>" +
        "<dt>Weight vs estimate</dt><dd>" + (diff > 0 ? "+" : "") + diff + "%</dd><dt>Household receives</dt><dd>" + money(gross) + "</dd>" +
        "<dt>You pay (incl. " + PLAN_FEE_PCT[a.plan] + "% fee)</dt><dd>" + money(gross + fee) + "</dd></dl></div>" +
        (kg > HEAVY_KG && !a.heavy ? '<div class="note bad">Over ' + HEAVY_KG + " kg needs heavy-lot capacity on your account.</div>" : "") +
        (Math.abs(diff) > WEIGHT_TOLERANCE * 100 ? '<div class="note amber">More than ' + (WEIGHT_TOLERANCE * 100) + "% away from the household's estimate. Check the scale photo.</div>" : "");
    });
  }

  // ---------- actions ----------
  function finish(res, okMsg) {
    toast(res.ok ? okMsg : res.error, res.ok ? "ok" : "err");
    render();
  }
  function loginAs(id) {
    ui.userId = id; ui.tab = ""; ui.sheet = null; ui.lotId = null; ui.page = ""; ui.drafts = {}; ui.top = true;
    toast("Signed in as " + getAccount(S, id).name + ".", "ok");
  }
  function nav(fn) { fn(); ui.top = true; toast(""); render(); }

  var acts = {
    loginRole: function (d) { nav(function () { ui.loginRole = d.role; ui.loginStep = "login"; ui.authError = ""; clearDrafts("li."); clearDrafts("su."); }); },
    loginBack: function () { nav(function () { ui.authError = ""; ui.loginStep = ui.loginStep === "signup" ? "login" : "role"; delete ui.drafts["li.pw"]; delete ui.drafts["su.pw"]; }); },
    showSignup: function () { nav(function () { ui.loginStep = "signup"; ui.authError = ""; }); },
    showLogin: function () { nav(function () { ui.loginStep = "login"; ui.authError = ""; delete ui.drafts["su.pw"]; }); },
    switchRole: function (d) { nav(function () { ui.loginRole = d.role; ui.loginStep = "login"; ui.authError = ""; clearDrafts("li."); clearDrafts("su."); }); },
    togglePw: function () { ui.showPw = !ui.showPw; render(); },
    fillDemo: function (d) {
      var x = getAccount(S, d.id);
      if (!x) return;
      ui.drafts["li.email"] = x.email; ui.drafts["li.pw"] = DEMO_PASSWORD; ui.authError = "";
      render();
    },
    login: function () {
      var email = fieldVal("li.email", ""), pw = fieldVal("li.pw", "");
      ui.drafts["li.email"] = email;
      var res = logIn(S, ui.loginRole, email, pw);
      if (!res.ok) { ui.authError = res.error; delete ui.drafts["li.pw"]; ui.focus = "li.pw"; render(); return; }
      ui.authError = "";
      loginAs(res.account.id); render();
    },
    signup: function () {
      var res = signUp(S, { role: ui.loginRole, name: fieldVal("su.name", ""), email: fieldVal("su.email", ""), password: fieldVal("su.pw", ""), locality: D("su.locality", "Madhapur"), type: D("su.type", "Household"), address: fieldVal("su.address", ""), kind: D("su.kind", "Recycle"), heavy: D("su.heavy", false) });
      if (!res.ok) { ui.authError = res.error; render(); return; }
      ui.authError = "";
      loginAs(res.account.id); toast("Account created. Welcome, " + res.account.name + "."); render();
    },
    switchTo: function (d) { loginAs(d.id); ui.loginRole = getAccount(S, d.id).role; render(); },
    logout: function () { ui.userId = null; ui.loginStep = "role"; ui.authError = ""; ui.showPw = false; ui.drafts = {}; ui.sheet = null; ui.lotId = null; ui.page = ""; ui.top = true; toast(""); render(); },
    tab: function (d) { nav(function () { ui.tab = d.tab; ui.sheet = null; ui.lotId = null; ui.page = ""; }); },
    page: function (d) { nav(function () { ui.page = d.page; }); },
    back: function () { nav(function () { if (ui.sheet) ui.sheet = null; else if (ui.lotId) ui.lotId = null; else ui.page = ""; }); },
    open: function (d) { nav(function () { ui.lotId = Number(d.lot); }); },
    sell: function (d) { nav(function () { clearDrafts("new."); ui.sheet = { type: "sell", category: d.cat }; }); },
    newRequest: function () { nav(function () { clearDrafts("dm."); ui.sheet = { type: "request" }; }); },
    setDraft: function (d) { ui.drafts[d.key] = d.val; render(); },
    demo: function () { ui.demoOpen = !ui.demoOpen; render(); },
    ff: function (d) {
      var r = fastForward(S, Number(d.min));
      toast("Clock moved forward " + (d.min === "1440" ? "24 hours" : d.min + " minutes") + ". " + (r.released ? r.released + " lot(s) left the Plus first-look window. " : "") + (r.autoAccepted ? r.autoAccepted + " weighing(s) auto-accepted." : ""), "ok");
      render();
    },
    reset: function () { S = seedState(); var open = ui.demoOpen; ui = freshUi(); ui.demoOpen = open; toast("Demo data reset."); render(); },
    listLot: function () {
      var a = me();
      var res = listLot(S, a.id, { category: ui.sheet.category, weightKg: D("new.kg", "12"), locality: D("new.locality", a.locality), photo: D("new.photo", null) });
      if (res.ok) { clearDrafts("new."); ui.sheet = null; ui.lotId = res.lot.id; ui.top = true; }
      finish(res, "Lot #" + (res.lot && res.lot.id) + " listed. Plus buyers see it first, everyone else after 30 minutes.");
    },
    withdraw: function (d) { var res = withdrawLot(S, ui.userId, Number(d.lot)); if (res.ok) { ui.lotId = null; ui.top = true; } finish(res, "Lot withdrawn."); },
    accept: function (d) { finish(confirmWeighing(S, ui.userId, Number(d.lot)), "Accepted. Show your handover code at the door."); },
    dispute: function (d) {
      var id = Number(d.lot), res = disputeWeighing(S, ui.userId, id, D("dispute." + id, ""));
      if (res.ok) clearDrafts("dispute." + id);
      finish(res, "Dispute sent. The buyer must re-weigh or release the lot.");
    },
    newCode: function (d) { finish(regenerateOtp(S, ui.userId, Number(d.lot)), "New handover code made."); },
    reserve: function (d) {
      var id = Number(d.lot), res = reserveLot(S, ui.userId, id, Number(d.demand), D("slot." + id, SLOTS[0]));
      if (res.ok) { ui.lotId = id; ui.top = true; }
      finish(res, "Reserved. The exact address is now shared with you.");
    },
    startPickup: function (d) {
      var id = Number(d.lot);
      finish(startPickup(S, ui.userId, id, D("agent." + id, "")), "Pickup started. Weigh and check at the door.");
    },
    weigh: function (d) {
      var id = Number(d.lot), lot = getLot(S, id);
      var res = recordWeighing(S, ui.userId, id, { finalKg: D("w." + id + ".kg", String(lot.weightKg)), checks: readChecks("w." + id + ".c.", null), scalePhoto: D("w." + id + ".photo", null) });
      if (res.ok) clearDrafts("w." + id + ".");
      finish(res, "Recorded. Waiting for the household to accept.");
    },
    release: function (d) { var res = releaseLot(S, ui.userId, Number(d.lot)); if (res.ok) { ui.lotId = null; ui.top = true; } finish(res, "Lot released. It is listed again for other buyers."); },
    handover: function (d) {
      var id = Number(d.lot), res = handover(S, ui.userId, id, D("otp." + id, ""));
      if (res.ok) { clearDrafts("otp." + id); ui.celebrate = true; }
      finish(res, "Handover complete. Household paid " + money(res.gross) + ", you pay " + money(res.total) + " including the platform fee.");
    },
    rate: function (d) {
      var id = Number(d.lot), res = rateUser(S, ui.userId, id, D("r." + id + ".stars", "5"), D("r." + id + ".comment", ""));
      if (res.ok) { clearDrafts("r." + id + "."); ui.celebrate = true; }
      finish(res, "Thanks, your rating was saved.");
    },
    postDemand: function () {
      var a = me();
      var res = postDemand(S, a.id, { category: D("dm.category", categoriesForKind(a.kind)[0]), quantityKg: D("dm.qty", "100"), pricePerKg: D("dm.price", "17"), locality: D("dm.locality", a.locality) });
      if (res.ok) { clearDrafts("dm."); ui.sheet = null; ui.tab = "requests"; ui.top = true; }
      finish(res, "Request posted. Matching lots now show in Jobs.");
    },
    closeDemand: function (d) { finish(closeDemand(S, ui.userId, Number(d.id)), "Request closed."); },
    setPlan: function (d) { finish(setPlan(S, ui.userId, d.plan), "Plan changed to " + d.plan + " (demo)."); },
    secDemo: function (d) { securityDemo(d.kind); toast(""); render(); }
  };


  // ---------- shared data (Serverpod database) ----------
  // Accounts, lots and requests are saved by the Serverpod backend (endpoint "looproute",
  // methods getState and putState), so every device sees the same data and a reload keeps it.
  // Each action that changes data does: fetch the latest copy, apply the change, save it back
  // naming the version it started from. If another device saved first, the save is refused and
  // this device reloads. Opened from a file, or with no server, the page works on its own.
  var SHARED_ACTS = { login: 1, signup: 1, ff: 1, reset: 1, listLot: 1, withdraw: 1, accept: 1, dispute: 1, newCode: 1, reserve: 1, startPickup: 1,
    weigh: 1, release: 1, handover: 1, rate: 1, postDemand: 1, closeDemand: 1, setPlan: 1, secDemo: 1 };
  var SYNC = { base: apiBase(), live: false, version: 0, busy: false, note: "" };

  function apiBase() {
    var loc = window.location;
    if (loc.protocol !== "http:" && loc.protocol !== "https:") return "";
    var m = /^([^.]+)\.serverpod\.space$/.exec(loc.hostname);
    if (m) return loc.protocol + "//" + m[1] + ".api.serverpod.space";
    if (loc.hostname === "localhost" || loc.hostname === "127.0.0.1") return loc.protocol + "//" + loc.hostname + ":8080";
    return "";
  }
  function withTimeout(promise, ms) {
    return new Promise(function (resolve, reject) {
      var t = setTimeout(function () { reject(new Error("timeout")); }, ms);
      promise.then(function (v) { clearTimeout(t); resolve(v); }, function (e) { clearTimeout(t); reject(e); });
    });
  }
  function api(method, params) {
    var body = Object.assign({ method: method }, params || {});
    return withTimeout(fetch(SYNC.base + "/looproute", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (v) { return typeof v === "string" ? JSON.parse(v) : v; }), 9000);
  }
  function fixView() {
    if (ui.userId && !getAccount(S, ui.userId)) { ui.userId = null; ui.loginStep = "role"; ui.sheet = null; ui.page = ""; }
    if (ui.lotId && !getLot(S, ui.lotId)) ui.lotId = null;
  }
  function pushState(expected) {
    var json = JSON.stringify(S);
    if (json.length > 380000) return Promise.reject(new Error("The shared data is full. Use Reset demo data."));
    return api("putState", { expectedVersion: expected, stateJson: json }).then(function (res) {
      if (res.ok) { SYNC.version = res.version; return "ok"; }
      if (res.conflict) return "conflict";
      throw new Error(res.error || "Could not save.");
    });
  }
  function pullState() {
    return api("getState").then(function (res) {
      if (!res.ok) throw new Error("Could not load.");
      if (res.state) { S = res.state; SYNC.version = res.version; return; }
      // nothing saved yet: store the starting data
      return pushState(0).then(function (r) { if (r === "conflict") return pullState(); });
    });
  }
  function whenIdle(fn, waited) {
    if (!SYNC.busy) { fn(); return; }
    if ((waited || 0) > 9000) { SYNC.busy = false; fn(); return; }
    setTimeout(function () { whenIdle(fn, (waited || 0) + 60); }, 60);
  }
  function goOffline(note) { SYNC.live = false; SYNC.note = note; }
  function runAction(name, fn, data, t) {
    if (!SYNC.live || !SHARED_ACTS[name]) { fn(data, t); return; }
    whenIdle(function () {
      var ran = false;
      SYNC.busy = true;
      pullState().then(function () {
        var expected = SYNC.version, before = JSON.stringify(S);
        fixView(); ran = true; fn(data, t);
        if (JSON.stringify(S) === before) return;
        return pushState(expected).then(function (r) {
          if (r !== "conflict") return;
          return pullState().then(function () { fixView(); toast("Someone else changed the data at the same moment. Please try again.", "err"); render(); });
        });
      }).catch(function (e) {
        goOffline("Connection lost. Changes from here stay on this device.");
        if (!ran) fn(data, t);
        toast(e && /full/.test(e.message) ? e.message : "Connection lost. Working on this device only.", "err");
        render();
      }).then(function () { SYNC.busy = false; });
    });
  }
  function startSync() {
    if (!SYNC.base) return;
    SYNC.busy = true;
    pullState().then(function () { SYNC.live = true; }).catch(function () { goOffline("Could not reach the server. This device only."); })
      .then(function () {
        SYNC.busy = false; fixView(); render();
        if (!SYNC.live) return;
        setInterval(function () {
          if (!SYNC.live || SYNC.busy || document.hidden) return;
          var ae = document.activeElement;
          if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
          SYNC.busy = true;
          api("getState").then(function (res) {
            if (res.ok && res.state && res.version !== SYNC.version) { S = res.state; SYNC.version = res.version; fixView(); render(); }
          }).catch(function () {}).then(function () { SYNC.busy = false; });
        }, 4000);
      });
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!t) return;
    var name = t.getAttribute("data-act"), fn = acts[name];
    if (!fn) return;
    var data = {};
    Array.prototype.forEach.call(t.attributes, function (at) { if (at.name.indexOf("data-") === 0) data[at.name.slice(5)] = at.value; });
    runAction(name, fn, data, t);
  });

  document.addEventListener("submit", function (e) {
    var kind = e.target.getAttribute && e.target.getAttribute("data-form");
    if (!kind) return;
    e.preventDefault();
    if (acts[kind]) runAction(kind, acts[kind]);
  });

  function onField(e) {
    var t = e.target, k = t.getAttribute && t.getAttribute("data-draft");
    if (!k) return;
    ui.drafts[k] = t.type === "checkbox" ? t.checked : t.value;
    refreshPreviews();
  }
  document.addEventListener("input", onField);
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.getAttribute && t.getAttribute("data-file")) {
      var key = t.getAttribute("data-file");
      readPhoto(t.files && t.files[0], function (data) { if (data) { ui.drafts[key] = data; render(); } else { toast("That file is not a usable image.", "err"); render(); } });
      return;
    }
    onField(e);
  });

  render();
  startSync();
})();
