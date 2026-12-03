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

class EmergencyType extends $pb.ProtobufEnum {
  static const EmergencyType EMERGENCY_TYPE_UNSPECIFIED =
      EmergencyType._(0, _omitEnumNames ? '' : 'EMERGENCY_TYPE_UNSPECIFIED');
  static const EmergencyType EMERGENCY_TYPE_ACCIDENT =
      EmergencyType._(1, _omitEnumNames ? '' : 'EMERGENCY_TYPE_ACCIDENT');
  static const EmergencyType EMERGENCY_TYPE_MEDICAL_EMERGENCY = EmergencyType._(
      2, _omitEnumNames ? '' : 'EMERGENCY_TYPE_MEDICAL_EMERGENCY');
  static const EmergencyType EMERGENCY_TYPE_FIRE =
      EmergencyType._(3, _omitEnumNames ? '' : 'EMERGENCY_TYPE_FIRE');
  static const EmergencyType EMERGENCY_TYPE_OTHER =
      EmergencyType._(4, _omitEnumNames ? '' : 'EMERGENCY_TYPE_OTHER');

  static const $core.List<EmergencyType> values = <EmergencyType>[
    EMERGENCY_TYPE_UNSPECIFIED,
    EMERGENCY_TYPE_ACCIDENT,
    EMERGENCY_TYPE_MEDICAL_EMERGENCY,
    EMERGENCY_TYPE_FIRE,
    EMERGENCY_TYPE_OTHER,
  ];

  static final $core.List<EmergencyType?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static EmergencyType? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const EmergencyType._(super.value, super.name);
}

class EmergencyStatus extends $pb.ProtobufEnum {
  static const EmergencyStatus EMERGENCY_STATUS_UNSPECIFIED = EmergencyStatus._(
      0, _omitEnumNames ? '' : 'EMERGENCY_STATUS_UNSPECIFIED');
  static const EmergencyStatus EMERGENCY_STATUS_REPORTED =
      EmergencyStatus._(1, _omitEnumNames ? '' : 'EMERGENCY_STATUS_REPORTED');
  static const EmergencyStatus EMERGENCY_STATUS_ASSIGNED =
      EmergencyStatus._(2, _omitEnumNames ? '' : 'EMERGENCY_STATUS_ASSIGNED');
  static const EmergencyStatus EMERGENCY_STATUS_ON_THE_WAY =
      EmergencyStatus._(3, _omitEnumNames ? '' : 'EMERGENCY_STATUS_ON_THE_WAY');
  static const EmergencyStatus EMERGENCY_STATUS_RESOLVED =
      EmergencyStatus._(4, _omitEnumNames ? '' : 'EMERGENCY_STATUS_RESOLVED');

  static const $core.List<EmergencyStatus> values = <EmergencyStatus>[
    EMERGENCY_STATUS_UNSPECIFIED,
    EMERGENCY_STATUS_REPORTED,
    EMERGENCY_STATUS_ASSIGNED,
    EMERGENCY_STATUS_ON_THE_WAY,
    EMERGENCY_STATUS_RESOLVED,
  ];

  static final $core.List<EmergencyStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static EmergencyStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const EmergencyStatus._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
