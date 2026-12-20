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
import 'dart:async' as _ida;
import 'package:serverpod/serverpod.dart' as _is;

/// The shared LoopRoute data (accounts, lots, requests) kept in the database,
/// so every phone or laptop that opens the app sees the same thing.
/// One row per room. The web app uses the room "main".
abstract class LoopState
    implements _is.TableRow<int?>, _is.ProtocolSerialization {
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
      updatedAt: _is.DateTimeJsonExtension.fromJson(
        jsonSerialization['updatedAt'],
      ),
    );
  }

  static final t = LoopStateTable();

  static const db = LoopStateRepository._();

  @override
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

  @override
  _is.Table<int?> get table => t;

  /// Returns a shallow copy of this [LoopState]
  /// with some or all fields replaced by the given arguments.
  @_is.useResult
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

  static LoopStateInclude include() {
    return LoopStateInclude._();
  }

  static LoopStateIncludeList includeList({
    _is.WhereExpressionBuilder<LoopStateTable>? where,
    int? limit,
    int? offset,
    _is.OrderByBuilder<LoopStateTable>? orderBy,
    _is.OrderByListBuilder<LoopStateTable>? orderByList,
    LoopStateInclude? include,
  }) {
    return LoopStateIncludeList._(
      where: where,
      limit: limit,
      offset: offset,
      orderBy: orderBy?.call(LoopState.t),
      orderByList: orderByList?.call(LoopState.t),
      include: include,
    );
  }

  @override
  String toString() {
    return _is.SerializationManager.encode(this);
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
  @_is.useResult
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

class LoopStateUpdateTable extends _is.UpdateTable<LoopStateTable> {
  LoopStateUpdateTable(super.table);

  _is.ColumnValue<String, String> room(String value) => _is.ColumnValue(
    table.room,
    value,
  );

  _is.ColumnValue<int, int> version(int value) => _is.ColumnValue(
    table.version,
    value,
  );

  _is.ColumnValue<String, String> payload(String value) => _is.ColumnValue(
    table.payload,
    value,
  );

  _is.ColumnValue<DateTime, DateTime> updatedAt(DateTime value) =>
      _is.ColumnValue(
        table.updatedAt,
        value,
      );
}

class LoopStateTable extends _is.Table<int?> {
  LoopStateTable({super.tableRelation}) : super(tableName: 'loop_state') {
    updateTable = LoopStateUpdateTable(this);
    room = _is.ColumnString(
      'room',
      this,
    );
    version = _is.ColumnInt(
      'version',
      this,
    );
    payload = _is.ColumnString(
      'payload',
      this,
    );
    updatedAt = _is.ColumnDateTime(
      'updatedAt',
      this,
    );
  }

  late final LoopStateUpdateTable updateTable;

  /// Which shared workspace this row belongs to.
  late final _is.ColumnString room;

  /// Goes up by one on every save. A save only works if it names the version
  /// it was based on, so two devices cannot overwrite each other by accident.
  late final _is.ColumnInt version;

  /// The whole shared state as JSON text.
  late final _is.ColumnString payload;

  /// When the row was last saved (UTC).
  late final _is.ColumnDateTime updatedAt;

  @override
  List<_is.Column> get columns => [
    id,
    room,
    version,
    payload,
    updatedAt,
  ];
}

class LoopStateInclude extends _is.IncludeObject {
  LoopStateInclude._();

  @override
  Map<String, _is.Include?> get includes => {};

  @override
  _is.Table<int?> get table => LoopState.t;
}

class LoopStateIncludeList extends _is.IncludeList {
  LoopStateIncludeList._({
    _is.WhereExpressionBuilder<LoopStateTable>? where,
    super.limit,
    super.offset,
    super.orderBy,
    super.orderByList,
    super.include,
  }) {
    super.where = where?.call(LoopState.t);
  }

  @override
  Map<String, _is.Include?> get includes => include?.includes ?? {};

  @override
  _is.Table<int?> get table => LoopState.t;
}

class LoopStateRepository {
  const LoopStateRepository._();

  /// Returns a list of [LoopState]s matching the given query parameters.
  ///
  /// Use [where] to specify which items to include in the return value.
  /// If none is specified, all items will be returned.
  ///
  /// To specify the order of the items use [orderBy] or [orderByList]
  /// when sorting by multiple columns.
  ///
  /// The maximum number of items can be set by [limit]. If no limit is set,
  /// all items matching the query will be returned.
  ///
  /// [offset] defines how many items to skip, after which [limit] (or all)
  /// items are read from the database.
  ///
  /// ```dart
  /// var persons = await Persons.db.find(
  ///   session,
  ///   where: (t) => t.lastName.equals('Jones'),
  ///   orderBy: (t) => t.firstName,
  ///   limit: 100,
  /// );
  /// ```
  Future<List<LoopState>> find(
    _is.DatabaseSession session, {
    _is.WhereExpressionBuilder<LoopStateTable>? where,
    int? limit,
    int? offset,
    _is.OrderByBuilder<LoopStateTable>? orderBy,
    _is.OrderByListBuilder<LoopStateTable>? orderByList,
    _is.Transaction? transaction,
    _is.LockMode? lockMode,
    _is.LockBehavior? lockBehavior,
  }) async {
    return session.db.find<LoopState>(
      where: where?.call(LoopState.t),
      orderBy: orderBy?.call(LoopState.t),
      orderByList: orderByList?.call(LoopState.t),
      limit: limit,
      offset: offset,
      transaction: transaction,
      lockMode: lockMode,
      lockBehavior: lockBehavior,
    );
  }

  /// Emits [LoopState]s matching the given query parameters every time the
  /// source tables are modified.
  ///
  /// Use [where] to specify which items to include in the return value.
  /// If none is specified, all items will be returned.
  ///
  /// To specify the order of the items use [orderBy] or [orderByList]
  /// when sorting by multiple columns.
  ///
  /// The maximum number of items can be set by [limit]. If no limit is set,
  /// all items matching the query will be returned.
  ///
  /// [offset] defines how many items to skip, after which [limit] (or all)
  /// items are read from the database.
  ///
  /// Use [throttle] to specify the minimum interval between queries. It can
  /// also be set to `null`, in which case the stream will only be throttled
  /// when its subscription is paused.
  ///
  /// Source tables are collected from the queried table, [where], [orderBy],
  /// [orderByList], and the [include] graph. [alsoTriggerOnTables] is added
  /// to that set. Pass [Table] instances such as `LoopState.t`.
  ///
  /// Raw [Expression] SQL is not inspected. Tables referenced only in raw
  /// SQL must be passed via [alsoTriggerOnTables].
  ///
  /// The stream always reads committed state and never joins an ambient
  /// [Transaction]. Emissions for a write fire after that write commits.
  ///
  /// Currently only supported on SQLite. Calling this method on PostgreSQL
  /// throws an [UnsupportedError].
  ///
  /// ```dart
  /// var subscription = Persons.db.watch(
  ///   session,
  ///   where: (t) => t.lastName.equals('Jones'),
  ///   orderBy: (t) => t.firstName,
  ///   limit: 100,
  /// ).listen((persons) {
  ///   // Handle the latest matching rows.
  /// });
  /// ```
  _ida.Stream<List<LoopState>> watch(
    _is.DatabaseSession session, {
    _is.WhereExpressionBuilder<LoopStateTable>? where,
    int? limit,
    int? offset,
    _is.OrderByBuilder<LoopStateTable>? orderBy,
    _is.OrderByListBuilder<LoopStateTable>? orderByList,
    Duration? throttle = const Duration(milliseconds: 30),
    Iterable<_is.Table>? alsoTriggerOnTables,
  }) {
    return session.db.watch<LoopState>(
      where: where?.call(LoopState.t),
      orderBy: orderBy?.call(LoopState.t),
      orderByList: orderByList?.call(LoopState.t),
      limit: limit,
      offset: offset,
      throttle: throttle,
      alsoTriggerOnTables: alsoTriggerOnTables,
    );
  }

  /// Returns the first matching [LoopState] matching the given query parameters.
  ///
  /// Use [where] to specify which items to include in the return value.
  /// If none is specified, all items will be returned.
  ///
  /// To specify the order use [orderBy] or [orderByList]
  /// when sorting by multiple columns.
  ///
  /// [offset] defines how many items to skip, after which the next one will be picked.
  ///
  /// ```dart
  /// var youngestPerson = await Persons.db.findFirstRow(
  ///   session,
  ///   where: (t) => t.lastName.equals('Jones'),
  ///   orderBy: (t) => t.age,
  /// );
  /// ```
  Future<LoopState?> findFirstRow(
    _is.DatabaseSession session, {
    _is.WhereExpressionBuilder<LoopStateTable>? where,
    int? offset,
    _is.OrderByBuilder<LoopStateTable>? orderBy,
    _is.OrderByListBuilder<LoopStateTable>? orderByList,
    _is.Transaction? transaction,
    _is.LockMode? lockMode,
    _is.LockBehavior? lockBehavior,
  }) async {
    return session.db.findFirstRow<LoopState>(
      where: where?.call(LoopState.t),
      orderBy: orderBy?.call(LoopState.t),
      orderByList: orderByList?.call(LoopState.t),
      offset: offset,
      transaction: transaction,
      lockMode: lockMode,
      lockBehavior: lockBehavior,
    );
  }

  /// Finds a single [LoopState] by its [id] or null if no such row exists.
  Future<LoopState?> findById(
    _is.DatabaseSession session,
    int id, {
    _is.Transaction? transaction,
    _is.LockMode? lockMode,
    _is.LockBehavior? lockBehavior,
  }) async {
    return session.db.findById<LoopState>(
      id,
      transaction: transaction,
      lockMode: lockMode,
      lockBehavior: lockBehavior,
    );
  }

  /// Inserts all [LoopState]s in the list and returns the inserted rows.
  ///
  /// The returned [LoopState]s will have their `id` fields set.
  ///
  /// This is an atomic operation, meaning that if one of the rows fails to
  /// insert, none of the rows will be inserted.
  ///
  /// If [ignoreConflicts] is set to `true`, rows that conflict with existing
  /// rows are silently skipped, and only the successfully inserted rows are
  /// returned.
  ///
  /// If [noReturn] is set to `true`, the inserted rows are not read back from
  /// the database and an empty list is returned. This avoids the overhead of
  /// transferring and deserializing the rows when the result is not needed.
  Future<List<LoopState>> insert(
    _is.DatabaseSession session,
    List<LoopState> rows, {
    _is.Transaction? transaction,
    bool ignoreConflicts = false,
    bool noReturn = false,
  }) async {
    return session.db.insert<LoopState>(
      rows,
      transaction: transaction,
      ignoreConflicts: ignoreConflicts,
      noReturn: noReturn,
    );
  }

  /// Inserts a single [LoopState] and returns the inserted row.
  ///
  /// The returned [LoopState] will have its `id` field set.
  Future<LoopState> insertRow(
    _is.DatabaseSession session,
    LoopState row, {
    _is.Transaction? transaction,
  }) async {
    return session.db.insertRow<LoopState>(
      row,
      transaction: transaction,
    );
  }

  /// Upserts all [LoopState]s in the list and returns the resulting rows.
  ///
  /// If a row conflicts on the given [conflictColumns], the existing row is
  /// updated with the new values. Otherwise, a new row is inserted.
  ///
  /// If [updateColumns] is provided, only those columns will be updated on
  /// conflict. If null, all non-conflict, non-id columns are updated.
  ///
  /// If [updateWhere] is provided, the update only applies to rows matching the
  /// given expression. Conflicting rows that don't match are skipped and not
  /// returned, so the resulting list may be shorter than [rows].
  ///
  /// The returned [LoopState]s will have their `id` fields set.
  ///
  /// This is an atomic operation, meaning that if one of the rows fails,
  /// none of the rows will be affected.
  ///
  /// If [noReturn] is set to `true`, the resulting rows are not read back from
  /// the database and an empty list is returned. This avoids the overhead of
  /// transferring and deserializing the rows when the result is not needed.
  Future<List<LoopState>> upsert(
    _is.DatabaseSession session,
    List<LoopState> rows, {
    required _is.ColumnSelections<LoopStateTable> conflictColumns,
    _is.ColumnSelections<LoopStateTable>? updateColumns,
    _is.WhereExpressionBuilder<LoopStateTable>? updateWhere,
    _is.Transaction? transaction,
    bool noReturn = false,
  }) async {
    return session.db.upsert<LoopState>(
      rows,
      conflictColumns: conflictColumns(LoopState.t),
      updateColumns: updateColumns?.call(LoopState.t),
      updateWhere: updateWhere?.call(LoopState.t),
      transaction: transaction,
      noReturn: noReturn,
    );
  }

  /// Upserts a single [LoopState] and returns the resulting row.
  ///
  /// If the row conflicts on the given [conflictColumns], the existing row is
  /// updated. Otherwise, a new row is inserted.
  ///
  /// If [updateColumns] is provided, only those columns will be updated on
  /// conflict. If null, all non-conflict, non-id columns are updated.
  ///
  /// If [updateWhere] is provided, the update only applies when the existing
  /// row matches the expression. Returns `null` if no row was affected — for
  /// example when [updateWhere] does not match the conflicting row.
  ///
  /// The returned [LoopState] will have its `id` field set.
  Future<LoopState?> upsertRow(
    _is.DatabaseSession session,
    LoopState row, {
    required _is.ColumnSelections<LoopStateTable> conflictColumns,
    _is.ColumnSelections<LoopStateTable>? updateColumns,
    _is.WhereExpressionBuilder<LoopStateTable>? updateWhere,
    _is.Transaction? transaction,
  }) async {
    return session.db.upsertRow<LoopState>(
      row,
      conflictColumns: conflictColumns(LoopState.t),
      updateColumns: updateColumns?.call(LoopState.t),
      updateWhere: updateWhere?.call(LoopState.t),
      transaction: transaction,
    );
  }

  /// Updates all [LoopState]s in the list and returns the updated rows. If
  /// [columns] is provided, only those columns will be updated. Defaults to
  /// all columns.
  /// This is an atomic operation, meaning that if one of the rows fails to
  /// update, none of the rows will be updated.
  ///
  /// If [noReturn] is set to `true`, the updated rows are not read back from
  /// the database and an empty list is returned. This avoids the overhead of
  /// transferring and deserializing the rows when the result is not needed.
  Future<List<LoopState>> update(
    _is.DatabaseSession session,
    List<LoopState> rows, {
    _is.ColumnSelections<LoopStateTable>? columns,
    _is.Transaction? transaction,
    bool noReturn = false,
  }) async {
    return session.db.update<LoopState>(
      rows,
      columns: columns?.call(LoopState.t),
      transaction: transaction,
      noReturn: noReturn,
    );
  }

  /// Updates a single [LoopState]. The row needs to have its id set.
  /// Optionally, a list of [columns] can be provided to only update those
  /// columns. Defaults to all columns.
  Future<LoopState> updateRow(
    _is.DatabaseSession session,
    LoopState row, {
    _is.ColumnSelections<LoopStateTable>? columns,
    _is.Transaction? transaction,
  }) async {
    return session.db.updateRow<LoopState>(
      row,
      columns: columns?.call(LoopState.t),
      transaction: transaction,
    );
  }

  /// Updates a single [LoopState] by its [id] with the specified [columnValues].
  /// Returns the updated row or null if no row with the given id exists.
  Future<LoopState?> updateById(
    _is.DatabaseSession session,
    int id, {
    required _is.ColumnValueListBuilder<LoopStateUpdateTable> columnValues,
    _is.Transaction? transaction,
  }) async {
    return session.db.updateById<LoopState>(
      id,
      columnValues: columnValues(LoopState.t.updateTable),
      transaction: transaction,
    );
  }

  /// Updates all [LoopState]s matching the [where] expression with the specified [columnValues].
  /// Returns the list of updated rows.
  ///
  /// If [noReturn] is set to `true`, the updated rows are not read back from
  /// the database and an empty list is returned. This avoids the overhead of
  /// transferring and deserializing the rows when the result is not needed.
  Future<List<LoopState>> updateWhere(
    _is.DatabaseSession session, {
    required _is.ColumnValueListBuilder<LoopStateUpdateTable> columnValues,
    required _is.WhereExpressionBuilder<LoopStateTable> where,
    int? limit,
    int? offset,
    _is.OrderByBuilder<LoopStateTable>? orderBy,
    _is.OrderByListBuilder<LoopStateTable>? orderByList,
    _is.Transaction? transaction,
    bool noReturn = false,
  }) async {
    return session.db.updateWhere<LoopState>(
      columnValues: columnValues(LoopState.t.updateTable),
      where: where(LoopState.t),
      limit: limit,
      offset: offset,
      orderBy: orderBy?.call(LoopState.t),
      orderByList: orderByList?.call(LoopState.t),
      transaction: transaction,
      noReturn: noReturn,
    );
  }

  /// Deletes all [LoopState]s in the list and returns the deleted rows.
  ///
  /// To specify the order of the returned rows use [orderBy] or [orderByList]
  /// when sorting by multiple columns.
  ///
  /// This is an atomic operation, meaning that if one of the rows fail to
  /// be deleted, none of the rows will be deleted.
  ///
  /// If [noReturn] is set to `true`, the deleted rows are not read back from
  /// the database and an empty list is returned. This avoids the overhead of
  /// transferring and deserializing the rows when the result is not needed.
  Future<List<LoopState>> delete(
    _is.DatabaseSession session,
    List<LoopState> rows, {
    _is.OrderByBuilder<LoopStateTable>? orderBy,
    _is.OrderByListBuilder<LoopStateTable>? orderByList,
    _is.Transaction? transaction,
    bool noReturn = false,
  }) async {
    return session.db.delete<LoopState>(
      rows,
      orderBy: orderBy?.call(LoopState.t),
      orderByList: orderByList?.call(LoopState.t),
      transaction: transaction,
      noReturn: noReturn,
    );
  }

  /// Deletes a single [LoopState].
  Future<LoopState> deleteRow(
    _is.DatabaseSession session,
    LoopState row, {
    _is.Transaction? transaction,
  }) async {
    return session.db.deleteRow<LoopState>(
      row,
      transaction: transaction,
    );
  }

  /// Deletes all rows matching the [where] expression.
  ///
  /// To specify the order of the returned rows use [orderBy] or [orderByList]
  /// when sorting by multiple columns.
  ///
  /// If [noReturn] is set to `true`, the deleted rows are not read back from
  /// the database and an empty list is returned. This avoids the overhead of
  /// transferring and deserializing the rows when the result is not needed.
  Future<List<LoopState>> deleteWhere(
    _is.DatabaseSession session, {
    required _is.WhereExpressionBuilder<LoopStateTable> where,
    _is.OrderByBuilder<LoopStateTable>? orderBy,
    _is.OrderByListBuilder<LoopStateTable>? orderByList,
    _is.Transaction? transaction,
    bool noReturn = false,
  }) async {
    return session.db.deleteWhere<LoopState>(
      where: where(LoopState.t),
      orderBy: orderBy?.call(LoopState.t),
      orderByList: orderByList?.call(LoopState.t),
      transaction: transaction,
      noReturn: noReturn,
    );
  }

  /// Counts the number of rows matching the [where] expression. If omitted,
  /// will return the count of all rows in the table.
  Future<int> count(
    _is.DatabaseSession session, {
    _is.WhereExpressionBuilder<LoopStateTable>? where,
    int? limit,
    _is.Transaction? transaction,
  }) async {
    return session.db.count<LoopState>(
      where: where?.call(LoopState.t),
      limit: limit,
      transaction: transaction,
    );
  }

  /// Acquires row-level locks on [LoopState] rows matching the [where] expression.
  Future<void> lockRows(
    _is.DatabaseSession session, {
    required _is.WhereExpressionBuilder<LoopStateTable> where,
    required _is.LockMode lockMode,
    required _is.Transaction transaction,
    _is.LockBehavior lockBehavior = _is.LockBehavior.wait,
  }) async {
    return session.db.lockRows<LoopState>(
      where: where(LoopState.t),
      lockMode: lockMode,
      lockBehavior: lockBehavior,
      transaction: transaction,
    );
  }
}
