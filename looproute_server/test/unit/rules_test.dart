import 'dart:convert';
import 'dart:io';

import 'package:looproute_server/src/looproute/rules.dart';
import 'package:test/test.dart';

// Run from the looproute_server folder:  dart test test/unit/rules_test.dart
//
// golden_rules.json was generated from logic.js, the browser prototype. The
// last group checks that this Dart code gives the same numbers for every case.

void main() {
  group('quality score', () {
    test('is 1 plus the checks that pass', () {
      expect(
        qualityScore(clean: false, separated: false, dry: false, noFood: false),
        1,
      );
      expect(
        qualityScore(clean: true, separated: false, dry: false, noFood: false),
        2,
      );
      expect(
        qualityScore(clean: true, separated: true, dry: true, noFood: true),
        5,
      );
    });
  });

  group('price range before the check', () {
    test('runs from score 1 to score 5', () {
      final r = estimateRange('Plastic', 12);
      expect(r.low, 108);
      expect(r.high, 248);
    });

    test('rejects an unknown material and a silly weight', () {
      expect(estimate('Gold', 5)['ok'], false);
      expect(estimate('Plastic', 0)['ok'], false);
      expect(estimate('Plastic', 6000)['ok'], false);
    });

    test('plastic is only open to recycling, furniture to reuse and repair', () {
      expect(routesOpenTo('Plastic'), ['Recycle']);
      expect(routesOpenTo('Furniture'), ['Reuse', 'Repair']);
    });
  });

  group('settling a weighing', () {
    Map<String, Object?> plastic({
      required bool clean,
      required bool separated,
      required bool dry,
      required bool noFood,
    }) {
      return settle(
        category: 'Plastic',
        estimateKg: 12,
        finalKg: 11.4,
        pricePerKg: 16,
        plan: 'Free',
        clean: clean,
        separated: separated,
        dry: dry,
        noFood: noFood,
      );
    }

    test('four passed checks give score 5 and the demo receipt numbers', () {
      final out = plastic(clean: true, separated: true, dry: true, noFood: true);
      expect(out['ok'], true);
      expect(out['score'], 5);
      expect(out['dealValue'], 210);
      expect(out['fee'], 11);
      expect(out['buyerPays'], 221);
      expect(out['weightDiffPct'], -5);
    });

    test('no passed checks give score 1 and half the price', () {
      final out = plastic(
        clean: false,
        separated: false,
        dry: false,
        noFood: false,
      );
      expect(out['score'], 1);
      expect(out['dealValue'], 91);
    });

    test('a heavy lot needs a buyer with heavy-lot capacity', () {
      final out = settle(
        category: 'Plastic',
        estimateKg: 140,
        finalKg: 150,
        pricePerKg: 16,
        plan: 'Plus',
        clean: true,
        separated: true,
        dry: true,
        noFood: true,
      );
      expect(out['ok'], false);
    });
  });

  group('matches the browser prototype', () {
    final golden =
        jsonDecode(File('test/unit/golden_rules.json').readAsStringSync())
            as Map<String, dynamic>;

    test('price ranges and open routes', () {
      for (final raw in golden['estimate'] as List<dynamic>) {
        final c = raw as Map<String, dynamic>;
        final got = estimate(c['category'] as String, (c['kg'] as num).toDouble());
        final label = '${c['category']} ${c['kg']} kg';
        expect(got['low'], c['low'], reason: label);
        expect(got['high'], c['high'], reason: label);
        expect(got['routesOpen'], c['routesOpen'], reason: label);
      }
    });

    test('score, deal value, fee, CO2 and weight flag', () {
      for (final raw in golden['settle'] as List<dynamic>) {
        final c = raw as Map<String, dynamic>;
        final i = c['in'] as Map<String, dynamic>;
        final want = c['out'] as Map<String, dynamic>;
        final checks = i['checks'] as Map<String, dynamic>;
        final got = settle(
          category: i['category'] as String,
          estimateKg: (i['estimateKg'] as num).toDouble(),
          finalKg: (i['finalKg'] as num).toDouble(),
          pricePerKg: (i['pricePerKg'] as num).toDouble(),
          plan: i['plan'] as String,
          clean: checks['clean'] as bool,
          separated: checks['separated'] as bool,
          dry: checks['dry'] as bool,
          noFood: checks['noFood'] as bool,
          heavyCapable: i['heavyCapable'] as bool,
        );
        final label = jsonEncode(i);
        expect(got['ok'], want['ok'], reason: label);
        if (want['ok'] == true) {
          for (final key in [
            'finalKg',
            'score',
            'factor',
            'dealValue',
            'fee',
            'buyerPays',
            'co2Kg',
            'weightDiffPct',
            'weightFlag',
          ]) {
            expect(got[key], want[key], reason: '$key for $label');
          }
        }
      }
    });
  });
}
