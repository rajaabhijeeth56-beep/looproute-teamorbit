/* LoopRoute core logic, version 2.
   Pure functions on a plain state object, no DOM, so each rule can be ported to a Serverpod endpoint in Dart.
   Roles: household and buyer. Every action checks who is asking (role and ownership) before it changes anything. */

const LOCALITIES = {
  "Kukatpally": [17.4948, 78.3996],
  "Gachibowli": [17.4401, 78.3489],
  "Madhapur": [17.4486, 78.3908],
  "Miyapur": [17.4969, 78.3548],
  "Secunderabad": [17.4399, 78.4983],
  "LB Nagar": [17.3457, 78.5522]
};

const RECYCLABLE = ["Paper", "Plastic", "Metal", "E-waste", "Glass"];
const ITEMS = ["Furniture", "Appliance", "Clothes"];
const CATEGORIES = RECYCLABLE.concat(ITEMS);
const ROUTES = ["Reuse", "Repair", "Recycle", "Recover"];

// Illustrative rupees per kg for a score-4 lot. Replace with real local rates before any real use.
const RATE_PER_KG = { "Paper": 12, "Plastic": 18, "Metal": 30, "E-waste": 25, "Glass": 4, "Furniture": 20, "Appliance": 35, "Clothes": 25 };
// Illustrative kg CO2e avoided per kg diverted. These are assumptions, not certified factors.
const CO2_PER_KG = { "Paper": 1.0, "Plastic": 1.5, "Metal": 2.5, "E-waste": 2.0, "Glass": 0.3, "Furniture": 1.2, "Appliance": 2.0, "Clothes": 2.0 };
const QUALITY_MULT = { 1: 0.5, 2: 0.7, 3: 0.85, 4: 1.0, 5: 1.15 };

const CHECKLIST = [
  { id: "clean", label: "Clean, no residue" },
  { id: "separated", label: "Separated by material" },
  { id: "dry", label: "Dry, not wet or soiled" },
  { id: "noFood", label: "No food waste mixed in" }
];

// Placeholder business numbers for the demo. To be set from a real pilot.
const PLAN_FEE_PCT = { Free: 5, Plus: 3 };   // platform fee, percent of the deal value, paid by the buyer on top
const HEAVY_KG = 100;                        // lots above this need a buyer with heavy-lot capacity
const WEIGHT_TOLERANCE = 0.25;               // flag when the final weight differs from the estimate by more than this
const OTP_MAX_ATTEMPTS = 3;
const AUTO_ACCEPT_MIN = 24 * 60;             // household has 24 h to accept or dispute a weighing
const PRIORITY_MIN = 30;                     // Plus buyers get a 30 minute first look at new lots
const MAX_KG = 5000;
const SLOTS = ["Today 5 to 6 pm", "Today 7 to 8 pm", "Tomorrow 9 to 10 am", "Tomorrow 4 to 5 pm"];
const ACTIVE = ["reserved", "ontheway", "weighed", "disputed", "confirmed"];

function round1(n) { return Math.round(n * 10) / 10; }
function ok(extra) { return Object.assign({ ok: true }, extra || {}); }
function fail(error) { return { ok: false, error: error }; }

// ---------- scoring, value, route ----------

function distanceKm(localityA, localityB) {
  const a = LOCALITIES[localityA], b = LOCALITIES[localityB];
  if (!a || !b) return 99;
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad, dLon = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

// Fixed checklist: score is 1 plus the number of ticks, so 1 to 5.
function qualityScore(checks) {
  return 1 + CHECKLIST.filter(function (c) { return checks && checks[c.id]; }).length;
}

function normalizeChecks(checks) {
  const out = {};
  CHECKLIST.forEach(function (c) { out[c.id] = !!(checks && checks[c.id]); });
  return out;
}

// The household never declares quality, so no score exists until the buyer's agent checks the lot at the door.
// Before that, the app can only show a range: weight x rate x the lowest and the highest quality factor.
function estimateRange(category, kg, ratePerKg) {
  const rate = ratePerKg != null ? ratePerKg : RATE_PER_KG[category];
  return { low: Math.round(kg * rate * QUALITY_MULT[1]), high: Math.round(kg * rate * QUALITY_MULT[5]) };
}

// Which buyer kinds could take a lot of this material. The buyer who reserves it decides the final route.
// Recovery is the last resort, so it is not listed here: it only sees a lot when nothing better is open.
function routesOpenTo(category) {
  return ["Reuse", "Repair", "Recycle"].filter(function (r) { return categoriesForKind(r).indexOf(category) !== -1; });
}

function effectiveKg(lot) { return lot.finalWeightKg != null ? lot.finalWeightKg : lot.weightKg; }
function effectiveScore(lot) { return lot.finalScore; }

// Final deal value: final kg x the buyer's price per kg (for a score-4 lot) x quality factor from the agent's checks.
function dealValue(lot, demand) {
  const q = effectiveScore(lot) || 1;
  return Math.round(effectiveKg(lot) * demand.pricePerKg * QUALITY_MULT[q]);
}

function platformFee(gross, plan) {
  const pct = PLAN_FEE_PCT[plan] != null ? PLAN_FEE_PCT[plan] : PLAN_FEE_PCT.Free;
  return Math.round(gross * pct / 100);
}

function categoriesForKind(kind) {
  if (kind === "Recycle") return RECYCLABLE.slice();
  if (kind === "Recover") return ["*"];
  return ITEMS.concat(["E-waste"]);
}

// ---------- demand and matching ----------

function demandRemaining(d) { return Math.max(0, d.quantityKg - d.filledKg - d.reservedKg); }
function demandOpen(d) { return d.isOpen && demandRemaining(d) > 0; }

// Does this buyer's request fit the lot? Same material, and heavy-lot capacity. Quality is checked at the door, not before.
function demandFits(lot, demand, buyer) {
  if (!demandOpen(demand)) return false;
  if (demand.category !== "*" && demand.category !== lot.category) return false;
  if (lot.heavy && !(buyer && buyer.heavy)) return false;
  return true;
}

// Best use first: a recovery facility may take a lot only when no reuse, repair or recycling request fits it.
function betterUseOpen(s, lot) {
  return s.demands.some(function (d) {
    return d.route !== "Recover" && demandFits(lot, d, getAccount(s, d.buyerId));
  });
}

// Match score 0 to 100: 40% quantity fit, 30% distance, 30% price.
function matchScore(lot, demand) {
  const km = distanceKm(lot.locality, demand.locality);
  const qtyFit = Math.min(1, lot.weightKg / Math.max(1, demandRemaining(demand)));
  const distScore = Math.max(0, 1 - km / 25);
  const priceScore = Math.min(1, demand.pricePerKg / (RATE_PER_KG[lot.category] * 1.5));
  return { score: Math.round((0.4 * qtyFit + 0.3 * distScore + 0.3 * priceScore) * 100), km: km };
}

// ---------- state helpers ----------

function getAccount(s, id) { return s.accounts.filter(function (a) { return a.id === id; })[0] || null; }
function getLot(s, id) { return s.lots.filter(function (l) { return l.id === id; })[0] || null; }
function getDemand(s, id) { return s.demands.filter(function (d) { return d.id === id; })[0] || null; }

function stamp(s) {
  const d = new Date(Date.now() + s.clock * 60000);
  const day = Math.floor(s.clock / 1440);
  return (day ? "+" + day + "d " : "") + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

function log(s, lot, actor, text) {
  lot.history.push({ t: stamp(s), who: actor ? actor.name + " (" + actor.role + ")" : "System", text: text });
}

function makeOtp() { return String(1000 + Math.floor(Math.random() * 9000)); }

function avgRating(account) {
  return account.rep.n ? Math.round(account.rep.sum / account.rep.n * 10) / 10 : null;
}

// What a viewer is allowed to see of a lot. The exact address goes only to the owner and to the buyer who reserved it.
// The handover code goes only to the owner.
function canSeeAddress(viewerId, lot) {
  if (lot.ownerId === viewerId) return true;
  return lot.buyerId === viewerId && ACTIVE.concat(["paid"]).indexOf(lot.status) !== -1;
}

function viewLot(s, viewerId, lot) {
  const v = Object.assign({}, lot);
  if (!canSeeAddress(viewerId, lot)) v.address = null;
  if (lot.ownerId !== viewerId) v.otp = null;
  return v;
}

function needBuyer(s, id) {
  const a = getAccount(s, id);
  return a && a.role === "buyer" ? a : null;
}
function needHousehold(s, id) {
  const a = getAccount(s, id);
  return a && a.role === "household" ? a : null;
}

// ---------- passwords and log-in (demo) ----------
// Passwords are stored as a salted SHA-256 hash, never as text. This pure version runs the same in a browser and in Node.
// The real app uses Serverpod's email sign-in, which hashes passwords on the server with a slow, purpose-built algorithm.
const DEMO_PASSWORD = "loop1234";   // every demo account uses this password
const PASSWORD_MIN = 8;
const LOGIN_MAX_FAILS = 5;          // wrong tries before a lock
const LOGIN_LOCK_MIN = 15;          // lock length, in demo-clock minutes

function sha256(str) {
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);
  const data = new TextEncoder().encode(str);
  const len = data.length;
  const total = ((len + 9 + 63) >> 6) << 6;
  const buf = new Uint8Array(total);
  buf.set(data);
  buf[len] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(total - 8, Math.floor(len * 8 / 4294967296));
  dv.setUint32(total - 4, (len * 8) >>> 0);
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const w = new Uint32Array(64);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15], b = w[i - 2];
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
      const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h[0] = (h[0] + a) >>> 0; h[1] = (h[1] + b) >>> 0; h[2] = (h[2] + c) >>> 0; h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0; h[5] = (h[5] + f) >>> 0; h[6] = (h[6] + g) >>> 0; h[7] = (h[7] + hh) >>> 0;
  }
  return Array.from(h).map(function (x) { return x.toString(16).padStart(8, "0"); }).join("");
}

function makeSalt() {
  let out = "";
  for (let i = 0; i < 16; i++) out += Math.floor(Math.random() * 16).toString(16);
  return out;
}
function pwRecord(password) {
  const salt = makeSalt();
  return { salt: salt, hash: sha256(salt + ":" + password) };
}
function pwMatches(rec, password) { return sha256(rec.salt + ":" + String(password == null ? "" : password)) === rec.hash; }
function normEmail(e) { return String(e == null ? "" : e).trim().toLowerCase(); }
function validEmail(e) { return e.length <= 80 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }
function passwordProblem(p) {
  p = String(p == null ? "" : p);
  if (p.length < PASSWORD_MIN) return "Password must be at least " + PASSWORD_MIN + " characters.";
  if (p.length > 64) return "Password can be at most 64 characters.";
  if (!/[A-Za-z]/.test(p) || !/[0-9]/.test(p)) return "Password needs at least one letter and one number.";
  return null;
}

// Role-specific log-in. Same message for an unknown email, a wrong password and the wrong role, so it does not reveal which accounts exist.
// After LOGIN_MAX_FAILS wrong tries in a row on one email, that email is locked for LOGIN_LOCK_MIN minutes of the demo clock.
function logIn(s, role, email, password) {
  const e = normEmail(email);
  if (role !== "household" && role !== "buyer") return fail("Choose household or buyer.");
  if (!e || !password) return fail("Enter your email and password.");
  s.authFails = s.authFails || {};
  const f = s.authFails[e] || { n: 0, until: 0 };
  if (f.until > s.clock) return fail("Too many wrong tries. Try again in " + (f.until - s.clock) + " minutes.");
  if (f.until && f.until <= s.clock) { f.n = 0; f.until = 0; }
  const acc = s.accounts.filter(function (a) { return a.email === e && a.role === role; })[0];
  if (!acc || !pwMatches(acc.pw, password)) {
    f.n += 1;
    if (f.n >= LOGIN_MAX_FAILS) { f.until = s.clock + LOGIN_LOCK_MIN; f.n = 0; s.authFails[e] = f; return fail("Too many wrong tries. This email is locked for " + LOGIN_LOCK_MIN + " minutes."); }
    s.authFails[e] = f;
    return fail("Wrong email or password. " + (LOGIN_MAX_FAILS - f.n) + " tries left.");
  }
  delete s.authFails[e];
  return ok({ account: acc });
}

// ---------- accounts ----------

function signUp(s, input) {
  const role = input.role;
  if (role !== "household" && role !== "buyer") return fail("Choose household or buyer.");
  const name = String(input.name || "").trim();
  if (name.length < 2 || name.length > 40) return fail("Name must be 2 to 40 characters.");
  if (s.accounts.some(function (a) { return a.name.toLowerCase() === name.toLowerCase(); })) return fail("That name is already taken.");
  const email = normEmail(input.email);
  if (!validEmail(email)) return fail("Enter a valid email address.");
  if (s.accounts.some(function (a) { return a.email === email; })) return fail("An account with that email already exists. Log in instead.");
  const pwErr = passwordProblem(input.password);
  if (pwErr) return fail(pwErr);
  if (!LOCALITIES[input.locality]) return fail("Pick a locality.");
  s.nextAccountId += 1;
  const acc = { id: (role === "household" ? "H" : "B") + s.nextAccountId, name: name, email: email, pw: pwRecord(String(input.password)), role: role, locality: input.locality, plan: "Free", rep: { sum: 0, n: 0 } };
  if (role === "household") {
    const type = input.type === "Bulk generator" ? "Bulk generator" : "Household";
    const address = String(input.address || "").trim();
    acc.type = type;
    acc.address = address.length >= 3 && address.length <= 80 ? address : "Address given at sign-up, " + input.locality;
  } else {
    if (ROUTES.indexOf(input.kind) === -1) return fail("Pick what kind of buyer you are.");
    acc.kind = input.kind;
    acc.heavy = !!input.heavy;
  }
  s.accounts.push(acc);
  return ok({ account: acc });
}

function setPlan(s, accountId, plan) {
  const a = getAccount(s, accountId);
  if (!a) return fail("Unknown account.");
  if (PLAN_FEE_PCT[plan] == null) return fail("Unknown plan.");
  a.plan = plan;
  return ok();
}

// ---------- lot lifecycle ----------
// listed -> reserved -> ontheway -> weighed -> confirmed -> paid. A disputed weighing goes back to the buyer to re-verify or release.

function listLot(s, actorId, input) {
  const actor = needHousehold(s, actorId);
  if (!actor) return fail("Only household accounts can list waste.");
  if (CATEGORIES.indexOf(input.category) === -1) return fail("Pick a valid category.");
  const kg = Number(input.weightKg);
  if (!isFinite(kg) || kg < 0.1 || kg > MAX_KG) return fail("Enter an estimated weight between 0.1 and " + MAX_KG + " kg.");
  if (!LOCALITIES[input.locality]) return fail("Pick a locality.");
  s.nextLotId += 1;
  // Nothing about quality or condition is taken from the household, even if the caller sends it.
  const lot = {
    id: s.nextLotId, ownerId: actor.id, category: input.category,
    weightKg: round1(kg), locality: input.locality, address: actor.address,
    photo: typeof input.photo === "string" && input.photo.indexOf("data:image/") === 0 ? input.photo : null,
    route: null, heavy: kg > HEAVY_KG,
    status: "listed", priorityUntil: input.priority === false ? -1 : s.clock + PRIORITY_MIN,
    buyerId: null, demandId: null, slot: null, agent: null, reservedKg: 0, otp: null, otpAttempts: 0, otpLocked: false,
    finalWeightKg: null, finalScore: null, finalChecks: null, scalePhoto: null, weightDiffPct: null,
    dealValue: null, fee: null, disputeReason: null, weighedAt: null, paidAt: null, locked: false, ratings: {}, history: []
  };
  s.lots.push(lot);
  log(s, lot, actor, "Listed about " + lot.weightKg + " kg " + lot.category + " (estimated weight). Quality is checked by the buyer's agent at the door.");
  return ok({ lot: lot });
}

function withdrawLot(s, actorId, lotId) {
  const lot = getLot(s, lotId);
  if (!lot) return fail("Unknown lot.");
  if (lot.ownerId !== actorId) return fail("Only the household that listed this lot can withdraw it.");
  if (lot.status !== "listed") return fail("A lot can be withdrawn only while it is still listed.");
  lot.status = "withdrawn";
  log(s, lot, getAccount(s, actorId), "Withdrew the lot.");
  return ok();
}

function reserveLot(s, buyerId, lotId, demandId, slot) {
  const buyer = needBuyer(s, buyerId);
  if (!buyer) return fail("Only buyer accounts can reserve a lot.");
  const lot = getLot(s, lotId);
  if (!lot) return fail("Unknown lot.");
  if (lot.status !== "listed") return fail("This lot is no longer available.");
  if (lot.priorityUntil > s.clock && buyer.plan !== "Plus") return fail("This lot is in the 30 minute Plus first-look window.");
  if (lot.heavy && !buyer.heavy) return fail("This is a heavy lot (over " + HEAVY_KG + " kg). It needs a buyer with a platform scale and a vehicle.");
  const demand = getDemand(s, demandId);
  if (!demand || demand.buyerId !== buyerId) return fail("Choose one of your own requests.");
  if (!demandFits(lot, demand, buyer)) return fail("This lot does not fit that request (material, open quantity or heavy-lot capacity).");
  if (demand.route === "Recover" && betterUseOpen(s, lot)) return fail("A reuse, repair or recycling buyer has an open request for this lot. Recovery is the last resort.");
  lot.status = "reserved";
  lot.route = demand.route;
  lot.buyerId = buyerId;
  lot.demandId = demandId;
  lot.slot = SLOTS.indexOf(slot) !== -1 ? slot : SLOTS[0];
  lot.reservedKg = lot.weightKg;
  lot.otp = makeOtp();
  lot.otpAttempts = 0;
  lot.otpLocked = false;
  demand.reservedKg += lot.reservedKg;
  log(s, lot, buyer, "Reserved the lot against request #" + demand.id + ". Pickup slot: " + lot.slot + ". Exact address now shared with this buyer only.");
  return ok();
}

function ownBuyerLot(s, buyerId, lotId) {
  const buyer = needBuyer(s, buyerId);
  if (!buyer) return { err: fail("Only buyer accounts can do this.") };
  const lot = getLot(s, lotId);
  if (!lot) return { err: fail("Unknown lot.") };
  if (lot.buyerId !== buyerId) return { err: fail("This lot is reserved by a different buyer.") };
  return { buyer: buyer, lot: lot };
}

function startPickup(s, buyerId, lotId, agentName) {
  const r = ownBuyerLot(s, buyerId, lotId);
  if (r.err) return r.err;
  if (r.lot.status !== "reserved") return fail("Pickup can start only after reserving.");
  const agent = String(agentName || "").trim().slice(0, 40);
  r.lot.agent = agent || "Agent of " + r.buyer.name;
  r.lot.status = "ontheway";
  log(s, r.lot, r.buyer, "Pickup started. Agent: " + r.lot.agent + ".");
  return ok();
}

// The buyer's agent weighs the lot and checks the four points at the door. Only the agent sets the weight and the score.
function recordWeighing(s, buyerId, lotId, input) {
  const r = ownBuyerLot(s, buyerId, lotId);
  if (r.err) return r.err;
  const lot = r.lot;
  if (lot.status !== "ontheway" && lot.status !== "disputed") return fail("Weighing happens during pickup.");
  const kg = Number(input.finalKg);
  if (!isFinite(kg) || kg < 0.1 || kg > MAX_KG) return fail("Enter the scale reading between 0.1 and " + MAX_KG + " kg.");
  if (kg > HEAVY_KG && !r.buyer.heavy) return fail("Lots over " + HEAVY_KG + " kg need a buyer with heavy-lot capacity.");
  const demand = getDemand(s, lot.demandId);
  lot.finalWeightKg = round1(kg);
  if (!input.checks || typeof input.checks !== "object") return fail("Record the four checks you made at the door.");
  lot.finalChecks = normalizeChecks(input.checks);
  lot.finalScore = qualityScore(lot.finalChecks);
  lot.scalePhoto = typeof input.scalePhoto === "string" && input.scalePhoto.indexOf("data:image/") === 0 ? input.scalePhoto : null;
  lot.weightDiffPct = Math.round((lot.finalWeightKg - lot.weightKg) / lot.weightKg * 100);
  lot.dealValue = dealValue(lot, demand);
  lot.weighedAt = s.clock;
  lot.disputeReason = null;
  lot.status = "weighed";
  log(s, lot, r.buyer, "Weighed on site: " + lot.finalWeightKg + " kg (household estimate was " + lot.weightKg + " kg). Score " + lot.finalScore + " of 5 from the agent's checks at the door. Scale photo " + (lot.scalePhoto ? "attached" : "not attached") + ". Deal value " + lot.dealValue + " rupees.");
  return ok();
}

function confirmWeighing(s, actorId, lotId) {
  const lot = getLot(s, lotId);
  if (!lot) return fail("Unknown lot.");
  if (lot.ownerId !== actorId) return fail("Only the household that listed this lot can accept the weighing.");
  if (lot.status !== "weighed") return fail("There is no weighing waiting for your answer.");
  lot.status = "confirmed";
  log(s, lot, getAccount(s, actorId), "Accepted the final weight and score.");
  return ok();
}

function disputeWeighing(s, actorId, lotId, reason) {
  const lot = getLot(s, lotId);
  if (!lot) return fail("Unknown lot.");
  if (lot.ownerId !== actorId) return fail("Only the household that listed this lot can dispute the weighing.");
  if (lot.status !== "weighed") return fail("There is no weighing waiting for your answer.");
  const text = String(reason || "").trim().slice(0, 200);
  if (!text) return fail("Say briefly what looks wrong.");
  lot.status = "disputed";
  lot.disputeReason = text;
  log(s, lot, getAccount(s, actorId), "Disputed the weighing: " + text);
  return ok();
}

function releaseLot(s, buyerId, lotId) {
  const r = ownBuyerLot(s, buyerId, lotId);
  if (r.err) return r.err;
  const lot = r.lot;
  if (ACTIVE.indexOf(lot.status) === -1) return fail("Only an active pickup can be released.");
  const demand = getDemand(s, lot.demandId);
  if (demand) demand.reservedKg = Math.max(0, demand.reservedKg - lot.reservedKg);
  log(s, lot, r.buyer, "Released the lot. It is listed again for other buyers.");
  lot.status = "listed";
  lot.route = null;
  lot.priorityUntil = -1;
  lot.buyerId = null; lot.demandId = null; lot.slot = null; lot.agent = null; lot.reservedKg = 0;
  lot.otp = null; lot.otpAttempts = 0; lot.otpLocked = false;
  lot.finalWeightKg = null; lot.finalScore = null; lot.finalChecks = null; lot.scalePhoto = null;
  lot.weightDiffPct = null; lot.dealValue = null; lot.disputeReason = null; lot.weighedAt = null;
  return ok();
}

function regenerateOtp(s, actorId, lotId) {
  const lot = getLot(s, lotId);
  if (!lot) return fail("Unknown lot.");
  if (lot.ownerId !== actorId) return fail("Only the household that listed this lot can make a new code.");
  if (ACTIVE.indexOf(lot.status) === -1) return fail("There is no active pickup for this lot.");
  lot.otp = makeOtp();
  lot.otpAttempts = 0;
  lot.otpLocked = false;
  log(s, lot, getAccount(s, actorId), "Generated a new handover code.");
  return ok();
}

// Handover: the buyer's agent types the code that the household shows at the door. Three wrong tries lock it.
function handover(s, buyerId, lotId, code) {
  const r = ownBuyerLot(s, buyerId, lotId);
  if (r.err) return r.err;
  const lot = r.lot;
  if (lot.status !== "confirmed") return fail("The household must accept the weighing before handover.");
  if (lot.otpLocked) return fail("Locked after " + OTP_MAX_ATTEMPTS + " wrong codes. The household can generate a new code.");
  if (String(code || "").trim() !== lot.otp) {
    lot.otpAttempts += 1;
    if (lot.otpAttempts >= OTP_MAX_ATTEMPTS) {
      lot.otpLocked = true;
      log(s, lot, r.buyer, "Wrong code entered " + OTP_MAX_ATTEMPTS + " times. Handover locked.");
      return fail("Wrong code. Handover is now locked until the household makes a new code.");
    }
    log(s, lot, r.buyer, "Wrong handover code entered (" + lot.otpAttempts + " of " + OTP_MAX_ATTEMPTS + ").");
    return fail("Wrong code. " + (OTP_MAX_ATTEMPTS - lot.otpAttempts) + " tries left.");
  }
  const demand = getDemand(s, lot.demandId);
  const gross = lot.dealValue;
  const fee = platformFee(gross, r.buyer.plan);
  lot.fee = fee;
  lot.status = "paid";
  lot.locked = true;
  lot.paidAt = s.clock;
  demand.reservedKg = Math.max(0, demand.reservedKg - lot.reservedKg);
  demand.filledKg += lot.finalWeightKg;
  log(s, lot, r.buyer, "Handover confirmed with the code. Lot locked. Household is paid " + gross + " rupees. Buyer pays " + (gross + fee) + " rupees including a " + fee + " rupee platform fee (" + PLAN_FEE_PCT[r.buyer.plan] + "%, " + r.buyer.plan + " plan).");
  return ok({ gross: gross, fee: fee, total: gross + fee });
}

function rateUser(s, raterId, lotId, stars, comment) {
  const lot = getLot(s, lotId);
  if (!lot) return fail("Unknown lot.");
  if (lot.status !== "paid") return fail("You can rate only after the handover is complete.");
  if (raterId !== lot.ownerId && raterId !== lot.buyerId) return fail("Only the two sides of this lot can rate.");
  if (lot.ratings[raterId]) return fail("You already rated this lot.");
  const n = Number(stars);
  if (!(n >= 1 && n <= 5) || Math.floor(n) !== n) return fail("Pick 1 to 5 stars.");
  const target = getAccount(s, raterId === lot.ownerId ? lot.buyerId : lot.ownerId);
  const text = String(comment || "").trim().slice(0, 120);
  lot.ratings[raterId] = { stars: n, comment: text };
  target.rep.sum += n;
  target.rep.n += 1;
  log(s, lot, getAccount(s, raterId), "Rated " + target.name + " " + n + " of 5" + (text ? ": " + text : "."));
  return ok();
}

// ---------- requests (demand board) ----------

function postDemand(s, buyerId, input) {
  const buyer = needBuyer(s, buyerId);
  if (!buyer) return fail("Only buyer accounts can post requests.");
  const allowed = categoriesForKind(buyer.kind);
  const category = buyer.kind === "Recover" ? "*" : input.category;
  if (allowed.indexOf(category) === -1) return fail("Your kind of buyer cannot request that category.");
  const qty = Number(input.quantityKg), price = Number(input.pricePerKg);
  if (!isFinite(qty) || qty < 1 || qty > 100000) return fail("Quantity must be 1 to 100000 kg.");
  if (!isFinite(price) || price <= 0 || price > 1000) return fail("Price per kg must be above 0 and at most 1000 rupees.");
  if (!LOCALITIES[input.locality]) return fail("Pick a locality.");
  s.nextDemandId += 1;
  const d = { id: s.nextDemandId, buyerId: buyerId, route: buyer.kind, category: category, quantityKg: qty, filledKg: 0, reservedKg: 0, pricePerKg: price, locality: input.locality, isOpen: true };
  s.demands.push(d);
  return ok({ demand: d });
}

function closeDemand(s, buyerId, demandId) {
  const d = getDemand(s, demandId);
  if (!d) return fail("Unknown request.");
  if (d.buyerId !== buyerId) return fail("Only the buyer who posted this request can close it.");
  if (d.reservedKg > 0) return fail("Finish or release the active pickups first.");
  d.isOpen = false;
  return ok();
}

// Lots a buyer can see, ranked. Only the locality is shown. Free buyers see a new lot after the Plus first-look window.
function openLotsForBuyer(s, buyerId) {
  const buyer = needBuyer(s, buyerId);
  const out = { items: [], hidden: 0 };
  if (!buyer) return out;
  s.lots.forEach(function (lot) {
    if (lot.status !== "listed") return;
    const fits = s.demands.filter(function (d) { return d.buyerId === buyerId && demandFits(lot, d, buyer); });
    if (!fits.length) return;
    if (buyer.kind === "Recover" && betterUseOpen(s, lot)) return;
    if (lot.priorityUntil > s.clock && buyer.plan !== "Plus") { out.hidden += 1; return; }
    const best = fits.map(function (d) { const m = matchScore(lot, d); return { demand: d, score: m.score, km: m.km }; })
      .sort(function (x, y) { return y.score - x.score; })[0];
    out.items.push({ lot: lot, demand: best.demand, score: best.score, km: best.km });
  });
  out.items.sort(function (x, y) { return y.score - x.score; });
  return out;
}

// ---------- time (demo controls) ----------

function fastForward(s, minutes) {
  const before = s.clock;
  s.clock += minutes;
  let released = 0, autoAccepted = 0;
  s.lots.forEach(function (lot) {
    if (lot.status === "listed" && lot.priorityUntil > before && lot.priorityUntil <= s.clock) released += 1;
    if (lot.status === "weighed" && lot.weighedAt + AUTO_ACCEPT_MIN <= s.clock) {
      lot.status = "confirmed";
      log(s, lot, null, "Auto-accepted: " + (AUTO_ACCEPT_MIN / 60) + " hours passed with no answer from the household.");
      autoAccepted += 1;
    }
  });
  return { released: released, autoAccepted: autoAccepted };
}

// ---------- receipts ----------

function round(n) { return Math.round(n * 10) / 10; }

function receiptFor(s, accountId) {
  const acc = getAccount(s, accountId);
  const mine = s.lots.filter(function (l) {
    return l.status === "paid" && (acc.role === "household" ? l.ownerId === accountId : l.buyerId === accountId);
  });
  const out = { kg: 0, gross: 0, fees: 0, co2: 0, matches: mine.length, avgScore: 0, byRoute: { Reuse: 0, Repair: 0, Recycle: 0, Recover: 0 }, lots: [] };
  let scoreSum = 0;
  mine.forEach(function (l) {
    const kg = l.finalWeightKg, co2 = kg * CO2_PER_KG[l.category];
    out.kg += kg; out.gross += l.dealValue; out.fees += l.fee; out.co2 += co2;
    out.byRoute[l.route] += kg;
    scoreSum += l.finalScore;
    out.lots.push({ id: l.id, category: l.category, route: l.route, kg: kg, score: l.finalScore, gross: l.dealValue, fee: l.fee, co2: round(co2) });
  });
  out.avgScore = mine.length ? round(scoreSum / mine.length) : 0;
  out.kg = round(out.kg);
  out.co2 = round(out.co2);
  Object.keys(out.byRoute).forEach(function (k) { out.byRoute[k] = round(out.byRoute[k]); });
  return out;
}

function complianceSummary(s, accountId) {
  const acc = getAccount(s, accountId);
  const r = receiptFor(s, accountId);
  const lines = [
    "LoopRoute monthly waste summary (sample)",
    "Account: " + acc.name + ", " + acc.locality + " (" + acc.type + ")",
    "Pickups completed: " + r.matches,
    "Total diverted: " + r.kg + " kg",
    "By route: Reuse " + r.byRoute.Reuse + " kg, Repair " + r.byRoute.Repair + " kg, Recycle " + r.byRoute.Recycle + " kg, Recover " + r.byRoute.Recover + " kg",
    "Average verified quality score: " + r.avgScore + " of 5",
    "Estimated CO2e avoided: " + r.co2 + " kg (placeholder factors)",
    "Each pickup was weighed on site and confirmed with a handover code.",
    "This is a sample summary from a prototype. It is not an official compliance document."
  ];
  return lines.join("\n");
}

// ---------- demo data ----------

function must(r) { if (!r.ok) throw new Error("seed failed: " + r.error); return r; }

function seedState() {
  const s = { clock: 0, nextLotId: 0, nextDemandId: 0, nextAccountId: 100, accounts: [], lots: [], demands: [], authFails: {} };
  const EMAIL = { H1: "sneha", H2: "kiran", H3: "meera", H4: "rafiq", H5: "anita", H6: "joseph", H7: "priya", H8: "lakeview",
    B1: "deccan", B2: "greenloop", B3: "charminar", B4: "cyber", B5: "hitec", B6: "miyapur", B7: "swapclub", B8: "asha", B9: "seva",
    B10: "srisai", B11: "gadgetfix", B12: "rao", B13: "lakshmi", B14: "recovery" };
  function hh(id, name, loc, type, plan, sum, n, address) {
    s.accounts.push({ id: id, name: name, email: EMAIL[id] + "@example.com", pw: pwRecord(DEMO_PASSWORD), role: "household", locality: loc, type: type, plan: plan, rep: { sum: sum, n: n }, address: address });
  }
  function by(id, name, loc, kind, plan, heavy, sum, n) {
    s.accounts.push({ id: id, name: name, email: EMAIL[id] + "@example.com", pw: pwRecord(DEMO_PASSWORD), role: "buyer", locality: loc, kind: kind, plan: plan, heavy: heavy, rep: { sum: sum, n: n } });
  }
  hh("H1", "Sneha", "Gachibowli", "Household", "Free", 43, 9, "Flat 302, Lakeside Residency, Gachibowli");
  hh("H2", "Kiran", "Kukatpally", "Household", "Free", 18, 4, "House 12, KPHB Colony, Kukatpally");
  hh("H3", "Meera", "Madhapur", "Household", "Free", 0, 0, "Flat 5A, Sample Heights, Madhapur");
  hh("H4", "Rafiq", "LB Nagar", "Household", "Free", 0, 0, "House 7, Sample Lane, LB Nagar");
  hh("H5", "Anita", "Madhapur", "Household", "Free", 0, 0, "Flat 11, Sample Towers, Madhapur");
  hh("H6", "Joseph", "Miyapur", "Household", "Free", 0, 0, "House 3, Sample Colony, Miyapur");
  hh("H7", "Priya", "Secunderabad", "Household", "Free", 0, 0, "Flat 8, Sample Court, Secunderabad");
  hh("H8", "Lakeview Apartments", "Madhapur", "Bulk generator", "Plus", 0, 0, "Lakeview Apartments, service gate, Madhapur");
  by("B1", "Deccan Plastic Recyclers", "Kukatpally", "Recycle", "Free", false, 60, 14);
  by("B2", "GreenLoop Paper Mills", "Secunderabad", "Recycle", "Plus", true, 41, 9);
  by("B3", "Charminar Metal Traders", "LB Nagar", "Recycle", "Free", true, 0, 0);
  by("B4", "Cyber E-Cycle", "Madhapur", "Recycle", "Free", false, 0, 0);
  by("B5", "Hitec Glass Works", "Gachibowli", "Recycle", "Free", false, 0, 0);
  by("B6", "Miyapur Plastic Unit", "Miyapur", "Recycle", "Free", true, 0, 0);
  by("B7", "Student Swap Club", "Gachibowli", "Reuse", "Free", false, 0, 0);
  by("B8", "Asha Charity Store", "Secunderabad", "Reuse", "Free", false, 0, 0);
  by("B9", "Seva Clothes Bank", "LB Nagar", "Reuse", "Free", false, 0, 0);
  by("B10", "Sri Sai Appliance Repair", "Kukatpally", "Repair", "Free", false, 0, 0);
  by("B11", "Gachibowli Gadget Fix", "Gachibowli", "Repair", "Free", false, 0, 0);
  by("B12", "Rao Carpentry", "Miyapur", "Repair", "Free", false, 0, 0);
  by("B13", "Lakshmi Tailoring", "Madhapur", "Repair", "Free", false, 0, 0);
  by("B14", "Sample recovery facility", "Secunderabad", "Recover", "Free", false, 0, 0);

  function dm(buyerId, category, qty, price) {
    const b = getAccount(s, buyerId);
    must(postDemand(s, buyerId, { category: category, quantityKg: qty, pricePerKg: price, locality: b.locality }));
  }
  dm("B1", "Plastic", 200, 16);   // 1
  dm("B2", "Paper", 300, 11);     // 2
  dm("B3", "Metal", 125, 28);     // 3
  dm("B4", "E-waste", 72, 24);    // 4
  dm("B5", "Glass", 120, 4.5);    // 5
  dm("B6", "Plastic", 70, 18);    // 6
  dm("B7", "Furniture", 60, 15);  // 7
  dm("B8", "Clothes", 50, 20);    // 8
  dm("B9", "Clothes", 40, 18);    // 9
  dm("B10", "Appliance", 20, 25); // 10
  dm("B11", "Appliance", 15, 28); // 11
  dm("B12", "Furniture", 30, 14); // 12
  dm("B13", "Clothes", 20, 12);   // 13
  dm("B14", "*", 500, 3);         // 14

  const ALL = { clean: true, separated: true, dry: true, noFood: true };
  const THREE = { clean: true, separated: true, dry: true };
  const TWO = { clean: true, dry: true };

  function listed(ownerId, category, kg) {
    const o = getAccount(s, ownerId);
    return must(listLot(s, ownerId, { category: category, weightKg: kg, locality: o.locality, priority: false })).lot;
  }
  function paid(ownerId, category, kg, buyerId, demandId, finalKg, finalChecks) {
    const lot = listed(ownerId, category, kg);
    must(reserveLot(s, buyerId, lot.id, demandId, SLOTS[0]));
    must(startPickup(s, buyerId, lot.id, "Imran"));
    must(recordWeighing(s, buyerId, lot.id, { finalKg: finalKg, checks: finalChecks }));
    must(confirmWeighing(s, ownerId, lot.id));
    must(handover(s, buyerId, lot.id, lot.otp));
    return lot;
  }

  const l1 = paid("H3", "Furniture", 12, "B7", 7, 12, ALL);
  paid("H4", "Metal", 25, "B3", 3, 25, THREE);
  paid("H5", "E-waste", 8, "B4", 4, 8, THREE);
  paid("H6", "Plastic", 30, "B6", 6, 30, THREE);
  paid("H7", "Clothes", 6, "B9", 9, 6, TWO);
  const l6 = paid("H1", "Paper", 15, "B2", 2, 15, ALL);
  const l7 = paid("H8", "Paper", 120, "B2", 2, 118, THREE);
  must(rateUser(s, "H3", l1.id, 5, "Quick and fair"));
  must(rateUser(s, "B7", l1.id, 5, "Lot exactly as described"));
  must(rateUser(s, "H1", l6.id, 5, "On time"));
  must(rateUser(s, "B2", l6.id, 5, "Clean paper"));
  must(rateUser(s, "H8", l7.id, 4, "Good pickup team"));

  // a pickup already weighed, waiting for the household to accept or dispute
  const kp = listed("H2", "Paper", 40);
  must(reserveLot(s, "B2", kp.id, 2, SLOTS[1]));
  must(startPickup(s, "B2", kp.id, "Imran"));
  must(recordWeighing(s, "B2", kp.id, { finalKg: 38.5, checks: THREE }));

  // lots waiting for a buyer
  listed("H1", "Plastic", 18);
  listed("H1", "Appliance", 4);
  listed("H8", "Plastic", 150);
  return s;
}

if (typeof module !== "undefined") {
  module.exports = {
    LOCALITIES, RECYCLABLE, ITEMS, CATEGORIES, ROUTES, RATE_PER_KG, CO2_PER_KG, QUALITY_MULT, CHECKLIST,
    PLAN_FEE_PCT, HEAVY_KG, WEIGHT_TOLERANCE, OTP_MAX_ATTEMPTS, AUTO_ACCEPT_MIN, PRIORITY_MIN, MAX_KG, SLOTS, ACTIVE,
    distanceKm, qualityScore, normalizeChecks, estimateRange, routesOpenTo, betterUseOpen, effectiveKg, effectiveScore, dealValue, platformFee,
    categoriesForKind, demandRemaining, demandOpen, demandFits, matchScore, getAccount, getLot, getDemand, avgRating,
    canSeeAddress, viewLot, sha256, DEMO_PASSWORD, PASSWORD_MIN, LOGIN_MAX_FAILS, LOGIN_LOCK_MIN, logIn, passwordProblem, signUp, setPlan, listLot, withdrawLot, reserveLot, startPickup, recordWeighing, confirmWeighing,
    disputeWeighing, releaseLot, regenerateOtp, handover, rateUser, postDemand, closeDemand, openLotsForBuyer, fastForward,
    receiptFor, complianceSummary, seedState
  };
}
