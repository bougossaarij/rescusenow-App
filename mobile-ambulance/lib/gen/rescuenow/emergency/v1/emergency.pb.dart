// This is a generated file - do not edit.
//
// Generated from rescuenow/emergency/v1/emergency.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;
import 'package:protobuf/well_known_types/google/protobuf/timestamp.pb.dart'
    as $1;

import 'emergency.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'emergency.pbenum.dart';

class AmbulanceSummary extends $pb.GeneratedMessage {
  factory AmbulanceSummary({
    $core.String? ambulanceId,
    $core.String? plateNumber,
    $core.String? crewName,
  }) {
    final result = AmbulanceSummary._();
    if (ambulanceId != null) result.ambulanceId = ambulanceId;
    if (plateNumber != null) result.plateNumber = plateNumber;
    if (crewName != null) result.crewName = crewName;
    return result;
  }

  AmbulanceSummary._();

  factory AmbulanceSummary.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AmbulanceSummary()..mergeFromBuffer(data, registry);
  factory AmbulanceSummary.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AmbulanceSummary()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AmbulanceSummary',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.emergency.v1'),
      createEmptyInstance: AmbulanceSummary.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'ambulanceId')
    ..aOS(2, _omitFieldNames ? '' : 'plateNumber')
    ..aOS(3, _omitFieldNames ? '' : 'crewName')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AmbulanceSummary clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AmbulanceSummary copyWith(void Function(AmbulanceSummary) updates) =>
      super.copyWith((message) => updates(message as AmbulanceSummary))
          as AmbulanceSummary;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AmbulanceSummary() / AmbulanceSummary.new instead')
  static AmbulanceSummary create() => AmbulanceSummary._();
  static $pb.GeneratedMessage $_createMessage() => AmbulanceSummary._();
  @$core.override
  AmbulanceSummary createEmptyInstance() => AmbulanceSummary._();
  @$core.pragma('dart2js:noInline')
  static AmbulanceSummary getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AmbulanceSummary>(
          AmbulanceSummary.$_createMessage);
  static AmbulanceSummary? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get ambulanceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set ambulanceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAmbulanceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAmbulanceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get plateNumber => $_getSZ(1);
  @$pb.TagNumber(2)
  set plateNumber($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPlateNumber() => $_has(1);
  @$pb.TagNumber(2)
  void clearPlateNumber() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get crewName => $_getSZ(2);
  @$pb.TagNumber(3)
  set crewName($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCrewName() => $_has(2);
  @$pb.TagNumber(3)
  void clearCrewName() => $_clearField(3);
}

class Emergency extends $pb.GeneratedMessage {
  factory Emergency({
    $core.String? id,
    $core.String? citizenId,
    EmergencyType? type,
    $core.String? description,
    $core.double? latitude,
    $core.double? longitude,
    EmergencyStatus? status,
    $1.Timestamp? reportedAt,
    AmbulanceSummary? assignedAmbulance,
  }) {
    final result = Emergency._();
    if (id != null) result.id = id;
    if (citizenId != null) result.citizenId = citizenId;
    if (type != null) result.type = type;
    if (description != null) result.description = description;
    if (latitude != null) result.latitude = latitude;
    if (longitude != null) result.longitude = longitude;
    if (status != null) result.status = status;
    if (reportedAt != null) result.reportedAt = reportedAt;
    if (assignedAmbulance != null) result.assignedAmbulance = assignedAmbulance;
    return result;
  }

  Emergency._();

  factory Emergency.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Emergency()..mergeFromBuffer(data, registry);
  factory Emergency.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Emergency()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Emergency',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.emergency.v1'),
      createEmptyInstance: Emergency.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'citizenId')
    ..aE<EmergencyType>(3, _omitFieldNames ? '' : 'type',
        enumValues: EmergencyType.values)
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..aD(5, _omitFieldNames ? '' : 'latitude')
    ..aD(6, _omitFieldNames ? '' : 'longitude')
    ..aE<EmergencyStatus>(7, _omitFieldNames ? '' : 'status',
        enumValues: EmergencyStatus.values)
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'reportedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<AmbulanceSummary>(9, _omitFieldNames ? '' : 'assignedAmbulance',
        subBuilder: AmbulanceSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Emergency clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Emergency copyWith(void Function(Emergency) updates) =>
      super.copyWith((message) => updates(message as Emergency)) as Emergency;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Emergency() / Emergency.new instead')
  static Emergency create() => Emergency._();
  static $pb.GeneratedMessage $_createMessage() => Emergency._();
  @$core.override
  Emergency createEmptyInstance() => Emergency._();
  @$core.pragma('dart2js:noInline')
  static Emergency getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Emergency>(Emergency.$_createMessage);
  static Emergency? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get citizenId => $_getSZ(1);
  @$pb.TagNumber(2)
  set citizenId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCitizenId() => $_has(1);
  @$pb.TagNumber(2)
  void clearCitizenId() => $_clearField(2);

  @$pb.TagNumber(3)
  EmergencyType get type => $_getN(2);
  @$pb.TagNumber(3)
  set type(EmergencyType value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasType() => $_has(2);
  @$pb.TagNumber(3)
  void clearType() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get description => $_getSZ(3);
  @$pb.TagNumber(4)
  set description($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.double get latitude => $_getN(4);
  @$pb.TagNumber(5)
  set latitude($core.double value) => $_setDouble(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLatitude() => $_has(4);
  @$pb.TagNumber(5)
  void clearLatitude() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.double get longitude => $_getN(5);
  @$pb.TagNumber(6)
  set longitude($core.double value) => $_setDouble(5, value);
  @$pb.TagNumber(6)
  $core.bool hasLongitude() => $_has(5);
  @$pb.TagNumber(6)
  void clearLongitude() => $_clearField(6);

  @$pb.TagNumber(7)
  EmergencyStatus get status => $_getN(6);
  @$pb.TagNumber(7)
  set status(EmergencyStatus value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasStatus() => $_has(6);
  @$pb.TagNumber(7)
  void clearStatus() => $_clearField(7);

  @$pb.TagNumber(8)
  $1.Timestamp get reportedAt => $_getN(7);
  @$pb.TagNumber(8)
  set reportedAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasReportedAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearReportedAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureReportedAt() => $_ensure(7);

  @$pb.TagNumber(9)
  AmbulanceSummary get assignedAmbulance => $_getN(8);
  @$pb.TagNumber(9)
  set assignedAmbulance(AmbulanceSummary value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasAssignedAmbulance() => $_has(8);
  @$pb.TagNumber(9)
  void clearAssignedAmbulance() => $_clearField(9);
  @$pb.TagNumber(9)
  AmbulanceSummary ensureAssignedAmbulance() => $_ensure(8);
}

class CreateEmergencyRequest extends $pb.GeneratedMessage {
  factory CreateEmergencyRequest({
    $core.String? citizenId,
    EmergencyType? type,
    $core.String? description,
    $core.double? latitude,
    $core.double? longitude,
  }) {
    final result = CreateEmergencyRequest._();
    if (citizenId != null) result.citizenId = citizenId;
    if (type != null) result.type = type;
    if (description != null) result.description = description;
    if (latitude != null) result.latitude = latitude;
    if (longitude != null) result.longitude = longitude;
    return result;
  }

  CreateEmergencyRequest._();

  factory CreateEmergencyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateEmergencyRequest()..mergeFromBuffer(data, registry);
  factory CreateEmergencyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateEmergencyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateEmergencyRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.emergency.v1'),
      createEmptyInstance: CreateEmergencyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'citizenId')
    ..aE<EmergencyType>(2, _omitFieldNames ? '' : 'type',
        enumValues: EmergencyType.values)
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aD(4, _omitFieldNames ? '' : 'latitude')
    ..aD(5, _omitFieldNames ? '' : 'longitude')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateEmergencyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateEmergencyRequest copyWith(
          void Function(CreateEmergencyRequest) updates) =>
      super.copyWith((message) => updates(message as CreateEmergencyRequest))
          as CreateEmergencyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateEmergencyRequest() / CreateEmergencyRequest.new instead')
  static CreateEmergencyRequest create() => CreateEmergencyRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateEmergencyRequest._();
  @$core.override
  CreateEmergencyRequest createEmptyInstance() => CreateEmergencyRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateEmergencyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateEmergencyRequest>(
          CreateEmergencyRequest.$_createMessage);
  static CreateEmergencyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get citizenId => $_getSZ(0);
  @$pb.TagNumber(1)
  set citizenId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCitizenId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCitizenId() => $_clearField(1);

  @$pb.TagNumber(2)
  EmergencyType get type => $_getN(1);
  @$pb.TagNumber(2)
  set type(EmergencyType value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasType() => $_has(1);
  @$pb.TagNumber(2)
  void clearType() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get description => $_getSZ(2);
  @$pb.TagNumber(3)
  set description($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.double get latitude => $_getN(3);
  @$pb.TagNumber(4)
  set latitude($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLatitude() => $_has(3);
  @$pb.TagNumber(4)
  void clearLatitude() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.double get longitude => $_getN(4);
  @$pb.TagNumber(5)
  set longitude($core.double value) => $_setDouble(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLongitude() => $_has(4);
  @$pb.TagNumber(5)
  void clearLongitude() => $_clearField(5);
}

class CreateEmergencyResponse extends $pb.GeneratedMessage {
  factory CreateEmergencyResponse({
    Emergency? emergency,
  }) {
    final result = CreateEmergencyResponse._();
    if (emergency != null) result.emergency = emergency;
    return result;
  }

  CreateEmergencyResponse._();

  factory CreateEmergencyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateEmergencyResponse()..mergeFromBuffer(data, registry);
  factory CreateEmergencyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateEmergencyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateEmergencyResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.emergency.v1'),
      createEmptyInstance: CreateEmergencyResponse.$_createMessage)
    ..aOM<Emergency>(1, _omitFieldNames ? '' : 'emergency',
        subBuilder: Emergency.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateEmergencyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateEmergencyResponse copyWith(
          void Function(CreateEmergencyResponse) updates) =>
      super.copyWith((message) => updates(message as CreateEmergencyResponse))
          as CreateEmergencyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateEmergencyResponse() / CreateEmergencyResponse.new instead')
  static CreateEmergencyResponse create() => CreateEmergencyResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateEmergencyResponse._();
  @$core.override
  CreateEmergencyResponse createEmptyInstance() => CreateEmergencyResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateEmergencyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateEmergencyResponse>(
          CreateEmergencyResponse.$_createMessage);
  static CreateEmergencyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Emergency get emergency => $_getN(0);
  @$pb.TagNumber(1)
  set emergency(Emergency value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmergency() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmergency() => $_clearField(1);
  @$pb.TagNumber(1)
  Emergency ensureEmergency() => $_ensure(0);
}

class GetEmergencyRequest extends $pb.GeneratedMessage {
  factory GetEmergencyRequest({
    $core.String? id,
  }) {
    final result = GetEmergencyRequest._();
    if (id != null) result.id = id;
    return result;
  }

  GetEmergencyRequest._();

  factory GetEmergencyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEmergencyRequest()..mergeFromBuffer(data, registry);
  factory GetEmergencyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEmergencyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetEmergencyRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.emergency.v1'),
      createEmptyInstance: GetEmergencyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEmergencyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEmergencyRequest copyWith(void Function(GetEmergencyRequest) updates) =>
      super.copyWith((message) => updates(message as GetEmergencyRequest))
          as GetEmergencyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetEmergencyRequest() / GetEmergencyRequest.new instead')
  static GetEmergencyRequest create() => GetEmergencyRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetEmergencyRequest._();
  @$core.override
  GetEmergencyRequest createEmptyInstance() => GetEmergencyRequest._();
  @$core.pragma('dart2js:noInline')
  static GetEmergencyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetEmergencyRequest>(
          GetEmergencyRequest.$_createMessage);
  static GetEmergencyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);
}

class GetEmergencyResponse extends $pb.GeneratedMessage {
  factory GetEmergencyResponse({
    Emergency? emergency,
  }) {
    final result = GetEmergencyResponse._();
    if (emergency != null) result.emergency = emergency;
    return result;
  }

  GetEmergencyResponse._();

  factory GetEmergencyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEmergencyResponse()..mergeFromBuffer(data, registry);
  factory GetEmergencyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEmergencyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetEmergencyResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.emergency.v1'),
      createEmptyInstance: GetEmergencyResponse.$_createMessage)
    ..aOM<Emergency>(1, _omitFieldNames ? '' : 'emergency',
        subBuilder: Emergency.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEmergencyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEmergencyResponse copyWith(void Function(GetEmergencyResponse) updates) =>
      super.copyWith((message) => updates(message as GetEmergencyResponse))
          as GetEmergencyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetEmergencyResponse() / GetEmergencyResponse.new instead')
  static GetEmergencyResponse create() => GetEmergencyResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetEmergencyResponse._();
  @$core.override
  GetEmergencyResponse createEmptyInstance() => GetEmergencyResponse._();
  @$core.pragma('dart2js:noInline')
  static GetEmergencyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetEmergencyResponse>(
          GetEmergencyResponse.$_createMessage);
  static GetEmergencyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Emergency get emergency => $_getN(0);
  @$pb.TagNumber(1)
  set emergency(Emergency value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmergency() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmergency() => $_clearField(1);
  @$pb.TagNumber(1)
  Emergency ensureEmergency() => $_ensure(0);
}

class ListEmergenciesRequest extends $pb.GeneratedMessage {
  factory ListEmergenciesRequest({
    EmergencyStatus? statusFilter,
  }) {
    final result = ListEmergenciesRequest._();
    if (statusFilter != null) result.statusFilter = statusFilter;
    return result;
  }

  ListEmergenciesRequest._();

  factory ListEmergenciesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEmergenciesRequest()..mergeFromBuffer(data, registry);
  factory ListEmergenciesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEmergenciesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListEmergenciesRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.emergency.v1'),
      createEmptyInstance: ListEmergenciesRequest.$_createMessage)
    ..aE<EmergencyStatus>(1, _omitFieldNames ? '' : 'statusFilter',
        enumValues: EmergencyStatus.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEmergenciesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEmergenciesRequest copyWith(
          void Function(ListEmergenciesRequest) updates) =>
      super.copyWith((message) => updates(message as ListEmergenciesRequest))
          as ListEmergenciesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListEmergenciesRequest() / ListEmergenciesRequest.new instead')
  static ListEmergenciesRequest create() => ListEmergenciesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListEmergenciesRequest._();
  @$core.override
  ListEmergenciesRequest createEmptyInstance() => ListEmergenciesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListEmergenciesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListEmergenciesRequest>(
          ListEmergenciesRequest.$_createMessage);
  static ListEmergenciesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  EmergencyStatus get statusFilter => $_getN(0);
  @$pb.TagNumber(1)
  set statusFilter(EmergencyStatus value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStatusFilter() => $_has(0);
  @$pb.TagNumber(1)
  void clearStatusFilter() => $_clearField(1);
}

class ListEmergenciesResponse extends $pb.GeneratedMessage {
  factory ListEmergenciesResponse({
    $core.Iterable<Emergency>? emergencies,
  }) {
    final result = ListEmergenciesResponse._();
    if (emergencies != null) result.emergencies.addAll(emergencies);
    return result;
  }

  ListEmergenciesResponse._();

  factory ListEmergenciesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEmergenciesResponse()..mergeFromBuffer(data, registry);
  factory ListEmergenciesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEmergenciesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListEmergenciesResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.emergency.v1'),
      createEmptyInstance: ListEmergenciesResponse.$_createMessage)
    ..pPM<Emergency>(1, _omitFieldNames ? '' : 'emergencies',
        subBuilder: Emergency.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEmergenciesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEmergenciesResponse copyWith(
          void Function(ListEmergenciesResponse) updates) =>
      super.copyWith((message) => updates(message as ListEmergenciesResponse))
          as ListEmergenciesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListEmergenciesResponse() / ListEmergenciesResponse.new instead')
  static ListEmergenciesResponse create() => ListEmergenciesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListEmergenciesResponse._();
  @$core.override
  ListEmergenciesResponse createEmptyInstance() => ListEmergenciesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListEmergenciesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListEmergenciesResponse>(
          ListEmergenciesResponse.$_createMessage);
  static ListEmergenciesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Emergency> get emergencies => $_getList(0);
}

class UpdateEmergencyStatusRequest extends $pb.GeneratedMessage {
  factory UpdateEmergencyStatusRequest({
    $core.String? id,
    EmergencyStatus? newStatus,
    AmbulanceSummary? ambulance,
  }) {
    final result = UpdateEmergencyStatusRequest._();
    if (id != null) result.id = id;
    if (newStatus != null) result.newStatus = newStatus;
    if (ambulance != null) result.ambulance = ambulance;
    return result;
  }

  UpdateEmergencyStatusRequest._();

  factory UpdateEmergencyStatusRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateEmergencyStatusRequest()..mergeFromBuffer(data, registry);
  factory UpdateEmergencyStatusRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateEmergencyStatusRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateEmergencyStatusRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.emergency.v1'),
      createEmptyInstance: UpdateEmergencyStatusRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<EmergencyStatus>(2, _omitFieldNames ? '' : 'newStatus',
        enumValues: EmergencyStatus.values)
    ..aOM<AmbulanceSummary>(3, _omitFieldNames ? '' : 'ambulance',
        subBuilder: AmbulanceSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateEmergencyStatusRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateEmergencyStatusRequest copyWith(
          void Function(UpdateEmergencyStatusRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateEmergencyStatusRequest))
          as UpdateEmergencyStatusRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateEmergencyStatusRequest() / UpdateEmergencyStatusRequest.new instead')
  static UpdateEmergencyStatusRequest create() =>
      UpdateEmergencyStatusRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateEmergencyStatusRequest._();
  @$core.override
  UpdateEmergencyStatusRequest createEmptyInstance() =>
      UpdateEmergencyStatusRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateEmergencyStatusRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateEmergencyStatusRequest>(
          UpdateEmergencyStatusRequest.$_createMessage);
  static UpdateEmergencyStatusRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  EmergencyStatus get newStatus => $_getN(1);
  @$pb.TagNumber(2)
  set newStatus(EmergencyStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasNewStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearNewStatus() => $_clearField(2);

  @$pb.TagNumber(3)
  AmbulanceSummary get ambulance => $_getN(2);
  @$pb.TagNumber(3)
  set ambulance(AmbulanceSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasAmbulance() => $_has(2);
  @$pb.TagNumber(3)
  void clearAmbulance() => $_clearField(3);
  @$pb.TagNumber(3)
  AmbulanceSummary ensureAmbulance() => $_ensure(2);
}

class UpdateEmergencyStatusResponse extends $pb.GeneratedMessage {
  factory UpdateEmergencyStatusResponse({
    Emergency? emergency,
  }) {
    final result = UpdateEmergencyStatusResponse._();
    if (emergency != null) result.emergency = emergency;
    return result;
  }

  UpdateEmergencyStatusResponse._();

  factory UpdateEmergencyStatusResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateEmergencyStatusResponse()..mergeFromBuffer(data, registry);
  factory UpdateEmergencyStatusResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateEmergencyStatusResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateEmergencyStatusResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.emergency.v1'),
      createEmptyInstance: UpdateEmergencyStatusResponse.$_createMessage)
    ..aOM<Emergency>(1, _omitFieldNames ? '' : 'emergency',
        subBuilder: Emergency.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateEmergencyStatusResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateEmergencyStatusResponse copyWith(
          void Function(UpdateEmergencyStatusResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateEmergencyStatusResponse))
          as UpdateEmergencyStatusResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateEmergencyStatusResponse() / UpdateEmergencyStatusResponse.new instead')
  static UpdateEmergencyStatusResponse create() =>
      UpdateEmergencyStatusResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateEmergencyStatusResponse._();
  @$core.override
  UpdateEmergencyStatusResponse createEmptyInstance() =>
      UpdateEmergencyStatusResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateEmergencyStatusResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateEmergencyStatusResponse>(
          UpdateEmergencyStatusResponse.$_createMessage);
  static UpdateEmergencyStatusResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Emergency get emergency => $_getN(0);
  @$pb.TagNumber(1)
  set emergency(Emergency value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmergency() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmergency() => $_clearField(1);
  @$pb.TagNumber(1)
  Emergency ensureEmergency() => $_ensure(0);
}

class WatchEmergenciesRequest extends $pb.GeneratedMessage {
  factory WatchEmergenciesRequest({
    $core.String? emergencyId,
  }) {
    final result = WatchEmergenciesRequest._();
    if (emergencyId != null) result.emergencyId = emergencyId;
    return result;
  }

  WatchEmergenciesRequest._();

  factory WatchEmergenciesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchEmergenciesRequest()..mergeFromBuffer(data, registry);
  factory WatchEmergenciesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchEmergenciesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WatchEmergenciesRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.emergency.v1'),
      createEmptyInstance: WatchEmergenciesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emergencyId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchEmergenciesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchEmergenciesRequest copyWith(
          void Function(WatchEmergenciesRequest) updates) =>
      super.copyWith((message) => updates(message as WatchEmergenciesRequest))
          as WatchEmergenciesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use WatchEmergenciesRequest() / WatchEmergenciesRequest.new instead')
  static WatchEmergenciesRequest create() => WatchEmergenciesRequest._();
  static $pb.GeneratedMessage $_createMessage() => WatchEmergenciesRequest._();
  @$core.override
  WatchEmergenciesRequest createEmptyInstance() => WatchEmergenciesRequest._();
  @$core.pragma('dart2js:noInline')
  static WatchEmergenciesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<WatchEmergenciesRequest>(
          WatchEmergenciesRequest.$_createMessage);
  static WatchEmergenciesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get emergencyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set emergencyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmergencyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmergencyId() => $_clearField(1);
}

class WatchEmergenciesResponse extends $pb.GeneratedMessage {
  factory WatchEmergenciesResponse({
    Emergency? emergency,
  }) {
    final result = WatchEmergenciesResponse._();
    if (emergency != null) result.emergency = emergency;
    return result;
  }

  WatchEmergenciesResponse._();

  factory WatchEmergenciesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchEmergenciesResponse()..mergeFromBuffer(data, registry);
  factory WatchEmergenciesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchEmergenciesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WatchEmergenciesResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.emergency.v1'),
      createEmptyInstance: WatchEmergenciesResponse.$_createMessage)
    ..aOM<Emergency>(1, _omitFieldNames ? '' : 'emergency',
        subBuilder: Emergency.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchEmergenciesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchEmergenciesResponse copyWith(
          void Function(WatchEmergenciesResponse) updates) =>
      super.copyWith((message) => updates(message as WatchEmergenciesResponse))
          as WatchEmergenciesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use WatchEmergenciesResponse() / WatchEmergenciesResponse.new instead')
  static WatchEmergenciesResponse create() => WatchEmergenciesResponse._();
  static $pb.GeneratedMessage $_createMessage() => WatchEmergenciesResponse._();
  @$core.override
  WatchEmergenciesResponse createEmptyInstance() =>
      WatchEmergenciesResponse._();
  @$core.pragma('dart2js:noInline')
  static WatchEmergenciesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<WatchEmergenciesResponse>(
          WatchEmergenciesResponse.$_createMessage);
  static WatchEmergenciesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Emergency get emergency => $_getN(0);
  @$pb.TagNumber(1)
  set emergency(Emergency value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmergency() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmergency() => $_clearField(1);
  @$pb.TagNumber(1)
  Emergency ensureEmergency() => $_ensure(0);
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
