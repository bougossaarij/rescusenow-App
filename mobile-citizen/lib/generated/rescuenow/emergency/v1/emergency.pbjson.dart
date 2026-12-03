// This is a generated file - do not edit.
//
// Generated from rescuenow/emergency/v1/emergency.proto.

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

@$core.Deprecated('Use ambulanceSummaryDescriptor instead')
const AmbulanceSummary$json = {
  '1': 'AmbulanceSummary',
  '2': [
    {'1': 'ambulance_id', '3': 1, '4': 1, '5': 9, '10': 'ambulanceId'},
    {'1': 'plate_number', '3': 2, '4': 1, '5': 9, '10': 'plateNumber'},
    {'1': 'crew_name', '3': 3, '4': 1, '5': 9, '10': 'crewName'},
  ],
};

/// Descriptor for `AmbulanceSummary`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List ambulanceSummaryDescriptor = $convert.base64Decode(
    'ChBBbWJ1bGFuY2VTdW1tYXJ5EiEKDGFtYnVsYW5jZV9pZBgBIAEoCVILYW1idWxhbmNlSWQSIQ'
    'oMcGxhdGVfbnVtYmVyGAIgASgJUgtwbGF0ZU51bWJlchIbCgljcmV3X25hbWUYAyABKAlSCGNy'
    'ZXdOYW1l');

@$core.Deprecated('Use emergencyDescriptor instead')
const Emergency$json = {
  '1': 'Emergency',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'citizen_id', '3': 2, '4': 1, '5': 9, '10': 'citizenId'},
    {
      '1': 'type',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.emergency.v1.EmergencyType',
      '10': 'type'
    },
    {'1': 'description', '3': 4, '4': 1, '5': 9, '10': 'description'},
    {'1': 'latitude', '3': 5, '4': 1, '5': 1, '10': 'latitude'},
    {'1': 'longitude', '3': 6, '4': 1, '5': 1, '10': 'longitude'},
    {
      '1': 'status',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.emergency.v1.EmergencyStatus',
      '10': 'status'
    },
    {
      '1': 'reported_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'reportedAt'
    },
    {
      '1': 'assigned_ambulance',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.emergency.v1.AmbulanceSummary',
      '10': 'assignedAmbulance'
    },
  ],
};

/// Descriptor for `Emergency`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List emergencyDescriptor = $convert.base64Decode(
    'CglFbWVyZ2VuY3kSDgoCaWQYASABKAlSAmlkEh0KCmNpdGl6ZW5faWQYAiABKAlSCWNpdGl6ZW'
    '5JZBI5CgR0eXBlGAMgASgOMiUucmVzY3Vlbm93LmVtZXJnZW5jeS52MS5FbWVyZ2VuY3lUeXBl'
    'UgR0eXBlEiAKC2Rlc2NyaXB0aW9uGAQgASgJUgtkZXNjcmlwdGlvbhIaCghsYXRpdHVkZRgFIA'
    'EoAVIIbGF0aXR1ZGUSHAoJbG9uZ2l0dWRlGAYgASgBUglsb25naXR1ZGUSPwoGc3RhdHVzGAcg'
    'ASgOMicucmVzY3Vlbm93LmVtZXJnZW5jeS52MS5FbWVyZ2VuY3lTdGF0dXNSBnN0YXR1cxI7Cg'
    'tyZXBvcnRlZF9hdBgIIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCnJlcG9ydGVk'
    'QXQSVwoSYXNzaWduZWRfYW1idWxhbmNlGAkgASgLMigucmVzY3Vlbm93LmVtZXJnZW5jeS52MS'
    '5BbWJ1bGFuY2VTdW1tYXJ5UhFhc3NpZ25lZEFtYnVsYW5jZQ==');

@$core.Deprecated('Use createEmergencyRequestDescriptor instead')
const CreateEmergencyRequest$json = {
  '1': 'CreateEmergencyRequest',
  '2': [
    {'1': 'citizen_id', '3': 1, '4': 1, '5': 9, '10': 'citizenId'},
    {
      '1': 'type',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.emergency.v1.EmergencyType',
      '10': 'type'
    },
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {'1': 'latitude', '3': 4, '4': 1, '5': 1, '10': 'latitude'},
    {'1': 'longitude', '3': 5, '4': 1, '5': 1, '10': 'longitude'},
  ],
};

/// Descriptor for `CreateEmergencyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createEmergencyRequestDescriptor = $convert.base64Decode(
    'ChZDcmVhdGVFbWVyZ2VuY3lSZXF1ZXN0Eh0KCmNpdGl6ZW5faWQYASABKAlSCWNpdGl6ZW5JZB'
    'I5CgR0eXBlGAIgASgOMiUucmVzY3Vlbm93LmVtZXJnZW5jeS52MS5FbWVyZ2VuY3lUeXBlUgR0'
    'eXBlEiAKC2Rlc2NyaXB0aW9uGAMgASgJUgtkZXNjcmlwdGlvbhIaCghsYXRpdHVkZRgEIAEoAV'
    'IIbGF0aXR1ZGUSHAoJbG9uZ2l0dWRlGAUgASgBUglsb25naXR1ZGU=');

@$core.Deprecated('Use createEmergencyResponseDescriptor instead')
const CreateEmergencyResponse$json = {
  '1': 'CreateEmergencyResponse',
  '2': [
    {
      '1': 'emergency',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.emergency.v1.Emergency',
      '10': 'emergency'
    },
  ],
};

/// Descriptor for `CreateEmergencyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createEmergencyResponseDescriptor =
    $convert.base64Decode(
        'ChdDcmVhdGVFbWVyZ2VuY3lSZXNwb25zZRI/CgllbWVyZ2VuY3kYASABKAsyIS5yZXNjdWVub3'
        'cuZW1lcmdlbmN5LnYxLkVtZXJnZW5jeVIJZW1lcmdlbmN5');

@$core.Deprecated('Use getEmergencyRequestDescriptor instead')
const GetEmergencyRequest$json = {
  '1': 'GetEmergencyRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
  ],
};

/// Descriptor for `GetEmergencyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getEmergencyRequestDescriptor = $convert
    .base64Decode('ChNHZXRFbWVyZ2VuY3lSZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZA==');

@$core.Deprecated('Use getEmergencyResponseDescriptor instead')
const GetEmergencyResponse$json = {
  '1': 'GetEmergencyResponse',
  '2': [
    {
      '1': 'emergency',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.emergency.v1.Emergency',
      '10': 'emergency'
    },
  ],
};

/// Descriptor for `GetEmergencyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getEmergencyResponseDescriptor = $convert.base64Decode(
    'ChRHZXRFbWVyZ2VuY3lSZXNwb25zZRI/CgllbWVyZ2VuY3kYASABKAsyIS5yZXNjdWVub3cuZW'
    '1lcmdlbmN5LnYxLkVtZXJnZW5jeVIJZW1lcmdlbmN5');

@$core.Deprecated('Use listEmergenciesRequestDescriptor instead')
const ListEmergenciesRequest$json = {
  '1': 'ListEmergenciesRequest',
  '2': [
    {
      '1': 'status_filter',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.emergency.v1.EmergencyStatus',
      '10': 'statusFilter'
    },
  ],
};

/// Descriptor for `ListEmergenciesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listEmergenciesRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0RW1lcmdlbmNpZXNSZXF1ZXN0EkwKDXN0YXR1c19maWx0ZXIYASABKA4yJy5yZXNjdW'
        'Vub3cuZW1lcmdlbmN5LnYxLkVtZXJnZW5jeVN0YXR1c1IMc3RhdHVzRmlsdGVy');

@$core.Deprecated('Use listEmergenciesResponseDescriptor instead')
const ListEmergenciesResponse$json = {
  '1': 'ListEmergenciesResponse',
  '2': [
    {
      '1': 'emergencies',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.rescuenow.emergency.v1.Emergency',
      '10': 'emergencies'
    },
  ],
};

/// Descriptor for `ListEmergenciesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listEmergenciesResponseDescriptor =
    $convert.base64Decode(
        'ChdMaXN0RW1lcmdlbmNpZXNSZXNwb25zZRJDCgtlbWVyZ2VuY2llcxgBIAMoCzIhLnJlc2N1ZW'
        '5vdy5lbWVyZ2VuY3kudjEuRW1lcmdlbmN5UgtlbWVyZ2VuY2llcw==');

@$core.Deprecated('Use updateEmergencyStatusRequestDescriptor instead')
const UpdateEmergencyStatusRequest$json = {
  '1': 'UpdateEmergencyStatusRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'new_status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.emergency.v1.EmergencyStatus',
      '10': 'newStatus'
    },
    {
      '1': 'ambulance',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.emergency.v1.AmbulanceSummary',
      '10': 'ambulance'
    },
  ],
};

/// Descriptor for `UpdateEmergencyStatusRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateEmergencyStatusRequestDescriptor = $convert.base64Decode(
    'ChxVcGRhdGVFbWVyZ2VuY3lTdGF0dXNSZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZBJGCgpuZXdfc3'
    'RhdHVzGAIgASgOMicucmVzY3Vlbm93LmVtZXJnZW5jeS52MS5FbWVyZ2VuY3lTdGF0dXNSCW5l'
    'd1N0YXR1cxJGCglhbWJ1bGFuY2UYAyABKAsyKC5yZXNjdWVub3cuZW1lcmdlbmN5LnYxLkFtYn'
    'VsYW5jZVN1bW1hcnlSCWFtYnVsYW5jZQ==');

@$core.Deprecated('Use updateEmergencyStatusResponseDescriptor instead')
const UpdateEmergencyStatusResponse$json = {
  '1': 'UpdateEmergencyStatusResponse',
  '2': [
    {
      '1': 'emergency',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.emergency.v1.Emergency',
      '10': 'emergency'
    },
  ],
};

/// Descriptor for `UpdateEmergencyStatusResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateEmergencyStatusResponseDescriptor =
    $convert.base64Decode(
        'Ch1VcGRhdGVFbWVyZ2VuY3lTdGF0dXNSZXNwb25zZRI/CgllbWVyZ2VuY3kYASABKAsyIS5yZX'
        'NjdWVub3cuZW1lcmdlbmN5LnYxLkVtZXJnZW5jeVIJZW1lcmdlbmN5');

@$core.Deprecated('Use watchEmergenciesRequestDescriptor instead')
const WatchEmergenciesRequest$json = {
  '1': 'WatchEmergenciesRequest',
  '2': [
    {'1': 'emergency_id', '3': 1, '4': 1, '5': 9, '10': 'emergencyId'},
  ],
};

/// Descriptor for `WatchEmergenciesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List watchEmergenciesRequestDescriptor =
    $convert.base64Decode(
        'ChdXYXRjaEVtZXJnZW5jaWVzUmVxdWVzdBIhCgxlbWVyZ2VuY3lfaWQYASABKAlSC2VtZXJnZW'
        '5jeUlk');

@$core.Deprecated('Use watchEmergenciesResponseDescriptor instead')
const WatchEmergenciesResponse$json = {
  '1': 'WatchEmergenciesResponse',
  '2': [
    {
      '1': 'emergency',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.emergency.v1.Emergency',
      '10': 'emergency'
    },
  ],
};

/// Descriptor for `WatchEmergenciesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List watchEmergenciesResponseDescriptor =
    $convert.base64Decode(
        'ChhXYXRjaEVtZXJnZW5jaWVzUmVzcG9uc2USPwoJZW1lcmdlbmN5GAEgASgLMiEucmVzY3Vlbm'
        '93LmVtZXJnZW5jeS52MS5FbWVyZ2VuY3lSCWVtZXJnZW5jeQ==');
