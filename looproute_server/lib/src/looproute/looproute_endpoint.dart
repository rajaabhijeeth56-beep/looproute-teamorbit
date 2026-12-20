import 'dart:convert';

import 'package:serverpod/serverpod.dart';

import '../generated/protocol.dart';
import 'rules.dart' as rules;

// LoopRoute rules, served from the Serverpod backend. Clients reach this as
// `client.looproute` after running `serverpod generate`.
//
// Every method returns a JSON string so the answer has the same shape for the
// Flutter app, the web prototype and a plain HTTP call.
//
// The pricing methods (rateCard, estimate, settle) keep no data: they only
// compute from the numbers sent in. getState and putState store the shared
// prototype data (accounts, lots, requests) in the `loop_state` table, so the
// page works across devices and survives a reload. This is a prototype store:
// anyone who can call the API can read it. The production version moves each
// rule behind Serverpod sign-in and server-side checks.

/// LoopRoute pricing, quality score, fees and CO2 rules.
class LooprouteEndpoint extends Endpoint {
  /// The published rate card: materials, rates, quality factors, fees.
  Future<String> rateCard(Session session) async {
    return jsonEncode(rules.rateCard());
  }

  /// The price range a household sees before any check is made.
  Future<String> estimate(Session session, String category, double kg) async {
    return jsonEncode(rules.estimate(category, kg));
  }

  /// The result of the weighing at the door. The four booleans are the checks
  /// the buyer's agent made. A household cannot send or change them.
  Future<String> settle(
    Session session,
    String category,
    double estimateKg,
    double finalKg,
    double pricePerKg,
    String plan,
    bool clean,
    bool separated,
    bool dry,
    bool noFood,
    bool heavyCapable,
  ) async {
    return jsonEncode(
      rules.settle(
        category: category,
        estimateKg: estimateKg,
        finalKg: finalKg,
        pricePerKg: pricePerKg,
        plan: plan,
        clean: clean,
        separated: separated,
        dry: dry,
        noFood: noFood,
        heavyCapable: heavyCapable,
      ),
    );
  }

  static const _room = 'main';
  // The API accepts bodies up to 512 KB, so keep the shared state well below.
  static const _maxStateChars = 400000;

  /// The shared data and the version it was saved at. Before the first save
  /// the answer is version 0 with a null state.
  Future<String> getState(Session session) async {
    final row = await LoopState.db.findFirstRow(
      session,
      where: (t) => t.room.equals(_room),
    );
    if (row == null) return '{"ok":true,"version":0,"state":null}';
    // The payload was checked as JSON when it was saved, so it is embedded as is.
    return '{"ok":true,"version":${row.version},"state":${row.payload}}';
  }

  /// Saves the shared data. [expectedVersion] is the version this change was
  /// based on (0 for the very first save). If someone else saved in between,
  /// nothing is written and the answer says `conflict`, so the caller reloads
  /// and tries again.
  Future<String> putState(
    Session session,
    int expectedVersion,
    String stateJson,
  ) async {
    if (stateJson.length > _maxStateChars) {
      return jsonEncode({'ok': false, 'error': 'The shared data is too large.'});
    }
    Object? decoded;
    try {
      decoded = jsonDecode(stateJson);
    } catch (_) {
      decoded = null;
    }
    if (decoded is! Map ||
        decoded['accounts'] is! List ||
        decoded['lots'] is! List ||
        decoded['demands'] is! List) {
      return jsonEncode({'ok': false, 'error': 'That is not LoopRoute data.'});
    }

    final now = DateTime.now().toUtc();
    if (expectedVersion == 0) {
      try {
        await LoopState.db.insertRow(
          session,
          LoopState(
            room: _room,
            version: 1,
            payload: stateJson,
            updatedAt: now,
          ),
        );
        return '{"ok":true,"version":1}';
      } catch (_) {
        // Another device saved the first version a moment earlier.
        return _conflict(session);
      }
    }

    // One atomic statement: the row is only changed while it still has the
    // version the caller started from.
    final updated = await LoopState.db.updateWhere(
      session,
      columnValues: (t) => [
        t.version(expectedVersion + 1),
        t.payload(stateJson),
        t.updatedAt(now),
      ],
      where: (t) => t.room.equals(_room) & t.version.equals(expectedVersion),
    );
    if (updated.isEmpty) return _conflict(session);
    return '{"ok":true,"version":${updated.first.version}}';
  }

  Future<String> _conflict(Session session) async {
    final row = await LoopState.db.findFirstRow(
      session,
      where: (t) => t.room.equals(_room),
    );
    return '{"ok":false,"conflict":true,"version":${row?.version ?? 0}}';
  }
}
