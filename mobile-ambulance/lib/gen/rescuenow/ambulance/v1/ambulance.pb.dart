// This is a generated file - do not edit.
//
// Generated from rescuenow/ambulance/v1/ambulance.proto.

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

import '../../common/v1/common.pb.dart' as $2;

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

class Ambulance extends $pb.GeneratedMessage {
  factory Ambulance({
    $core.String? id,
    $core.String? userId,
    $core.String? plateNumber,
    $core.String? crewName,
    $2.AmbulanceStatus? status,
    $core.double? latitude,
    $core.double? longitude,
    $1.Timestamp? lastLocationUpdate,
    $1.Timestamp? createdAt,
    $core.String? name,
    $2.Location? location,
    $1.Timestamp? locationUpdatedAt,
    $1.Timestamp? updatedAt,
  }) {
    final result = Ambulance._();
    if (id != null) result.id = id;
    if (userId != null) result.userId = userId;
    if (plateNumber != null) result.plateNumber = plateNumber;
    if (crewName != null) result.crewName = crewName;
    if (status != null) result.status = status;
    if (latitude != null) result.latitude = latitude;
    if (longitude != null) result.longitude = longitude;
    if (lastLocationUpdate != null)
      result.lastLocationUpdate = lastLocationUpdate;
    if (createdAt != null) result.createdAt = createdAt;
    if (name != null) result.name = name;
    if (location != null) result.location = location;
    if (locationUpdatedAt != null) result.locationUpdatedAt = locationUpdatedAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  Ambulance._();

  factory Ambulance.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Ambulance()..mergeFromBuffer(data, registry);
  factory Ambulance.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Ambulance()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Ambulance',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: Ambulance.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aOS(3, _omitFieldNames ? '' : 'plateNumber')
    ..aOS(4, _omitFieldNames ? '' : 'crewName')
    ..aE<$2.AmbulanceStatus>(5, _omitFieldNames ? '' : 'status',
        enumValues: $2.AmbulanceStatus.values)
    ..aD(6, _omitFieldNames ? '' : 'latitude')
    ..aD(7, _omitFieldNames ? '' : 'longitude')
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'lastLocationUpdate',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(10, _omitFieldNames ? '' : 'name')
    ..aOM<$2.Location>(11, _omitFieldNames ? '' : 'location',
        subBuilder: $2.Location.$_createMessage)
    ..aOM<$1.Timestamp>(12, _omitFieldNames ? '' : 'locationUpdatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(13, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Ambulance clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Ambulance copyWith(void Function(Ambulance) updates) =>
      super.copyWith((message) => updates(message as Ambulance)) as Ambulance;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Ambulance() / Ambulance.new instead')
  static Ambulance create() => Ambulance._();
  static $pb.GeneratedMessage $_createMessage() => Ambulance._();
  @$core.override
  Ambulance createEmptyInstance() => Ambulance._();
  @$core.pragma('dart2js:noInline')
  static Ambulance getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Ambulance>(Ambulance.$_createMessage);
  static Ambulance? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get plateNumber => $_getSZ(2);
  @$pb.TagNumber(3)
  set plateNumber($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPlateNumber() => $_has(2);
  @$pb.TagNumber(3)
  void clearPlateNumber() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get crewName => $_getSZ(3);
  @$pb.TagNumber(4)
  set crewName($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCrewName() => $_has(3);
  @$pb.TagNumber(4)
  void clearCrewName() => $_clearField(4);

  @$pb.TagNumber(5)
  $2.AmbulanceStatus get status => $_getN(4);
  @$pb.TagNumber(5)
  set status($2.AmbulanceStatus value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasStatus() => $_has(4);
  @$pb.TagNumber(5)
  void clearStatus() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.double get latitude => $_getN(5);
  @$pb.TagNumber(6)
  set latitude($core.double value) => $_setDouble(5, value);
  @$pb.TagNumber(6)
  $core.bool hasLatitude() => $_has(5);
  @$pb.TagNumber(6)
  void clearLatitude() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.double get longitude => $_getN(6);
  @$pb.TagNumber(7)
  set longitude($core.double value) => $_setDouble(6, value);
  @$pb.TagNumber(7)
  $core.bool hasLongitude() => $_has(6);
  @$pb.TagNumber(7)
  void clearLongitude() => $_clearField(7);

  @$pb.TagNumber(8)
  $1.Timestamp get lastLocationUpdate => $_getN(7);
  @$pb.TagNumber(8)
  set lastLocationUpdate($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasLastLocationUpdate() => $_has(7);
  @$pb.TagNumber(8)
  void clearLastLocationUpdate() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureLastLocationUpdate() => $_ensure(7);

  @$pb.TagNumber(9)
  $1.Timestamp get createdAt => $_getN(8);
  @$pb.TagNumber(9)
  set createdAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasCreatedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearCreatedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureCreatedAt() => $_ensure(8);

  @$pb.TagNumber(10)
  $core.String get name => $_getSZ(9);
  @$pb.TagNumber(10)
  set name($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasName() => $_has(9);
  @$pb.TagNumber(10)
  void clearName() => $_clearField(10);

  @$pb.TagNumber(11)
  $2.Location get location => $_getN(10);
  @$pb.TagNumber(11)
  set location($2.Location value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasLocation() => $_has(10);
  @$pb.TagNumber(11)
  void clearLocation() => $_clearField(11);
  @$pb.TagNumber(11)
  $2.Location ensureLocation() => $_ensure(10);

  @$pb.TagNumber(12)
  $1.Timestamp get locationUpdatedAt => $_getN(11);
  @$pb.TagNumber(12)
  set locationUpdatedAt($1.Timestamp value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasLocationUpdatedAt() => $_has(11);
  @$pb.TagNumber(12)
  void clearLocationUpdatedAt() => $_clearField(12);
  @$pb.TagNumber(12)
  $1.Timestamp ensureLocationUpdatedAt() => $_ensure(11);

  @$pb.TagNumber(13)
  $1.Timestamp get updatedAt => $_getN(12);
  @$pb.TagNumber(13)
  set updatedAt($1.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasUpdatedAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearUpdatedAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.Timestamp ensureUpdatedAt() => $_ensure(12);
}

class CreateAmbulanceRequest extends $pb.GeneratedMessage {
  factory CreateAmbulanceRequest({
    $core.String? userId,
    $core.String? plateNumber,
    $core.String? crewName,
    $core.String? name,
    $2.Location? location,
  }) {
    final result = CreateAmbulanceRequest._();
    if (userId != null) result.userId = userId;
    if (plateNumber != null) result.plateNumber = plateNumber;
    if (crewName != null) result.crewName = crewName;
    if (name != null) result.name = name;
    if (location != null) result.location = location;
    return result;
  }

  CreateAmbulanceRequest._();

  factory CreateAmbulanceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAmbulanceRequest()..mergeFromBuffer(data, registry);
  factory CreateAmbulanceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAmbulanceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateAmbulanceRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: CreateAmbulanceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'plateNumber')
    ..aOS(3, _omitFieldNames ? '' : 'crewName')
    ..aOS(4, _omitFieldNames ? '' : 'name')
    ..aOM<$2.Location>(5, _omitFieldNames ? '' : 'location',
        subBuilder: $2.Location.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAmbulanceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAmbulanceRequest copyWith(
          void Function(CreateAmbulanceRequest) updates) =>
      super.copyWith((message) => updates(message as CreateAmbulanceRequest))
          as CreateAmbulanceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateAmbulanceRequest() / CreateAmbulanceRequest.new instead')
  static CreateAmbulanceRequest create() => CreateAmbulanceRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateAmbulanceRequest._();
  @$core.override
  CreateAmbulanceRequest createEmptyInstance() => CreateAmbulanceRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateAmbulanceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateAmbulanceRequest>(
          CreateAmbulanceRequest.$_createMessage);
  static CreateAmbulanceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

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

  @$pb.TagNumber(4)
  $core.String get name => $_getSZ(3);
  @$pb.TagNumber(4)
  set name($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasName() => $_has(3);
  @$pb.TagNumber(4)
  void clearName() => $_clearField(4);

  @$pb.TagNumber(5)
  $2.Location get location => $_getN(4);
  @$pb.TagNumber(5)
  set location($2.Location value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasLocation() => $_has(4);
  @$pb.TagNumber(5)
  void clearLocation() => $_clearField(5);
  @$pb.TagNumber(5)
  $2.Location ensureLocation() => $_ensure(4);
}

class CreateAmbulanceResponse extends $pb.GeneratedMessage {
  factory CreateAmbulanceResponse({
    Ambulance? ambulance,
  }) {
    final result = CreateAmbulanceResponse._();
    if (ambulance != null) result.ambulance = ambulance;
    return result;
  }

  CreateAmbulanceResponse._();

  factory CreateAmbulanceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAmbulanceResponse()..mergeFromBuffer(data, registry);
  factory CreateAmbulanceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAmbulanceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateAmbulanceResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: CreateAmbulanceResponse.$_createMessage)
    ..aOM<Ambulance>(1, _omitFieldNames ? '' : 'ambulance',
        subBuilder: Ambulance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAmbulanceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAmbulanceResponse copyWith(
          void Function(CreateAmbulanceResponse) updates) =>
      super.copyWith((message) => updates(message as CreateAmbulanceResponse))
          as CreateAmbulanceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateAmbulanceResponse() / CreateAmbulanceResponse.new instead')
  static CreateAmbulanceResponse create() => CreateAmbulanceResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateAmbulanceResponse._();
  @$core.override
  CreateAmbulanceResponse createEmptyInstance() => CreateAmbulanceResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateAmbulanceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateAmbulanceResponse>(
          CreateAmbulanceResponse.$_createMessage);
  static CreateAmbulanceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Ambulance get ambulance => $_getN(0);
  @$pb.TagNumber(1)
  set ambulance(Ambulance value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAmbulance() => $_has(0);
  @$pb.TagNumber(1)
  void clearAmbulance() => $_clearField(1);
  @$pb.TagNumber(1)
  Ambulance ensureAmbulance() => $_ensure(0);
}

class GetAmbulanceByIdRequest extends $pb.GeneratedMessage {
  factory GetAmbulanceByIdRequest({
    $core.String? id,
  }) {
    final result = GetAmbulanceByIdRequest._();
    if (id != null) result.id = id;
    return result;
  }

  GetAmbulanceByIdRequest._();

  factory GetAmbulanceByIdRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAmbulanceByIdRequest()..mergeFromBuffer(data, registry);
  factory GetAmbulanceByIdRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAmbulanceByIdRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAmbulanceByIdRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: GetAmbulanceByIdRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAmbulanceByIdRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAmbulanceByIdRequest copyWith(
          void Function(GetAmbulanceByIdRequest) updates) =>
      super.copyWith((message) => updates(message as GetAmbulanceByIdRequest))
          as GetAmbulanceByIdRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAmbulanceByIdRequest() / GetAmbulanceByIdRequest.new instead')
  static GetAmbulanceByIdRequest create() => GetAmbulanceByIdRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetAmbulanceByIdRequest._();
  @$core.override
  GetAmbulanceByIdRequest createEmptyInstance() => GetAmbulanceByIdRequest._();
  @$core.pragma('dart2js:noInline')
  static GetAmbulanceByIdRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAmbulanceByIdRequest>(
          GetAmbulanceByIdRequest.$_createMessage);
  static GetAmbulanceByIdRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);
}

class GetAmbulanceByIdResponse extends $pb.GeneratedMessage {
  factory GetAmbulanceByIdResponse({
    Ambulance? ambulance,
  }) {
    final result = GetAmbulanceByIdResponse._();
    if (ambulance != null) result.ambulance = ambulance;
    return result;
  }

  GetAmbulanceByIdResponse._();

  factory GetAmbulanceByIdResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAmbulanceByIdResponse()..mergeFromBuffer(data, registry);
  factory GetAmbulanceByIdResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAmbulanceByIdResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAmbulanceByIdResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: GetAmbulanceByIdResponse.$_createMessage)
    ..aOM<Ambulance>(1, _omitFieldNames ? '' : 'ambulance',
        subBuilder: Ambulance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAmbulanceByIdResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAmbulanceByIdResponse copyWith(
          void Function(GetAmbulanceByIdResponse) updates) =>
      super.copyWith((message) => updates(message as GetAmbulanceByIdResponse))
          as GetAmbulanceByIdResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAmbulanceByIdResponse() / GetAmbulanceByIdResponse.new instead')
  static GetAmbulanceByIdResponse create() => GetAmbulanceByIdResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetAmbulanceByIdResponse._();
  @$core.override
  GetAmbulanceByIdResponse createEmptyInstance() =>
      GetAmbulanceByIdResponse._();
  @$core.pragma('dart2js:noInline')
  static GetAmbulanceByIdResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAmbulanceByIdResponse>(
          GetAmbulanceByIdResponse.$_createMessage);
  static GetAmbulanceByIdResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Ambulance get ambulance => $_getN(0);
  @$pb.TagNumber(1)
  set ambulance(Ambulance value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAmbulance() => $_has(0);
  @$pb.TagNumber(1)
  void clearAmbulance() => $_clearField(1);
  @$pb.TagNumber(1)
  Ambulance ensureAmbulance() => $_ensure(0);
}

class ListAmbulancesRequest extends $pb.GeneratedMessage {
  factory ListAmbulancesRequest({
    $2.AmbulanceStatus? statusFilter,
  }) {
    final result = ListAmbulancesRequest._();
    if (statusFilter != null) result.statusFilter = statusFilter;
    return result;
  }

  ListAmbulancesRequest._();

  factory ListAmbulancesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAmbulancesRequest()..mergeFromBuffer(data, registry);
  factory ListAmbulancesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAmbulancesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAmbulancesRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: ListAmbulancesRequest.$_createMessage)
    ..aE<$2.AmbulanceStatus>(1, _omitFieldNames ? '' : 'statusFilter',
        enumValues: $2.AmbulanceStatus.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAmbulancesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAmbulancesRequest copyWith(
          void Function(ListAmbulancesRequest) updates) =>
      super.copyWith((message) => updates(message as ListAmbulancesRequest))
          as ListAmbulancesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAmbulancesRequest() / ListAmbulancesRequest.new instead')
  static ListAmbulancesRequest create() => ListAmbulancesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListAmbulancesRequest._();
  @$core.override
  ListAmbulancesRequest createEmptyInstance() => ListAmbulancesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAmbulancesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAmbulancesRequest>(
          ListAmbulancesRequest.$_createMessage);
  static ListAmbulancesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $2.AmbulanceStatus get statusFilter => $_getN(0);
  @$pb.TagNumber(1)
  set statusFilter($2.AmbulanceStatus value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStatusFilter() => $_has(0);
  @$pb.TagNumber(1)
  void clearStatusFilter() => $_clearField(1);
}

class ListAmbulancesResponse extends $pb.GeneratedMessage {
  factory ListAmbulancesResponse({
    $core.Iterable<Ambulance>? ambulances,
  }) {
    final result = ListAmbulancesResponse._();
    if (ambulances != null) result.ambulances.addAll(ambulances);
    return result;
  }

  ListAmbulancesResponse._();

  factory ListAmbulancesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAmbulancesResponse()..mergeFromBuffer(data, registry);
  factory ListAmbulancesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAmbulancesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAmbulancesResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: ListAmbulancesResponse.$_createMessage)
    ..pPM<Ambulance>(1, _omitFieldNames ? '' : 'ambulances',
        subBuilder: Ambulance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAmbulancesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAmbulancesResponse copyWith(
          void Function(ListAmbulancesResponse) updates) =>
      super.copyWith((message) => updates(message as ListAmbulancesResponse))
          as ListAmbulancesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAmbulancesResponse() / ListAmbulancesResponse.new instead')
  static ListAmbulancesResponse create() => ListAmbulancesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListAmbulancesResponse._();
  @$core.override
  ListAmbulancesResponse createEmptyInstance() => ListAmbulancesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAmbulancesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAmbulancesResponse>(
          ListAmbulancesResponse.$_createMessage);
  static ListAmbulancesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Ambulance> get ambulances => $_getList(0);
}

class GetAvailableAmbulancesRequest extends $pb.GeneratedMessage {
  factory GetAvailableAmbulancesRequest() => GetAvailableAmbulancesRequest._();

  GetAvailableAmbulancesRequest._();

  factory GetAvailableAmbulancesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAvailableAmbulancesRequest()..mergeFromBuffer(data, registry);
  factory GetAvailableAmbulancesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAvailableAmbulancesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAvailableAmbulancesRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: GetAvailableAmbulancesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAvailableAmbulancesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAvailableAmbulancesRequest copyWith(
          void Function(GetAvailableAmbulancesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetAvailableAmbulancesRequest))
          as GetAvailableAmbulancesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAvailableAmbulancesRequest() / GetAvailableAmbulancesRequest.new instead')
  static GetAvailableAmbulancesRequest create() =>
      GetAvailableAmbulancesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetAvailableAmbulancesRequest._();
  @$core.override
  GetAvailableAmbulancesRequest createEmptyInstance() =>
      GetAvailableAmbulancesRequest._();
  @$core.pragma('dart2js:noInline')
  static GetAvailableAmbulancesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAvailableAmbulancesRequest>(
          GetAvailableAmbulancesRequest.$_createMessage);
  static GetAvailableAmbulancesRequest? _defaultInstance;
}

class GetAvailableAmbulancesResponse extends $pb.GeneratedMessage {
  factory GetAvailableAmbulancesResponse({
    $core.Iterable<Ambulance>? ambulances,
  }) {
    final result = GetAvailableAmbulancesResponse._();
    if (ambulances != null) result.ambulances.addAll(ambulances);
    return result;
  }

  GetAvailableAmbulancesResponse._();

  factory GetAvailableAmbulancesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAvailableAmbulancesResponse()..mergeFromBuffer(data, registry);
  factory GetAvailableAmbulancesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAvailableAmbulancesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAvailableAmbulancesResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: GetAvailableAmbulancesResponse.$_createMessage)
    ..pPM<Ambulance>(1, _omitFieldNames ? '' : 'ambulances',
        subBuilder: Ambulance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAvailableAmbulancesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAvailableAmbulancesResponse copyWith(
          void Function(GetAvailableAmbulancesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetAvailableAmbulancesResponse))
          as GetAvailableAmbulancesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAvailableAmbulancesResponse() / GetAvailableAmbulancesResponse.new instead')
  static GetAvailableAmbulancesResponse create() =>
      GetAvailableAmbulancesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetAvailableAmbulancesResponse._();
  @$core.override
  GetAvailableAmbulancesResponse createEmptyInstance() =>
      GetAvailableAmbulancesResponse._();
  @$core.pragma('dart2js:noInline')
  static GetAvailableAmbulancesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAvailableAmbulancesResponse>(
          GetAvailableAmbulancesResponse.$_createMessage);
  static GetAvailableAmbulancesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Ambulance> get ambulances => $_getList(0);
}

class UpdateAmbulanceRequest extends $pb.GeneratedMessage {
  factory UpdateAmbulanceRequest({
    $core.String? id,
    $core.String? crewName,
    $core.String? plateNumber,
    $core.String? name,
  }) {
    final result = UpdateAmbulanceRequest._();
    if (id != null) result.id = id;
    if (crewName != null) result.crewName = crewName;
    if (plateNumber != null) result.plateNumber = plateNumber;
    if (name != null) result.name = name;
    return result;
  }

  UpdateAmbulanceRequest._();

  factory UpdateAmbulanceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAmbulanceRequest()..mergeFromBuffer(data, registry);
  factory UpdateAmbulanceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAmbulanceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAmbulanceRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: UpdateAmbulanceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'crewName')
    ..aOS(3, _omitFieldNames ? '' : 'plateNumber')
    ..aOS(4, _omitFieldNames ? '' : 'name')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAmbulanceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAmbulanceRequest copyWith(
          void Function(UpdateAmbulanceRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateAmbulanceRequest))
          as UpdateAmbulanceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAmbulanceRequest() / UpdateAmbulanceRequest.new instead')
  static UpdateAmbulanceRequest create() => UpdateAmbulanceRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateAmbulanceRequest._();
  @$core.override
  UpdateAmbulanceRequest createEmptyInstance() => UpdateAmbulanceRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateAmbulanceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAmbulanceRequest>(
          UpdateAmbulanceRequest.$_createMessage);
  static UpdateAmbulanceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get crewName => $_getSZ(1);
  @$pb.TagNumber(2)
  set crewName($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCrewName() => $_has(1);
  @$pb.TagNumber(2)
  void clearCrewName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get plateNumber => $_getSZ(2);
  @$pb.TagNumber(3)
  set plateNumber($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPlateNumber() => $_has(2);
  @$pb.TagNumber(3)
  void clearPlateNumber() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get name => $_getSZ(3);
  @$pb.TagNumber(4)
  set name($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasName() => $_has(3);
  @$pb.TagNumber(4)
  void clearName() => $_clearField(4);
}

class UpdateAmbulanceResponse extends $pb.GeneratedMessage {
  factory UpdateAmbulanceResponse({
    Ambulance? ambulance,
  }) {
    final result = UpdateAmbulanceResponse._();
    if (ambulance != null) result.ambulance = ambulance;
    return result;
  }

  UpdateAmbulanceResponse._();

  factory UpdateAmbulanceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAmbulanceResponse()..mergeFromBuffer(data, registry);
  factory UpdateAmbulanceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAmbulanceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAmbulanceResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: UpdateAmbulanceResponse.$_createMessage)
    ..aOM<Ambulance>(1, _omitFieldNames ? '' : 'ambulance',
        subBuilder: Ambulance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAmbulanceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAmbulanceResponse copyWith(
          void Function(UpdateAmbulanceResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateAmbulanceResponse))
          as UpdateAmbulanceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAmbulanceResponse() / UpdateAmbulanceResponse.new instead')
  static UpdateAmbulanceResponse create() => UpdateAmbulanceResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateAmbulanceResponse._();
  @$core.override
  UpdateAmbulanceResponse createEmptyInstance() => UpdateAmbulanceResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateAmbulanceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAmbulanceResponse>(
          UpdateAmbulanceResponse.$_createMessage);
  static UpdateAmbulanceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Ambulance get ambulance => $_getN(0);
  @$pb.TagNumber(1)
  set ambulance(Ambulance value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAmbulance() => $_has(0);
  @$pb.TagNumber(1)
  void clearAmbulance() => $_clearField(1);
  @$pb.TagNumber(1)
  Ambulance ensureAmbulance() => $_ensure(0);
}

class DeleteAmbulanceRequest extends $pb.GeneratedMessage {
  factory DeleteAmbulanceRequest({
    $core.String? id,
  }) {
    final result = DeleteAmbulanceRequest._();
    if (id != null) result.id = id;
    return result;
  }

  DeleteAmbulanceRequest._();

  factory DeleteAmbulanceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAmbulanceRequest()..mergeFromBuffer(data, registry);
  factory DeleteAmbulanceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAmbulanceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteAmbulanceRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: DeleteAmbulanceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAmbulanceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAmbulanceRequest copyWith(
          void Function(DeleteAmbulanceRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteAmbulanceRequest))
          as DeleteAmbulanceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteAmbulanceRequest() / DeleteAmbulanceRequest.new instead')
  static DeleteAmbulanceRequest create() => DeleteAmbulanceRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteAmbulanceRequest._();
  @$core.override
  DeleteAmbulanceRequest createEmptyInstance() => DeleteAmbulanceRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteAmbulanceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteAmbulanceRequest>(
          DeleteAmbulanceRequest.$_createMessage);
  static DeleteAmbulanceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);
}

class DeleteAmbulanceResponse extends $pb.GeneratedMessage {
  factory DeleteAmbulanceResponse() => DeleteAmbulanceResponse._();

  DeleteAmbulanceResponse._();

  factory DeleteAmbulanceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAmbulanceResponse()..mergeFromBuffer(data, registry);
  factory DeleteAmbulanceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAmbulanceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteAmbulanceResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: DeleteAmbulanceResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAmbulanceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAmbulanceResponse copyWith(
          void Function(DeleteAmbulanceResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteAmbulanceResponse))
          as DeleteAmbulanceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteAmbulanceResponse() / DeleteAmbulanceResponse.new instead')
  static DeleteAmbulanceResponse create() => DeleteAmbulanceResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteAmbulanceResponse._();
  @$core.override
  DeleteAmbulanceResponse createEmptyInstance() => DeleteAmbulanceResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteAmbulanceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteAmbulanceResponse>(
          DeleteAmbulanceResponse.$_createMessage);
  static DeleteAmbulanceResponse? _defaultInstance;
}

class UpdateAmbulanceStatusRequest extends $pb.GeneratedMessage {
  factory UpdateAmbulanceStatusRequest({
    $core.String? id,
    $2.AmbulanceStatus? newStatus,
  }) {
    final result = UpdateAmbulanceStatusRequest._();
    if (id != null) result.id = id;
    if (newStatus != null) result.newStatus = newStatus;
    return result;
  }

  UpdateAmbulanceStatusRequest._();

  factory UpdateAmbulanceStatusRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAmbulanceStatusRequest()..mergeFromBuffer(data, registry);
  factory UpdateAmbulanceStatusRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAmbulanceStatusRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAmbulanceStatusRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: UpdateAmbulanceStatusRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<$2.AmbulanceStatus>(2, _omitFieldNames ? '' : 'newStatus',
        enumValues: $2.AmbulanceStatus.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAmbulanceStatusRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAmbulanceStatusRequest copyWith(
          void Function(UpdateAmbulanceStatusRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateAmbulanceStatusRequest))
          as UpdateAmbulanceStatusRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAmbulanceStatusRequest() / UpdateAmbulanceStatusRequest.new instead')
  static UpdateAmbulanceStatusRequest create() =>
      UpdateAmbulanceStatusRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateAmbulanceStatusRequest._();
  @$core.override
  UpdateAmbulanceStatusRequest createEmptyInstance() =>
      UpdateAmbulanceStatusRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateAmbulanceStatusRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAmbulanceStatusRequest>(
          UpdateAmbulanceStatusRequest.$_createMessage);
  static UpdateAmbulanceStatusRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $2.AmbulanceStatus get newStatus => $_getN(1);
  @$pb.TagNumber(2)
  set newStatus($2.AmbulanceStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasNewStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearNewStatus() => $_clearField(2);
}

class UpdateAmbulanceStatusResponse extends $pb.GeneratedMessage {
  factory UpdateAmbulanceStatusResponse({
    Ambulance? ambulance,
  }) {
    final result = UpdateAmbulanceStatusResponse._();
    if (ambulance != null) result.ambulance = ambulance;
    return result;
  }

  UpdateAmbulanceStatusResponse._();

  factory UpdateAmbulanceStatusResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAmbulanceStatusResponse()..mergeFromBuffer(data, registry);
  factory UpdateAmbulanceStatusResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAmbulanceStatusResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAmbulanceStatusResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: UpdateAmbulanceStatusResponse.$_createMessage)
    ..aOM<Ambulance>(1, _omitFieldNames ? '' : 'ambulance',
        subBuilder: Ambulance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAmbulanceStatusResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAmbulanceStatusResponse copyWith(
          void Function(UpdateAmbulanceStatusResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateAmbulanceStatusResponse))
          as UpdateAmbulanceStatusResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAmbulanceStatusResponse() / UpdateAmbulanceStatusResponse.new instead')
  static UpdateAmbulanceStatusResponse create() =>
      UpdateAmbulanceStatusResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateAmbulanceStatusResponse._();
  @$core.override
  UpdateAmbulanceStatusResponse createEmptyInstance() =>
      UpdateAmbulanceStatusResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateAmbulanceStatusResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAmbulanceStatusResponse>(
          UpdateAmbulanceStatusResponse.$_createMessage);
  static UpdateAmbulanceStatusResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Ambulance get ambulance => $_getN(0);
  @$pb.TagNumber(1)
  set ambulance(Ambulance value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAmbulance() => $_has(0);
  @$pb.TagNumber(1)
  void clearAmbulance() => $_clearField(1);
  @$pb.TagNumber(1)
  Ambulance ensureAmbulance() => $_ensure(0);
}

class UpdateAmbulanceLocationRequest extends $pb.GeneratedMessage {
  factory UpdateAmbulanceLocationRequest({
    $core.String? id,
    $core.double? latitude,
    $core.double? longitude,
    $2.Location? location,
  }) {
    final result = UpdateAmbulanceLocationRequest._();
    if (id != null) result.id = id;
    if (latitude != null) result.latitude = latitude;
    if (longitude != null) result.longitude = longitude;
    if (location != null) result.location = location;
    return result;
  }

  UpdateAmbulanceLocationRequest._();

  factory UpdateAmbulanceLocationRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAmbulanceLocationRequest()..mergeFromBuffer(data, registry);
  factory UpdateAmbulanceLocationRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAmbulanceLocationRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAmbulanceLocationRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: UpdateAmbulanceLocationRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aD(2, _omitFieldNames ? '' : 'latitude')
    ..aD(3, _omitFieldNames ? '' : 'longitude')
    ..aOM<$2.Location>(4, _omitFieldNames ? '' : 'location',
        subBuilder: $2.Location.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAmbulanceLocationRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAmbulanceLocationRequest copyWith(
          void Function(UpdateAmbulanceLocationRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateAmbulanceLocationRequest))
          as UpdateAmbulanceLocationRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAmbulanceLocationRequest() / UpdateAmbulanceLocationRequest.new instead')
  static UpdateAmbulanceLocationRequest create() =>
      UpdateAmbulanceLocationRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateAmbulanceLocationRequest._();
  @$core.override
  UpdateAmbulanceLocationRequest createEmptyInstance() =>
      UpdateAmbulanceLocationRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateAmbulanceLocationRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAmbulanceLocationRequest>(
          UpdateAmbulanceLocationRequest.$_createMessage);
  static UpdateAmbulanceLocationRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.double get latitude => $_getN(1);
  @$pb.TagNumber(2)
  set latitude($core.double value) => $_setDouble(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLatitude() => $_has(1);
  @$pb.TagNumber(2)
  void clearLatitude() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.double get longitude => $_getN(2);
  @$pb.TagNumber(3)
  set longitude($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLongitude() => $_has(2);
  @$pb.TagNumber(3)
  void clearLongitude() => $_clearField(3);

  @$pb.TagNumber(4)
  $2.Location get location => $_getN(3);
  @$pb.TagNumber(4)
  set location($2.Location value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLocation() => $_has(3);
  @$pb.TagNumber(4)
  void clearLocation() => $_clearField(4);
  @$pb.TagNumber(4)
  $2.Location ensureLocation() => $_ensure(3);
}

class UpdateAmbulanceLocationResponse extends $pb.GeneratedMessage {
  factory UpdateAmbulanceLocationResponse({
    Ambulance? ambulance,
  }) {
    final result = UpdateAmbulanceLocationResponse._();
    if (ambulance != null) result.ambulance = ambulance;
    return result;
  }

  UpdateAmbulanceLocationResponse._();

  factory UpdateAmbulanceLocationResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAmbulanceLocationResponse()..mergeFromBuffer(data, registry);
  factory UpdateAmbulanceLocationResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAmbulanceLocationResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAmbulanceLocationResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.ambulance.v1'),
      createEmptyInstance: UpdateAmbulanceLocationResponse.$_createMessage)
    ..aOM<Ambulance>(1, _omitFieldNames ? '' : 'ambulance',
        subBuilder: Ambulance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAmbulanceLocationResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAmbulanceLocationResponse copyWith(
          void Function(UpdateAmbulanceLocationResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateAmbulanceLocationResponse))
          as UpdateAmbulanceLocationResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAmbulanceLocationResponse() / UpdateAmbulanceLocationResponse.new instead')
  static UpdateAmbulanceLocationResponse create() =>
      UpdateAmbulanceLocationResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateAmbulanceLocationResponse._();
  @$core.override
  UpdateAmbulanceLocationResponse createEmptyInstance() =>
      UpdateAmbulanceLocationResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateAmbulanceLocationResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAmbulanceLocationResponse>(
          UpdateAmbulanceLocationResponse.$_createMessage);
  static UpdateAmbulanceLocationResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Ambulance get ambulance => $_getN(0);
  @$pb.TagNumber(1)
  set ambulance(Ambulance value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAmbulance() => $_has(0);
  @$pb.TagNumber(1)
  void clearAmbulance() => $_clearField(1);
  @$pb.TagNumber(1)
  Ambulance ensureAmbulance() => $_ensure(0);
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
