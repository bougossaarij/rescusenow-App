// This is a generated file - do not edit.
//
// Generated from rescuenow/dispatch/v1/dispatch.proto.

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

import '../../common/v1/common.pbenum.dart' as $2;
import 'dispatch.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'dispatch.pbenum.dart';

class Assignment extends $pb.GeneratedMessage {
  factory Assignment({
    $core.String? id,
    $core.String? emergencyId,
    $core.String? ambulanceId,
    AssignmentStatus? status,
    $1.Timestamp? assignedAt,
    $1.Timestamp? respondedAt,
  }) {
    final result = Assignment._();
    if (id != null) result.id = id;
    if (emergencyId != null) result.emergencyId = emergencyId;
    if (ambulanceId != null) result.ambulanceId = ambulanceId;
    if (status != null) result.status = status;
    if (assignedAt != null) result.assignedAt = assignedAt;
    if (respondedAt != null) result.respondedAt = respondedAt;
    return result;
  }

  Assignment._();

  factory Assignment.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Assignment()..mergeFromBuffer(data, registry);
  factory Assignment.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Assignment()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Assignment',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: Assignment.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'emergencyId')
    ..aOS(3, _omitFieldNames ? '' : 'ambulanceId')
    ..aE<AssignmentStatus>(4, _omitFieldNames ? '' : 'status',
        enumValues: AssignmentStatus.values)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'assignedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'respondedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Assignment clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Assignment copyWith(void Function(Assignment) updates) =>
      super.copyWith((message) => updates(message as Assignment)) as Assignment;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Assignment() / Assignment.new instead')
  static Assignment create() => Assignment._();
  static $pb.GeneratedMessage $_createMessage() => Assignment._();
  @$core.override
  Assignment createEmptyInstance() => Assignment._();
  @$core.pragma('dart2js:noInline')
  static Assignment getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Assignment>(Assignment.$_createMessage);
  static Assignment? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get emergencyId => $_getSZ(1);
  @$pb.TagNumber(2)
  set emergencyId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmergencyId() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmergencyId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get ambulanceId => $_getSZ(2);
  @$pb.TagNumber(3)
  set ambulanceId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAmbulanceId() => $_has(2);
  @$pb.TagNumber(3)
  void clearAmbulanceId() => $_clearField(3);

  @$pb.TagNumber(4)
  AssignmentStatus get status => $_getN(3);
  @$pb.TagNumber(4)
  set status(AssignmentStatus value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasStatus() => $_has(3);
  @$pb.TagNumber(4)
  void clearStatus() => $_clearField(4);

  @$pb.TagNumber(5)
  $1.Timestamp get assignedAt => $_getN(4);
  @$pb.TagNumber(5)
  set assignedAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAssignedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearAssignedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureAssignedAt() => $_ensure(4);

  @$pb.TagNumber(6)
  $1.Timestamp get respondedAt => $_getN(5);
  @$pb.TagNumber(6)
  set respondedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasRespondedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearRespondedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureRespondedAt() => $_ensure(5);
}

class AssignAmbulanceRequest extends $pb.GeneratedMessage {
  factory AssignAmbulanceRequest({
    $core.String? emergencyId,
    $core.String? ambulanceId,
  }) {
    final result = AssignAmbulanceRequest._();
    if (emergencyId != null) result.emergencyId = emergencyId;
    if (ambulanceId != null) result.ambulanceId = ambulanceId;
    return result;
  }

  AssignAmbulanceRequest._();

  factory AssignAmbulanceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssignAmbulanceRequest()..mergeFromBuffer(data, registry);
  factory AssignAmbulanceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssignAmbulanceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AssignAmbulanceRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: AssignAmbulanceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emergencyId')
    ..aOS(2, _omitFieldNames ? '' : 'ambulanceId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssignAmbulanceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssignAmbulanceRequest copyWith(
          void Function(AssignAmbulanceRequest) updates) =>
      super.copyWith((message) => updates(message as AssignAmbulanceRequest))
          as AssignAmbulanceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AssignAmbulanceRequest() / AssignAmbulanceRequest.new instead')
  static AssignAmbulanceRequest create() => AssignAmbulanceRequest._();
  static $pb.GeneratedMessage $_createMessage() => AssignAmbulanceRequest._();
  @$core.override
  AssignAmbulanceRequest createEmptyInstance() => AssignAmbulanceRequest._();
  @$core.pragma('dart2js:noInline')
  static AssignAmbulanceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AssignAmbulanceRequest>(
          AssignAmbulanceRequest.$_createMessage);
  static AssignAmbulanceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get emergencyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set emergencyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmergencyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmergencyId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get ambulanceId => $_getSZ(1);
  @$pb.TagNumber(2)
  set ambulanceId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAmbulanceId() => $_has(1);
  @$pb.TagNumber(2)
  void clearAmbulanceId() => $_clearField(2);
}

class AssignAmbulanceResponse extends $pb.GeneratedMessage {
  factory AssignAmbulanceResponse({
    Assignment? assignment,
  }) {
    final result = AssignAmbulanceResponse._();
    if (assignment != null) result.assignment = assignment;
    return result;
  }

  AssignAmbulanceResponse._();

  factory AssignAmbulanceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssignAmbulanceResponse()..mergeFromBuffer(data, registry);
  factory AssignAmbulanceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssignAmbulanceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AssignAmbulanceResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: AssignAmbulanceResponse.$_createMessage)
    ..aOM<Assignment>(1, _omitFieldNames ? '' : 'assignment',
        subBuilder: Assignment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssignAmbulanceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssignAmbulanceResponse copyWith(
          void Function(AssignAmbulanceResponse) updates) =>
      super.copyWith((message) => updates(message as AssignAmbulanceResponse))
          as AssignAmbulanceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AssignAmbulanceResponse() / AssignAmbulanceResponse.new instead')
  static AssignAmbulanceResponse create() => AssignAmbulanceResponse._();
  static $pb.GeneratedMessage $_createMessage() => AssignAmbulanceResponse._();
  @$core.override
  AssignAmbulanceResponse createEmptyInstance() => AssignAmbulanceResponse._();
  @$core.pragma('dart2js:noInline')
  static AssignAmbulanceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AssignAmbulanceResponse>(
          AssignAmbulanceResponse.$_createMessage);
  static AssignAmbulanceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Assignment get assignment => $_getN(0);
  @$pb.TagNumber(1)
  set assignment(Assignment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignment() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignment() => $_clearField(1);
  @$pb.TagNumber(1)
  Assignment ensureAssignment() => $_ensure(0);
}

class ChangeAssignmentAmbulanceRequest extends $pb.GeneratedMessage {
  factory ChangeAssignmentAmbulanceRequest({
    $core.String? assignmentId,
    $core.String? newAmbulanceId,
  }) {
    final result = ChangeAssignmentAmbulanceRequest._();
    if (assignmentId != null) result.assignmentId = assignmentId;
    if (newAmbulanceId != null) result.newAmbulanceId = newAmbulanceId;
    return result;
  }

  ChangeAssignmentAmbulanceRequest._();

  factory ChangeAssignmentAmbulanceRequest.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChangeAssignmentAmbulanceRequest()..mergeFromBuffer(data, registry);
  factory ChangeAssignmentAmbulanceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChangeAssignmentAmbulanceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChangeAssignmentAmbulanceRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: ChangeAssignmentAmbulanceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assignmentId')
    ..aOS(2, _omitFieldNames ? '' : 'newAmbulanceId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChangeAssignmentAmbulanceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChangeAssignmentAmbulanceRequest copyWith(
          void Function(ChangeAssignmentAmbulanceRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ChangeAssignmentAmbulanceRequest))
          as ChangeAssignmentAmbulanceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ChangeAssignmentAmbulanceRequest() / ChangeAssignmentAmbulanceRequest.new instead')
  static ChangeAssignmentAmbulanceRequest create() =>
      ChangeAssignmentAmbulanceRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ChangeAssignmentAmbulanceRequest._();
  @$core.override
  ChangeAssignmentAmbulanceRequest createEmptyInstance() =>
      ChangeAssignmentAmbulanceRequest._();
  @$core.pragma('dart2js:noInline')
  static ChangeAssignmentAmbulanceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChangeAssignmentAmbulanceRequest>(
          ChangeAssignmentAmbulanceRequest.$_createMessage);
  static ChangeAssignmentAmbulanceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assignmentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assignmentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignmentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignmentId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get newAmbulanceId => $_getSZ(1);
  @$pb.TagNumber(2)
  set newAmbulanceId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNewAmbulanceId() => $_has(1);
  @$pb.TagNumber(2)
  void clearNewAmbulanceId() => $_clearField(2);
}

class ChangeAssignmentAmbulanceResponse extends $pb.GeneratedMessage {
  factory ChangeAssignmentAmbulanceResponse({
    Assignment? assignment,
  }) {
    final result = ChangeAssignmentAmbulanceResponse._();
    if (assignment != null) result.assignment = assignment;
    return result;
  }

  ChangeAssignmentAmbulanceResponse._();

  factory ChangeAssignmentAmbulanceResponse.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChangeAssignmentAmbulanceResponse()..mergeFromBuffer(data, registry);
  factory ChangeAssignmentAmbulanceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChangeAssignmentAmbulanceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChangeAssignmentAmbulanceResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: ChangeAssignmentAmbulanceResponse.$_createMessage)
    ..aOM<Assignment>(1, _omitFieldNames ? '' : 'assignment',
        subBuilder: Assignment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChangeAssignmentAmbulanceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChangeAssignmentAmbulanceResponse copyWith(
          void Function(ChangeAssignmentAmbulanceResponse) updates) =>
      super.copyWith((message) =>
              updates(message as ChangeAssignmentAmbulanceResponse))
          as ChangeAssignmentAmbulanceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ChangeAssignmentAmbulanceResponse() / ChangeAssignmentAmbulanceResponse.new instead')
  static ChangeAssignmentAmbulanceResponse create() =>
      ChangeAssignmentAmbulanceResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ChangeAssignmentAmbulanceResponse._();
  @$core.override
  ChangeAssignmentAmbulanceResponse createEmptyInstance() =>
      ChangeAssignmentAmbulanceResponse._();
  @$core.pragma('dart2js:noInline')
  static ChangeAssignmentAmbulanceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChangeAssignmentAmbulanceResponse>(
          ChangeAssignmentAmbulanceResponse.$_createMessage);
  static ChangeAssignmentAmbulanceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Assignment get assignment => $_getN(0);
  @$pb.TagNumber(1)
  set assignment(Assignment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignment() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignment() => $_clearField(1);
  @$pb.TagNumber(1)
  Assignment ensureAssignment() => $_ensure(0);
}

class CancelAssignmentRequest extends $pb.GeneratedMessage {
  factory CancelAssignmentRequest({
    $core.String? assignmentId,
    $core.String? reason,
  }) {
    final result = CancelAssignmentRequest._();
    if (assignmentId != null) result.assignmentId = assignmentId;
    if (reason != null) result.reason = reason;
    return result;
  }

  CancelAssignmentRequest._();

  factory CancelAssignmentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelAssignmentRequest()..mergeFromBuffer(data, registry);
  factory CancelAssignmentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelAssignmentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelAssignmentRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: CancelAssignmentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assignmentId')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelAssignmentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelAssignmentRequest copyWith(
          void Function(CancelAssignmentRequest) updates) =>
      super.copyWith((message) => updates(message as CancelAssignmentRequest))
          as CancelAssignmentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelAssignmentRequest() / CancelAssignmentRequest.new instead')
  static CancelAssignmentRequest create() => CancelAssignmentRequest._();
  static $pb.GeneratedMessage $_createMessage() => CancelAssignmentRequest._();
  @$core.override
  CancelAssignmentRequest createEmptyInstance() => CancelAssignmentRequest._();
  @$core.pragma('dart2js:noInline')
  static CancelAssignmentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelAssignmentRequest>(
          CancelAssignmentRequest.$_createMessage);
  static CancelAssignmentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assignmentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assignmentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignmentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignmentId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

class CancelAssignmentResponse extends $pb.GeneratedMessage {
  factory CancelAssignmentResponse({
    Assignment? assignment,
  }) {
    final result = CancelAssignmentResponse._();
    if (assignment != null) result.assignment = assignment;
    return result;
  }

  CancelAssignmentResponse._();

  factory CancelAssignmentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelAssignmentResponse()..mergeFromBuffer(data, registry);
  factory CancelAssignmentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelAssignmentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelAssignmentResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: CancelAssignmentResponse.$_createMessage)
    ..aOM<Assignment>(1, _omitFieldNames ? '' : 'assignment',
        subBuilder: Assignment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelAssignmentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelAssignmentResponse copyWith(
          void Function(CancelAssignmentResponse) updates) =>
      super.copyWith((message) => updates(message as CancelAssignmentResponse))
          as CancelAssignmentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelAssignmentResponse() / CancelAssignmentResponse.new instead')
  static CancelAssignmentResponse create() => CancelAssignmentResponse._();
  static $pb.GeneratedMessage $_createMessage() => CancelAssignmentResponse._();
  @$core.override
  CancelAssignmentResponse createEmptyInstance() =>
      CancelAssignmentResponse._();
  @$core.pragma('dart2js:noInline')
  static CancelAssignmentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelAssignmentResponse>(
          CancelAssignmentResponse.$_createMessage);
  static CancelAssignmentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Assignment get assignment => $_getN(0);
  @$pb.TagNumber(1)
  set assignment(Assignment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignment() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignment() => $_clearField(1);
  @$pb.TagNumber(1)
  Assignment ensureAssignment() => $_ensure(0);
}

class RespondToAssignmentRequest extends $pb.GeneratedMessage {
  factory RespondToAssignmentRequest({
    $core.String? assignmentId,
    $core.bool? accepted,
    $core.String? rejectionReason,
  }) {
    final result = RespondToAssignmentRequest._();
    if (assignmentId != null) result.assignmentId = assignmentId;
    if (accepted != null) result.accepted = accepted;
    if (rejectionReason != null) result.rejectionReason = rejectionReason;
    return result;
  }

  RespondToAssignmentRequest._();

  factory RespondToAssignmentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToAssignmentRequest()..mergeFromBuffer(data, registry);
  factory RespondToAssignmentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToAssignmentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondToAssignmentRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: RespondToAssignmentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assignmentId')
    ..aOB(2, _omitFieldNames ? '' : 'accepted')
    ..aOS(3, _omitFieldNames ? '' : 'rejectionReason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToAssignmentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToAssignmentRequest copyWith(
          void Function(RespondToAssignmentRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RespondToAssignmentRequest))
          as RespondToAssignmentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondToAssignmentRequest() / RespondToAssignmentRequest.new instead')
  static RespondToAssignmentRequest create() => RespondToAssignmentRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondToAssignmentRequest._();
  @$core.override
  RespondToAssignmentRequest createEmptyInstance() =>
      RespondToAssignmentRequest._();
  @$core.pragma('dart2js:noInline')
  static RespondToAssignmentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondToAssignmentRequest>(
          RespondToAssignmentRequest.$_createMessage);
  static RespondToAssignmentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assignmentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assignmentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignmentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignmentId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get accepted => $_getBF(1);
  @$pb.TagNumber(2)
  set accepted($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAccepted() => $_has(1);
  @$pb.TagNumber(2)
  void clearAccepted() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get rejectionReason => $_getSZ(2);
  @$pb.TagNumber(3)
  set rejectionReason($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRejectionReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearRejectionReason() => $_clearField(3);
}

class RespondToAssignmentResponse extends $pb.GeneratedMessage {
  factory RespondToAssignmentResponse({
    Assignment? assignment,
  }) {
    final result = RespondToAssignmentResponse._();
    if (assignment != null) result.assignment = assignment;
    return result;
  }

  RespondToAssignmentResponse._();

  factory RespondToAssignmentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToAssignmentResponse()..mergeFromBuffer(data, registry);
  factory RespondToAssignmentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToAssignmentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondToAssignmentResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: RespondToAssignmentResponse.$_createMessage)
    ..aOM<Assignment>(1, _omitFieldNames ? '' : 'assignment',
        subBuilder: Assignment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToAssignmentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToAssignmentResponse copyWith(
          void Function(RespondToAssignmentResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RespondToAssignmentResponse))
          as RespondToAssignmentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondToAssignmentResponse() / RespondToAssignmentResponse.new instead')
  static RespondToAssignmentResponse create() =>
      RespondToAssignmentResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondToAssignmentResponse._();
  @$core.override
  RespondToAssignmentResponse createEmptyInstance() =>
      RespondToAssignmentResponse._();
  @$core.pragma('dart2js:noInline')
  static RespondToAssignmentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondToAssignmentResponse>(
          RespondToAssignmentResponse.$_createMessage);
  static RespondToAssignmentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Assignment get assignment => $_getN(0);
  @$pb.TagNumber(1)
  set assignment(Assignment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignment() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignment() => $_clearField(1);
  @$pb.TagNumber(1)
  Assignment ensureAssignment() => $_ensure(0);
}

class UpdateInterventionStatusRequest extends $pb.GeneratedMessage {
  factory UpdateInterventionStatusRequest({
    $core.String? assignmentId,
    $2.EmergencyStatus? newStatus,
  }) {
    final result = UpdateInterventionStatusRequest._();
    if (assignmentId != null) result.assignmentId = assignmentId;
    if (newStatus != null) result.newStatus = newStatus;
    return result;
  }

  UpdateInterventionStatusRequest._();

  factory UpdateInterventionStatusRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateInterventionStatusRequest()..mergeFromBuffer(data, registry);
  factory UpdateInterventionStatusRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateInterventionStatusRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateInterventionStatusRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: UpdateInterventionStatusRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assignmentId')
    ..aE<$2.EmergencyStatus>(2, _omitFieldNames ? '' : 'newStatus',
        enumValues: $2.EmergencyStatus.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateInterventionStatusRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateInterventionStatusRequest copyWith(
          void Function(UpdateInterventionStatusRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateInterventionStatusRequest))
          as UpdateInterventionStatusRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateInterventionStatusRequest() / UpdateInterventionStatusRequest.new instead')
  static UpdateInterventionStatusRequest create() =>
      UpdateInterventionStatusRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateInterventionStatusRequest._();
  @$core.override
  UpdateInterventionStatusRequest createEmptyInstance() =>
      UpdateInterventionStatusRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateInterventionStatusRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateInterventionStatusRequest>(
          UpdateInterventionStatusRequest.$_createMessage);
  static UpdateInterventionStatusRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assignmentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assignmentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignmentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignmentId() => $_clearField(1);

  @$pb.TagNumber(2)
  $2.EmergencyStatus get newStatus => $_getN(1);
  @$pb.TagNumber(2)
  set newStatus($2.EmergencyStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasNewStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearNewStatus() => $_clearField(2);
}

class UpdateInterventionStatusResponse extends $pb.GeneratedMessage {
  factory UpdateInterventionStatusResponse({
    Assignment? assignment,
  }) {
    final result = UpdateInterventionStatusResponse._();
    if (assignment != null) result.assignment = assignment;
    return result;
  }

  UpdateInterventionStatusResponse._();

  factory UpdateInterventionStatusResponse.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateInterventionStatusResponse()..mergeFromBuffer(data, registry);
  factory UpdateInterventionStatusResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateInterventionStatusResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateInterventionStatusResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: UpdateInterventionStatusResponse.$_createMessage)
    ..aOM<Assignment>(1, _omitFieldNames ? '' : 'assignment',
        subBuilder: Assignment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateInterventionStatusResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateInterventionStatusResponse copyWith(
          void Function(UpdateInterventionStatusResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateInterventionStatusResponse))
          as UpdateInterventionStatusResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateInterventionStatusResponse() / UpdateInterventionStatusResponse.new instead')
  static UpdateInterventionStatusResponse create() =>
      UpdateInterventionStatusResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateInterventionStatusResponse._();
  @$core.override
  UpdateInterventionStatusResponse createEmptyInstance() =>
      UpdateInterventionStatusResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateInterventionStatusResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateInterventionStatusResponse>(
          UpdateInterventionStatusResponse.$_createMessage);
  static UpdateInterventionStatusResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Assignment get assignment => $_getN(0);
  @$pb.TagNumber(1)
  set assignment(Assignment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignment() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignment() => $_clearField(1);
  @$pb.TagNumber(1)
  Assignment ensureAssignment() => $_ensure(0);
}

class GetAssignmentByIdRequest extends $pb.GeneratedMessage {
  factory GetAssignmentByIdRequest({
    $core.String? assignmentId,
  }) {
    final result = GetAssignmentByIdRequest._();
    if (assignmentId != null) result.assignmentId = assignmentId;
    return result;
  }

  GetAssignmentByIdRequest._();

  factory GetAssignmentByIdRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssignmentByIdRequest()..mergeFromBuffer(data, registry);
  factory GetAssignmentByIdRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssignmentByIdRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAssignmentByIdRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: GetAssignmentByIdRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assignmentId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssignmentByIdRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssignmentByIdRequest copyWith(
          void Function(GetAssignmentByIdRequest) updates) =>
      super.copyWith((message) => updates(message as GetAssignmentByIdRequest))
          as GetAssignmentByIdRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAssignmentByIdRequest() / GetAssignmentByIdRequest.new instead')
  static GetAssignmentByIdRequest create() => GetAssignmentByIdRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetAssignmentByIdRequest._();
  @$core.override
  GetAssignmentByIdRequest createEmptyInstance() =>
      GetAssignmentByIdRequest._();
  @$core.pragma('dart2js:noInline')
  static GetAssignmentByIdRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAssignmentByIdRequest>(
          GetAssignmentByIdRequest.$_createMessage);
  static GetAssignmentByIdRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assignmentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assignmentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignmentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignmentId() => $_clearField(1);
}

class GetAssignmentByIdResponse extends $pb.GeneratedMessage {
  factory GetAssignmentByIdResponse({
    Assignment? assignment,
  }) {
    final result = GetAssignmentByIdResponse._();
    if (assignment != null) result.assignment = assignment;
    return result;
  }

  GetAssignmentByIdResponse._();

  factory GetAssignmentByIdResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssignmentByIdResponse()..mergeFromBuffer(data, registry);
  factory GetAssignmentByIdResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssignmentByIdResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAssignmentByIdResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: GetAssignmentByIdResponse.$_createMessage)
    ..aOM<Assignment>(1, _omitFieldNames ? '' : 'assignment',
        subBuilder: Assignment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssignmentByIdResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssignmentByIdResponse copyWith(
          void Function(GetAssignmentByIdResponse) updates) =>
      super.copyWith((message) => updates(message as GetAssignmentByIdResponse))
          as GetAssignmentByIdResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAssignmentByIdResponse() / GetAssignmentByIdResponse.new instead')
  static GetAssignmentByIdResponse create() => GetAssignmentByIdResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetAssignmentByIdResponse._();
  @$core.override
  GetAssignmentByIdResponse createEmptyInstance() =>
      GetAssignmentByIdResponse._();
  @$core.pragma('dart2js:noInline')
  static GetAssignmentByIdResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAssignmentByIdResponse>(
          GetAssignmentByIdResponse.$_createMessage);
  static GetAssignmentByIdResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Assignment get assignment => $_getN(0);
  @$pb.TagNumber(1)
  set assignment(Assignment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignment() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignment() => $_clearField(1);
  @$pb.TagNumber(1)
  Assignment ensureAssignment() => $_ensure(0);
}

class ListAssignmentsRequest extends $pb.GeneratedMessage {
  factory ListAssignmentsRequest({
    $core.String? ambulanceId,
    $core.String? emergencyId,
    AssignmentStatus? statusFilter,
  }) {
    final result = ListAssignmentsRequest._();
    if (ambulanceId != null) result.ambulanceId = ambulanceId;
    if (emergencyId != null) result.emergencyId = emergencyId;
    if (statusFilter != null) result.statusFilter = statusFilter;
    return result;
  }

  ListAssignmentsRequest._();

  factory ListAssignmentsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAssignmentsRequest()..mergeFromBuffer(data, registry);
  factory ListAssignmentsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAssignmentsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAssignmentsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: ListAssignmentsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'ambulanceId')
    ..aOS(2, _omitFieldNames ? '' : 'emergencyId')
    ..aE<AssignmentStatus>(3, _omitFieldNames ? '' : 'statusFilter',
        enumValues: AssignmentStatus.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAssignmentsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAssignmentsRequest copyWith(
          void Function(ListAssignmentsRequest) updates) =>
      super.copyWith((message) => updates(message as ListAssignmentsRequest))
          as ListAssignmentsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAssignmentsRequest() / ListAssignmentsRequest.new instead')
  static ListAssignmentsRequest create() => ListAssignmentsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListAssignmentsRequest._();
  @$core.override
  ListAssignmentsRequest createEmptyInstance() => ListAssignmentsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAssignmentsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAssignmentsRequest>(
          ListAssignmentsRequest.$_createMessage);
  static ListAssignmentsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get ambulanceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set ambulanceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAmbulanceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAmbulanceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get emergencyId => $_getSZ(1);
  @$pb.TagNumber(2)
  set emergencyId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmergencyId() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmergencyId() => $_clearField(2);

  @$pb.TagNumber(3)
  AssignmentStatus get statusFilter => $_getN(2);
  @$pb.TagNumber(3)
  set statusFilter(AssignmentStatus value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasStatusFilter() => $_has(2);
  @$pb.TagNumber(3)
  void clearStatusFilter() => $_clearField(3);
}

class ListAssignmentsResponse extends $pb.GeneratedMessage {
  factory ListAssignmentsResponse({
    $core.Iterable<Assignment>? assignments,
  }) {
    final result = ListAssignmentsResponse._();
    if (assignments != null) result.assignments.addAll(assignments);
    return result;
  }

  ListAssignmentsResponse._();

  factory ListAssignmentsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAssignmentsResponse()..mergeFromBuffer(data, registry);
  factory ListAssignmentsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAssignmentsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAssignmentsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: ListAssignmentsResponse.$_createMessage)
    ..pPM<Assignment>(1, _omitFieldNames ? '' : 'assignments',
        subBuilder: Assignment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAssignmentsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAssignmentsResponse copyWith(
          void Function(ListAssignmentsResponse) updates) =>
      super.copyWith((message) => updates(message as ListAssignmentsResponse))
          as ListAssignmentsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAssignmentsResponse() / ListAssignmentsResponse.new instead')
  static ListAssignmentsResponse create() => ListAssignmentsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListAssignmentsResponse._();
  @$core.override
  ListAssignmentsResponse createEmptyInstance() => ListAssignmentsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAssignmentsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAssignmentsResponse>(
          ListAssignmentsResponse.$_createMessage);
  static ListAssignmentsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Assignment> get assignments => $_getList(0);
}

class SubscribeToAssignmentsRequest extends $pb.GeneratedMessage {
  factory SubscribeToAssignmentsRequest({
    $core.String? ambulanceId,
  }) {
    final result = SubscribeToAssignmentsRequest._();
    if (ambulanceId != null) result.ambulanceId = ambulanceId;
    return result;
  }

  SubscribeToAssignmentsRequest._();

  factory SubscribeToAssignmentsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubscribeToAssignmentsRequest()..mergeFromBuffer(data, registry);
  factory SubscribeToAssignmentsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubscribeToAssignmentsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubscribeToAssignmentsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: SubscribeToAssignmentsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'ambulanceId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubscribeToAssignmentsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubscribeToAssignmentsRequest copyWith(
          void Function(SubscribeToAssignmentsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as SubscribeToAssignmentsRequest))
          as SubscribeToAssignmentsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SubscribeToAssignmentsRequest() / SubscribeToAssignmentsRequest.new instead')
  static SubscribeToAssignmentsRequest create() =>
      SubscribeToAssignmentsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SubscribeToAssignmentsRequest._();
  @$core.override
  SubscribeToAssignmentsRequest createEmptyInstance() =>
      SubscribeToAssignmentsRequest._();
  @$core.pragma('dart2js:noInline')
  static SubscribeToAssignmentsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SubscribeToAssignmentsRequest>(
          SubscribeToAssignmentsRequest.$_createMessage);
  static SubscribeToAssignmentsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get ambulanceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set ambulanceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAmbulanceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAmbulanceId() => $_clearField(1);
}

class SubscribeToAssignmentsResponse extends $pb.GeneratedMessage {
  factory SubscribeToAssignmentsResponse({
    AssignmentEventType? eventType,
    Assignment? assignment,
  }) {
    final result = SubscribeToAssignmentsResponse._();
    if (eventType != null) result.eventType = eventType;
    if (assignment != null) result.assignment = assignment;
    return result;
  }

  SubscribeToAssignmentsResponse._();

  factory SubscribeToAssignmentsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubscribeToAssignmentsResponse()..mergeFromBuffer(data, registry);
  factory SubscribeToAssignmentsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubscribeToAssignmentsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubscribeToAssignmentsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'rescuenow.dispatch.v1'),
      createEmptyInstance: SubscribeToAssignmentsResponse.$_createMessage)
    ..aE<AssignmentEventType>(1, _omitFieldNames ? '' : 'eventType',
        enumValues: AssignmentEventType.values)
    ..aOM<Assignment>(2, _omitFieldNames ? '' : 'assignment',
        subBuilder: Assignment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubscribeToAssignmentsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubscribeToAssignmentsResponse copyWith(
          void Function(SubscribeToAssignmentsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as SubscribeToAssignmentsResponse))
          as SubscribeToAssignmentsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SubscribeToAssignmentsResponse() / SubscribeToAssignmentsResponse.new instead')
  static SubscribeToAssignmentsResponse create() =>
      SubscribeToAssignmentsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SubscribeToAssignmentsResponse._();
  @$core.override
  SubscribeToAssignmentsResponse createEmptyInstance() =>
      SubscribeToAssignmentsResponse._();
  @$core.pragma('dart2js:noInline')
  static SubscribeToAssignmentsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SubscribeToAssignmentsResponse>(
          SubscribeToAssignmentsResponse.$_createMessage);
  static SubscribeToAssignmentsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AssignmentEventType get eventType => $_getN(0);
  @$pb.TagNumber(1)
  set eventType(AssignmentEventType value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEventType() => $_has(0);
  @$pb.TagNumber(1)
  void clearEventType() => $_clearField(1);

  @$pb.TagNumber(2)
  Assignment get assignment => $_getN(1);
  @$pb.TagNumber(2)
  set assignment(Assignment value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAssignment() => $_has(1);
  @$pb.TagNumber(2)
  void clearAssignment() => $_clearField(2);
  @$pb.TagNumber(2)
  Assignment ensureAssignment() => $_ensure(1);
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
