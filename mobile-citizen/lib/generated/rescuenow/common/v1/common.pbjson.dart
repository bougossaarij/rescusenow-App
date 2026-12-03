// This is a generated file - do not edit.
//
// Generated from rescuenow/common/v1/common.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports
// ignore_for_file: unused_import

import 'dart:convert' as $convert;
import 'dart:core' as $core;
import 'dart:typed_data' as $typed_data;

@$core.Deprecated('Use emergencyTypeDescriptor instead')
const EmergencyType$json = {
  '1': 'EmergencyType',
  '2': [
    {'1': 'EMERGENCY_TYPE_UNSPECIFIED', '2': 0},
    {'1': 'EMERGENCY_TYPE_ACCIDENT', '2': 1},
    {'1': 'EMERGENCY_TYPE_MEDICAL_EMERGENCY', '2': 2},
    {'1': 'EMERGENCY_TYPE_FIRE', '2': 3},
    {'1': 'EMERGENCY_TYPE_OTHER', '2': 4},
  ],
};

/// Descriptor for `EmergencyType`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List emergencyTypeDescriptor = $convert.base64Decode(
    'Cg1FbWVyZ2VuY3lUeXBlEh4KGkVNRVJHRU5DWV9UWVBFX1VOU1BFQ0lGSUVEEAASGwoXRU1FUk'
    'dFTkNZX1RZUEVfQUNDSURFTlQQARIkCiBFTUVSR0VOQ1lfVFlQRV9NRURJQ0FMX0VNRVJHRU5D'
    'WRACEhcKE0VNRVJHRU5DWV9UWVBFX0ZJUkUQAxIYChRFTUVSR0VOQ1lfVFlQRV9PVEhFUhAE');

@$core.Deprecated('Use emergencyStatusDescriptor instead')
const EmergencyStatus$json = {
  '1': 'EmergencyStatus',
  '2': [
    {'1': 'EMERGENCY_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'EMERGENCY_STATUS_REPORTED', '2': 1},
    {'1': 'EMERGENCY_STATUS_ASSIGNED', '2': 2},
    {'1': 'EMERGENCY_STATUS_ON_THE_WAY', '2': 3},
    {'1': 'EMERGENCY_STATUS_RESOLVED', '2': 4},
  ],
};

/// Descriptor for `EmergencyStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List emergencyStatusDescriptor = $convert.base64Decode(
    'Cg9FbWVyZ2VuY3lTdGF0dXMSIAocRU1FUkdFTkNZX1NUQVRVU19VTlNQRUNJRklFRBAAEh0KGU'
    'VNRVJHRU5DWV9TVEFUVVNfUkVQT1JURUQQARIdChlFTUVSR0VOQ1lfU1RBVFVTX0FTU0lHTkVE'
    'EAISHwobRU1FUkdFTkNZX1NUQVRVU19PTl9USEVfV0FZEAMSHQoZRU1FUkdFTkNZX1NUQVRVU1'
    '9SRVNPTFZFRBAE');

@$core.Deprecated('Use ambulanceStatusDescriptor instead')
const AmbulanceStatus$json = {
  '1': 'AmbulanceStatus',
  '2': [
    {'1': 'AMBULANCE_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'AMBULANCE_STATUS_AVAILABLE', '2': 1},
    {'1': 'AMBULANCE_STATUS_BUSY', '2': 2},
    {'1': 'AMBULANCE_STATUS_OFFLINE', '2': 3},
  ],
};

/// Descriptor for `AmbulanceStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List ambulanceStatusDescriptor = $convert.base64Decode(
    'Cg9BbWJ1bGFuY2VTdGF0dXMSIAocQU1CVUxBTkNFX1NUQVRVU19VTlNQRUNJRklFRBAAEh4KGk'
    'FNQlVMQU5DRV9TVEFUVVNfQVZBSUxBQkxFEAESGQoVQU1CVUxBTkNFX1NUQVRVU19CVVNZEAIS'
    'HAoYQU1CVUxBTkNFX1NUQVRVU19PRkZMSU5FEAM=');

@$core.Deprecated('Use userRoleDescriptor instead')
const UserRole$json = {
  '1': 'UserRole',
  '2': [
    {'1': 'USER_ROLE_UNSPECIFIED', '2': 0},
    {'1': 'USER_ROLE_CITIZEN', '2': 1},
    {'1': 'USER_ROLE_AMBULANCE', '2': 2},
    {'1': 'USER_ROLE_ADMIN', '2': 3},
    {'1': 'USER_ROLE_DISPATCH', '2': 4},
  ],
};

/// Descriptor for `UserRole`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List userRoleDescriptor = $convert.base64Decode(
    'CghVc2VyUm9sZRIZChVVU0VSX1JPTEVfVU5TUEVDSUZJRUQQABIVChFVU0VSX1JPTEVfQ0lUSV'
    'pFThABEhcKE1VTRVJfUk9MRV9BTUJVTEFOQ0UQAhITCg9VU0VSX1JPTEVfQURNSU4QAxIWChJV'
    'U0VSX1JPTEVfRElTUEFUQ0gQBA==');

@$core.Deprecated('Use locationDescriptor instead')
const Location$json = {
  '1': 'Location',
  '2': [
    {'1': 'latitude', '3': 1, '4': 1, '5': 1, '10': 'latitude'},
    {'1': 'longitude', '3': 2, '4': 1, '5': 1, '10': 'longitude'},
  ],
};

/// Descriptor for `Location`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List locationDescriptor = $convert.base64Decode(
    'CghMb2NhdGlvbhIaCghsYXRpdHVkZRgBIAEoAVIIbGF0aXR1ZGUSHAoJbG9uZ2l0dWRlGAIgAS'
    'gBUglsb25naXR1ZGU=');
