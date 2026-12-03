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

class AssignmentStatus extends $pb.ProtobufEnum {
  static const AssignmentStatus ASSIGNMENT_STATUS_UNSPECIFIED =
      AssignmentStatus._(
          0, _omitEnumNames ? '' : 'ASSIGNMENT_STATUS_UNSPECIFIED');
  static const AssignmentStatus ASSIGNMENT_STATUS_PENDING =
      AssignmentStatus._(1, _omitEnumNames ? '' : 'ASSIGNMENT_STATUS_PENDING');
  static const AssignmentStatus ASSIGNMENT_STATUS_ACCEPTED =
      AssignmentStatus._(2, _omitEnumNames ? '' : 'ASSIGNMENT_STATUS_ACCEPTED');
  static const AssignmentStatus ASSIGNMENT_STATUS_REJECTED =
      AssignmentStatus._(3, _omitEnumNames ? '' : 'ASSIGNMENT_STATUS_REJECTED');
  static const AssignmentStatus ASSIGNMENT_STATUS_CANCELLED =
      AssignmentStatus._(
          4, _omitEnumNames ? '' : 'ASSIGNMENT_STATUS_CANCELLED');
  static const AssignmentStatus ASSIGNMENT_STATUS_COMPLETED =
      AssignmentStatus._(
          5, _omitEnumNames ? '' : 'ASSIGNMENT_STATUS_COMPLETED');

  static const $core.List<AssignmentStatus> values = <AssignmentStatus>[
    ASSIGNMENT_STATUS_UNSPECIFIED,
    ASSIGNMENT_STATUS_PENDING,
    ASSIGNMENT_STATUS_ACCEPTED,
    ASSIGNMENT_STATUS_REJECTED,
    ASSIGNMENT_STATUS_CANCELLED,
    ASSIGNMENT_STATUS_COMPLETED,
  ];

  static final $core.List<AssignmentStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static AssignmentStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AssignmentStatus._(super.value, super.name);
}

class AssignmentEventType extends $pb.ProtobufEnum {
  static const AssignmentEventType ASSIGNMENT_EVENT_TYPE_UNSPECIFIED =
      AssignmentEventType._(
          0, _omitEnumNames ? '' : 'ASSIGNMENT_EVENT_TYPE_UNSPECIFIED');
  static const AssignmentEventType ASSIGNMENT_EVENT_TYPE_CREATED =
      AssignmentEventType._(
          1, _omitEnumNames ? '' : 'ASSIGNMENT_EVENT_TYPE_CREATED');
  static const AssignmentEventType ASSIGNMENT_EVENT_TYPE_UPDATED =
      AssignmentEventType._(
          2, _omitEnumNames ? '' : 'ASSIGNMENT_EVENT_TYPE_UPDATED');
  static const AssignmentEventType ASSIGNMENT_EVENT_TYPE_CANCELLED =
      AssignmentEventType._(
          3, _omitEnumNames ? '' : 'ASSIGNMENT_EVENT_TYPE_CANCELLED');

  static const $core.List<AssignmentEventType> values = <AssignmentEventType>[
    ASSIGNMENT_EVENT_TYPE_UNSPECIFIED,
    ASSIGNMENT_EVENT_TYPE_CREATED,
    ASSIGNMENT_EVENT_TYPE_UPDATED,
    ASSIGNMENT_EVENT_TYPE_CANCELLED,
  ];

  static final $core.List<AssignmentEventType?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static AssignmentEventType? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AssignmentEventType._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
