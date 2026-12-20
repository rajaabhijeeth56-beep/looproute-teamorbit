/* AUTOMATICALLY GENERATED CODE DO NOT MODIFY */
/*   To generate run: "serverpod generate"    */

// ignore_for_file: implementation_imports
// ignore_for_file: library_private_types_in_public_api
// ignore_for_file: non_constant_identifier_names
// ignore_for_file: public_member_api_docs
// ignore_for_file: type_literal_in_constant_pattern
// ignore_for_file: use_super_parameters
// ignore_for_file: invalid_use_of_internal_member

// ignore_for_file: no_leading_underscores_for_library_prefixes
import 'package:serverpod_client/serverpod_client.dart' as _isc;

/// The shared LoopRoute data (accounts, lots, requests) kept in the database,
/// so every phone or laptop that opens the app sees the same thing.
/// One row per room. The web app uses the room "main".
abstract class LoopState
    implements _isc.SerializableModel, _isc.ProtocolSerialization {
  LoopState._({
    this.id,
    required this.room,
    required this.version,
    required this.payload,
    required this.updatedAt,
  });

  factory LoopState({
    int? id,
    required String room,
    required int version,
    required String payload,
    required DateTime updatedAt,
  }) = _LoopStateImpl;

  factory LoopState.fromJson(Map<String, dynamic> jsonSerialization) {
    return LoopState(
      id: jsonSerialization['id'] as int?,
      room: jsonSerialization['room'] as String,
      version: jsonSerialization['version'] as int,
      payload: jsonSerialization['payload'] as String,
      updatedAt: _isc.DateTimeJsonExtension.fromJson(
        jsonSerialization['updatedAt'],
      ),
    );
  }

  /// The database id, set if the object has been inserted into the
  /// database or if it has been fetched from the database. Otherwise,
  /// the id will be null.
  int? id;

  /// Which shared workspace this row belongs to.
  String room;

  /// Goes up by one on every save. A save only works if it names the version
  /// it was based on, so two devices cannot overwrite each other by accident.
  int version;

  /// The whole shared state as JSON text.
  String payload;

  /// When the row was last saved (UTC).
  DateTime updatedAt;

  /// Returns a shallow copy of this [LoopState]
  /// with some or all fields replaced by the given arguments.
  @_isc.useResult
  LoopState copyWith({
    int? id,
    String? room,
    int? version,
    String? payload,
    DateTime? updatedAt,
  });
  @override
  Map<String, dynamic> toJson() {
    return {
      '__className__': 'LoopState',
      if (id != null) 'id': id,
      'room': room,
      'version': version,
      'payload': payload,
      'updatedAt': updatedAt.toJson(),
    };
  }

  @override
  Map<String, dynamic> toJsonForProtocol() {
    return {
      '__className__': 'LoopState',
      if (id != null) 'id': id,
      'room': room,
      'version': version,
      'payload': payload,
      'updatedAt': updatedAt.toJson(),
    };
  }

  @override
  String toString() {
    return _isc.SerializationManager.encode(this);
  }
}

class _Undefined {}

class _LoopStateImpl extends LoopState {
  _LoopStateImpl({
    int? id,
    required String room,
    required int version,
    required String payload,
    required DateTime updatedAt,
  }) : super._(
         id: id,
         room: room,
         version: version,
         payload: payload,
         updatedAt: updatedAt,
       );

  /// Returns a shallow copy of this [LoopState]
  /// with some or all fields replaced by the given arguments.
  @_isc.useResult
  @override
  LoopState copyWith({
    Object? id = _Undefined,
    String? room,
    int? version,
    String? payload,
    DateTime? updatedAt,
  }) {
    return LoopState(
      id: id is int? ? id : this.id,
      room: room ?? this.room,
      version: version ?? this.version,
      payload: payload ?? this.payload,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }
}
