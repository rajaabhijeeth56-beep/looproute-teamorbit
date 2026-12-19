// LoopRoute rules in pure Dart. No Serverpod imports, so they are easy to test.
//
// These mirror logic.js in the browser prototype. The server is the single
// source of truth for money: a client can ask for numbers but never set them.
// The household never declares quality. Only the buyer's agent records the four
// checks at the door, and those checks set the score and the price.
//
// Placeholders: rates, CO2 factors, quality factors and fee percentages are
// demo numbers, not real market data.

const List<String> recyclable = ['Paper', 'Plastic', 'Metal', 'E-waste', 'Glass'];
const List<String> reusable = ['Furniture', 'Appliance', 'Clothes'];
const List<String> categories = [...recyclable, ...reusable];
const List<String> routes = ['Reuse', 'Repair', 'Recycle', 'Recover'];

/// The four checks the buyer's agent makes at the door.
const Map<String, String> checklist = {
  'clean': 'Clean, no residue',
  'separated': 'Separated by material',
  'dry': 'Dry, not wet or soiled',
  'noFood': 'No food waste mixed in',
};

/// Rupees per kg for a score-4 lot (illustrative).
const Map<String, int> ratePerKg = {
  'Paper': 12,
  'Plastic': 18,
  'Metal': 30,
  'E-waste': 25,
  'Glass': 4,
  'Furniture': 20,
  'Appliance': 35,
  'Clothes': 25,
};

/// Kg of CO2e avoided per kg diverted (assumptions, not certified factors).
const Map<String, double> co2PerKg = {
  'Paper': 1.0,
  'Plastic': 1.5,
  'Metal': 2.5,
  'E-waste': 2.0,
  'Glass': 0.3,
  'Furniture': 1.2,
  'Appliance': 2.0,
  'Clothes': 2.0,
};

/// Price multiplier by score. Score 1 pays half, score 5 pays 1.15 times.
const Map<int, double> qualityFactor = {
  1: 0.5,
  2: 0.7,
  3: 0.85,
  4: 1.0,
  5: 1.15,
};

/// Platform fee in percent of the deal value, paid by the buyer on top.
const Map<String, int> planFeePct = {'Free': 5, 'Plus': 3};

const int heavyKg = 100;
const double minKg = 0.1;
const double maxKg = 5000;
const double weightTolerance = 0.25;
const int otpMaxAttempts = 3;

/// Rounds the way JavaScript's Math.round does (halves go up), so the server
/// and the browser prototype agree on every rupee.
int jsRound(double x) => (x + 0.5).floor();

double round1(double n) => jsRound(n * 10) / 10;

/// A price range in whole rupees.
class PriceRange {
  const PriceRange(this.low, this.high);

  final int low;
  final int high;
}

/// Score is 1 plus the number of checks that pass, so 1 to 5.
int qualityScore({
  required bool clean,
  required bool separated,
  required bool dry,
  required bool noFood,
}) {
  final passed = [clean, separated, dry, noFood].where((c) => c).length;
  return 1 + passed;
}

/// Before the agent's checks nobody knows the score, so the app can only show a
/// range: weight times rate times the lowest and the highest quality factor.
PriceRange estimateRange(String category, double kg, {double? rate}) {
  final r = rate ?? ratePerKg[category]!.toDouble();
  return PriceRange(
    jsRound(kg * r * qualityFactor[1]!),
    jsRound(kg * r * qualityFactor[5]!),
  );
}

/// Material that each buyer kind can take. Recovery is the last resort, so it
/// takes anything but is never listed as an open route.
List<String> categoriesForKind(String kind) {
  if (kind == 'Recycle') {
    return List.of(recyclable);
  }
  if (kind == 'Recover') {
    return ['*'];
  }
  return [...reusable, 'E-waste'];
}

/// Buyer kinds that could take a lot of this material.
List<String> routesOpenTo(String category) {
  return ['Reuse', 'Repair', 'Recycle']
      .where((r) => categoriesForKind(r).contains(category))
      .toList();
}

/// Final deal value in rupees: verified kg times the buyer's price per kg for a
/// score-4 lot, times the quality factor for the score the agent recorded.
int dealValue(double finalKg, double pricePerKg, int score) {
  return jsRound(finalKg * pricePerKg * qualityFactor[score]!);
}

/// Platform fee in rupees. Unknown plans are charged as Free.
int platformFee(int gross, String plan) {
  final pct = planFeePct[plan] ?? planFeePct['Free']!;
  return jsRound(gross * pct / 100);
}

bool _validKg(double kg) => kg.isFinite && kg >= minKg && kg <= maxKg;

Map<String, Object?> _fail(String error) => {'ok': false, 'error': error};

/// Published rate card and rules, so any client can show them.
Map<String, Object?> rateCard() {
  return {
    'ok': true,
    'categories': categories,
    'ratePerKgAtScore4': ratePerKg,
    'qualityFactor': qualityFactor.map((k, v) => MapEntry(k.toString(), v)),
    'checks': checklist,
    'planFeePct': planFeePct,
    'heavyLotKg': heavyKg,
    'weightTolerance': weightTolerance,
    'rule': 'Households never declare quality. The buyer agent weighs the lot '
        'and records four checks at the door. Score is 1 plus the checks that '
        'pass. Price = verified kg x buyer rate x quality factor.',
  };
}

/// What a household sees before any check: a price range, not a promise.
Map<String, Object?> estimate(String category, double kg) {
  if (!categories.contains(category)) {
    return _fail('Unknown material.');
  }
  if (!_validKg(kg)) {
    return _fail('Enter an estimated weight between 0.1 and 5000 kg.');
  }
  final range = estimateRange(category, kg);
  return {
    'ok': true,
    'category': category,
    'kg': kg,
    'low': range.low,
    'high': range.high,
    'routesOpen': routesOpenTo(category),
    'needsHeavyBuyer': kg > heavyKg,
  };
}

/// The result of the weighing at the door. The only quality input is the four
/// checks the buyer's agent made. Nothing the household sends can change it.
Map<String, Object?> settle({
  required String category,
  required double estimateKg,
  required double finalKg,
  required double pricePerKg,
  required String plan,
  required bool clean,
  required bool separated,
  required bool dry,
  required bool noFood,
  bool heavyCapable = false,
}) {
  if (!categories.contains(category)) {
    return _fail('Unknown material.');
  }
  if (!_validKg(estimateKg)) {
    return _fail('Enter an estimated weight between 0.1 and 5000 kg.');
  }
  if (!_validKg(finalKg)) {
    return _fail('Enter the scale reading between 0.1 and 5000 kg.');
  }
  if (!pricePerKg.isFinite || pricePerKg <= 0) {
    return _fail('The buyer price per kg must be above zero.');
  }
  if (finalKg > heavyKg && !heavyCapable) {
    return _fail('Lots over $heavyKg kg need a buyer with heavy-lot capacity.');
  }
  final kg = round1(finalKg);
  final score = qualityScore(
    clean: clean,
    separated: separated,
    dry: dry,
    noFood: noFood,
  );
  final value = dealValue(kg, pricePerKg, score);
  final fee = platformFee(value, plan);
  final diffPct = jsRound((kg - estimateKg) / estimateKg * 100);
  return {
    'ok': true,
    'category': category,
    'finalKg': kg,
    'score': score,
    'factor': qualityFactor[score],
    'dealValue': value,
    'fee': fee,
    'buyerPays': value + fee,
    'co2Kg': round1(kg * co2PerKg[category]!),
    'weightDiffPct': diffPct,
    'weightFlag': diffPct.abs() > weightTolerance * 100,
  };
}
