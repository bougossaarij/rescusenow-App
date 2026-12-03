// This is a generated file - do not edit.
//
// Generated from rescuenow/auth/v1/auth.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

class AmbulanceRegistrationStatus extends $pb.ProtobufEnum {
  static const AmbulanceRegistrationStatus
      AMBULANCE_REGISTRATION_STATUS_UNSPECIFIED = AmbulanceRegistrationStatus._(
          0, _omitEnumNames ? '' : 'AMBULANCE_REGISTRATION_STATUS_UNSPECIFIED');
  static const AmbulanceRegistrationStatus
      AMBULANCE_REGISTRATION_STATUS_PENDING = AmbulanceRegistrationStatus._(
          1, _omitEnumNames ? '' : 'AMBULANCE_REGISTRATION_STATUS_PENDING');
  static const AmbulanceRegistrationStatus
      AMBULANCE_REGISTRATION_STATUS_APPROVED = AmbulanceRegistrationStatus._(
          2, _omitEnumNames ? '' : 'AMBULANCE_REGISTRATION_STATUS_APPROVED');
  static const AmbulanceRegistrationStatus
      AMBULANCE_REGISTRATION_STATUS_REJECTED = AmbulanceRegistrationStatus._(
          3, _omitEnumNames ? '' : 'AMBULANCE_REGISTRATION_STATUS_REJECTED');

  static const $core.List<AmbulanceRegistrationStatus> values =
      <AmbulanceRegistrationStatus>[
    AMBULANCE_REGISTRATION_STATUS_UNSPECIFIED,
    AMBULANCE_REGISTRATION_STATUS_PENDING,
    AMBULANCE_REGISTRATION_STATUS_APPROVED,
    AMBULANCE_REGISTRATION_STATUS_REJECTED,
  ];

  static final $core.List<AmbulanceRegistrationStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static AmbulanceRegistrationStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AmbulanceRegistrationStatus._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
