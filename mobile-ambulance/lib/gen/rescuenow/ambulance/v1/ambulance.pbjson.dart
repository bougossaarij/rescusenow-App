// This is a generated file - do not edit.
//
// Generated from rescuenow/ambulance/v1/ambulance.proto.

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

@$core.Deprecated('Use ambulanceDescriptor instead')
const Ambulance$json = {
  '1': 'Ambulance',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'plate_number', '3': 3, '4': 1, '5': 9, '10': 'plateNumber'},
    {'1': 'crew_name', '3': 4, '4': 1, '5': 9, '10': 'crewName'},
    {
      '1': 'status',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.common.v1.AmbulanceStatus',
      '10': 'status'
    },
    {'1': 'latitude', '3': 6, '4': 1, '5': 1, '10': 'latitude'},
    {'1': 'longitude', '3': 7, '4': 1, '5': 1, '10': 'longitude'},
    {
      '1': 'last_location_update',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastLocationUpdate'
    },
    {
      '1': 'created_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'name', '3': 10, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'location',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.common.v1.Location',
      '10': 'location'
    },
    {
      '1': 'location_updated_at',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'locationUpdatedAt'
    },
    {
      '1': 'updated_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
  ],
};

/// Descriptor for `Ambulance`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List ambulanceDescriptor = $convert.base64Decode(
    'CglBbWJ1bGFuY2USDgoCaWQYASABKAlSAmlkEhcKB3VzZXJfaWQYAiABKAlSBnVzZXJJZBIhCg'
    'xwbGF0ZV9udW1iZXIYAyABKAlSC3BsYXRlTnVtYmVyEhsKCWNyZXdfbmFtZRgEIAEoCVIIY3Jl'
    'd05hbWUSPAoGc3RhdHVzGAUgASgOMiQucmVzY3Vlbm93LmNvbW1vbi52MS5BbWJ1bGFuY2VTdG'
    'F0dXNSBnN0YXR1cxIaCghsYXRpdHVkZRgGIAEoAVIIbGF0aXR1ZGUSHAoJbG9uZ2l0dWRlGAcg'
    'ASgBUglsb25naXR1ZGUSTAoUbGFzdF9sb2NhdGlvbl91cGRhdGUYCCABKAsyGi5nb29nbGUucH'
    'JvdG9idWYuVGltZXN0YW1wUhJsYXN0TG9jYXRpb25VcGRhdGUSOQoKY3JlYXRlZF9hdBgJIAEo'
    'CzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdBISCgRuYW1lGAogASgJUg'
    'RuYW1lEjkKCGxvY2F0aW9uGAsgASgLMh0ucmVzY3Vlbm93LmNvbW1vbi52MS5Mb2NhdGlvblII'
    'bG9jYXRpb24SSgoTbG9jYXRpb25fdXBkYXRlZF9hdBgMIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi'
    '5UaW1lc3RhbXBSEWxvY2F0aW9uVXBkYXRlZEF0EjkKCnVwZGF0ZWRfYXQYDSABKAsyGi5nb29n'
    'bGUucHJvdG9idWYuVGltZXN0YW1wUgl1cGRhdGVkQXQ=');

@$core.Deprecated('Use createAmbulanceRequestDescriptor instead')
const CreateAmbulanceRequest$json = {
  '1': 'CreateAmbulanceRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'plate_number', '3': 2, '4': 1, '5': 9, '10': 'plateNumber'},
    {'1': 'crew_name', '3': 3, '4': 1, '5': 9, '10': 'crewName'},
    {'1': 'name', '3': 4, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'location',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.common.v1.Location',
      '10': 'location'
    },
  ],
};

/// Descriptor for `CreateAmbulanceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createAmbulanceRequestDescriptor = $convert.base64Decode(
    'ChZDcmVhdGVBbWJ1bGFuY2VSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIhCgxwbG'
    'F0ZV9udW1iZXIYAiABKAlSC3BsYXRlTnVtYmVyEhsKCWNyZXdfbmFtZRgDIAEoCVIIY3Jld05h'
    'bWUSEgoEbmFtZRgEIAEoCVIEbmFtZRI5Cghsb2NhdGlvbhgFIAEoCzIdLnJlc2N1ZW5vdy5jb2'
    '1tb24udjEuTG9jYXRpb25SCGxvY2F0aW9u');

@$core.Deprecated('Use createAmbulanceResponseDescriptor instead')
const CreateAmbulanceResponse$json = {
  '1': 'CreateAmbulanceResponse',
  '2': [
    {
      '1': 'ambulance',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.ambulance.v1.Ambulance',
      '10': 'ambulance'
    },
  ],
};

/// Descriptor for `CreateAmbulanceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createAmbulanceResponseDescriptor =
    $convert.base64Decode(
        'ChdDcmVhdGVBbWJ1bGFuY2VSZXNwb25zZRI/CglhbWJ1bGFuY2UYASABKAsyIS5yZXNjdWVub3'
        'cuYW1idWxhbmNlLnYxLkFtYnVsYW5jZVIJYW1idWxhbmNl');

@$core.Deprecated('Use getAmbulanceByIdRequestDescriptor instead')
const GetAmbulanceByIdRequest$json = {
  '1': 'GetAmbulanceByIdRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
  ],
};

/// Descriptor for `GetAmbulanceByIdRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAmbulanceByIdRequestDescriptor = $convert
    .base64Decode('ChdHZXRBbWJ1bGFuY2VCeUlkUmVxdWVzdBIOCgJpZBgBIAEoCVICaWQ=');

@$core.Deprecated('Use getAmbulanceByIdResponseDescriptor instead')
const GetAmbulanceByIdResponse$json = {
  '1': 'GetAmbulanceByIdResponse',
  '2': [
    {
      '1': 'ambulance',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.ambulance.v1.Ambulance',
      '10': 'ambulance'
    },
  ],
};

/// Descriptor for `GetAmbulanceByIdResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAmbulanceByIdResponseDescriptor =
    $convert.base64Decode(
        'ChhHZXRBbWJ1bGFuY2VCeUlkUmVzcG9uc2USPwoJYW1idWxhbmNlGAEgASgLMiEucmVzY3Vlbm'
        '93LmFtYnVsYW5jZS52MS5BbWJ1bGFuY2VSCWFtYnVsYW5jZQ==');

@$core.Deprecated('Use listAmbulancesRequestDescriptor instead')
const ListAmbulancesRequest$json = {
  '1': 'ListAmbulancesRequest',
  '2': [
    {
      '1': 'status_filter',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.common.v1.AmbulanceStatus',
      '10': 'statusFilter'
    },
  ],
};

/// Descriptor for `ListAmbulancesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAmbulancesRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0QW1idWxhbmNlc1JlcXVlc3QSSQoNc3RhdHVzX2ZpbHRlchgBIAEoDjIkLnJlc2N1ZW'
    '5vdy5jb21tb24udjEuQW1idWxhbmNlU3RhdHVzUgxzdGF0dXNGaWx0ZXI=');

@$core.Deprecated('Use listAmbulancesResponseDescriptor instead')
const ListAmbulancesResponse$json = {
  '1': 'ListAmbulancesResponse',
  '2': [
    {
      '1': 'ambulances',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.rescuenow.ambulance.v1.Ambulance',
      '10': 'ambulances'
    },
  ],
};

/// Descriptor for `ListAmbulancesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAmbulancesResponseDescriptor =
    $convert.base64Decode(
        'ChZMaXN0QW1idWxhbmNlc1Jlc3BvbnNlEkEKCmFtYnVsYW5jZXMYASADKAsyIS5yZXNjdWVub3'
        'cuYW1idWxhbmNlLnYxLkFtYnVsYW5jZVIKYW1idWxhbmNlcw==');

@$core.Deprecated('Use getAvailableAmbulancesRequestDescriptor instead')
const GetAvailableAmbulancesRequest$json = {
  '1': 'GetAvailableAmbulancesRequest',
};

/// Descriptor for `GetAvailableAmbulancesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAvailableAmbulancesRequestDescriptor =
    $convert.base64Decode('Ch1HZXRBdmFpbGFibGVBbWJ1bGFuY2VzUmVxdWVzdA==');

@$core.Deprecated('Use getAvailableAmbulancesResponseDescriptor instead')
const GetAvailableAmbulancesResponse$json = {
  '1': 'GetAvailableAmbulancesResponse',
  '2': [
    {
      '1': 'ambulances',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.rescuenow.ambulance.v1.Ambulance',
      '10': 'ambulances'
    },
  ],
};

/// Descriptor for `GetAvailableAmbulancesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAvailableAmbulancesResponseDescriptor =
    $convert.base64Decode(
        'Ch5HZXRBdmFpbGFibGVBbWJ1bGFuY2VzUmVzcG9uc2USQQoKYW1idWxhbmNlcxgBIAMoCzIhLn'
        'Jlc2N1ZW5vdy5hbWJ1bGFuY2UudjEuQW1idWxhbmNlUgphbWJ1bGFuY2Vz');

@$core.Deprecated('Use updateAmbulanceRequestDescriptor instead')
const UpdateAmbulanceRequest$json = {
  '1': 'UpdateAmbulanceRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'crew_name', '3': 2, '4': 1, '5': 9, '10': 'crewName'},
    {'1': 'plate_number', '3': 3, '4': 1, '5': 9, '10': 'plateNumber'},
    {'1': 'name', '3': 4, '4': 1, '5': 9, '10': 'name'},
  ],
};

/// Descriptor for `UpdateAmbulanceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAmbulanceRequestDescriptor = $convert.base64Decode(
    'ChZVcGRhdGVBbWJ1bGFuY2VSZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZBIbCgljcmV3X25hbWUYAi'
    'ABKAlSCGNyZXdOYW1lEiEKDHBsYXRlX251bWJlchgDIAEoCVILcGxhdGVOdW1iZXISEgoEbmFt'
    'ZRgEIAEoCVIEbmFtZQ==');

@$core.Deprecated('Use updateAmbulanceResponseDescriptor instead')
const UpdateAmbulanceResponse$json = {
  '1': 'UpdateAmbulanceResponse',
  '2': [
    {
      '1': 'ambulance',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.ambulance.v1.Ambulance',
      '10': 'ambulance'
    },
  ],
};

/// Descriptor for `UpdateAmbulanceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAmbulanceResponseDescriptor =
    $convert.base64Decode(
        'ChdVcGRhdGVBbWJ1bGFuY2VSZXNwb25zZRI/CglhbWJ1bGFuY2UYASABKAsyIS5yZXNjdWVub3'
        'cuYW1idWxhbmNlLnYxLkFtYnVsYW5jZVIJYW1idWxhbmNl');

@$core.Deprecated('Use deleteAmbulanceRequestDescriptor instead')
const DeleteAmbulanceRequest$json = {
  '1': 'DeleteAmbulanceRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
  ],
};

/// Descriptor for `DeleteAmbulanceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteAmbulanceRequestDescriptor = $convert
    .base64Decode('ChZEZWxldGVBbWJ1bGFuY2VSZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZA==');

@$core.Deprecated('Use deleteAmbulanceResponseDescriptor instead')
const DeleteAmbulanceResponse$json = {
  '1': 'DeleteAmbulanceResponse',
};

/// Descriptor for `DeleteAmbulanceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteAmbulanceResponseDescriptor =
    $convert.base64Decode('ChdEZWxldGVBbWJ1bGFuY2VSZXNwb25zZQ==');

@$core.Deprecated('Use updateAmbulanceStatusRequestDescriptor instead')
const UpdateAmbulanceStatusRequest$json = {
  '1': 'UpdateAmbulanceStatusRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'new_status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.common.v1.AmbulanceStatus',
      '10': 'newStatus'
    },
  ],
};

/// Descriptor for `UpdateAmbulanceStatusRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAmbulanceStatusRequestDescriptor =
    $convert.base64Decode(
        'ChxVcGRhdGVBbWJ1bGFuY2VTdGF0dXNSZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZBJDCgpuZXdfc3'
        'RhdHVzGAIgASgOMiQucmVzY3Vlbm93LmNvbW1vbi52MS5BbWJ1bGFuY2VTdGF0dXNSCW5ld1N0'
        'YXR1cw==');

@$core.Deprecated('Use updateAmbulanceStatusResponseDescriptor instead')
const UpdateAmbulanceStatusResponse$json = {
  '1': 'UpdateAmbulanceStatusResponse',
  '2': [
    {
      '1': 'ambulance',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.ambulance.v1.Ambulance',
      '10': 'ambulance'
    },
  ],
};

/// Descriptor for `UpdateAmbulanceStatusResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAmbulanceStatusResponseDescriptor =
    $convert.base64Decode(
        'Ch1VcGRhdGVBbWJ1bGFuY2VTdGF0dXNSZXNwb25zZRI/CglhbWJ1bGFuY2UYASABKAsyIS5yZX'
        'NjdWVub3cuYW1idWxhbmNlLnYxLkFtYnVsYW5jZVIJYW1idWxhbmNl');

@$core.Deprecated('Use updateAmbulanceLocationRequestDescriptor instead')
const UpdateAmbulanceLocationRequest$json = {
  '1': 'UpdateAmbulanceLocationRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'latitude', '3': 2, '4': 1, '5': 1, '10': 'latitude'},
    {'1': 'longitude', '3': 3, '4': 1, '5': 1, '10': 'longitude'},
    {
      '1': 'location',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.common.v1.Location',
      '10': 'location'
    },
  ],
};

/// Descriptor for `UpdateAmbulanceLocationRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAmbulanceLocationRequestDescriptor =
    $convert.base64Decode(
        'Ch5VcGRhdGVBbWJ1bGFuY2VMb2NhdGlvblJlcXVlc3QSDgoCaWQYASABKAlSAmlkEhoKCGxhdG'
        'l0dWRlGAIgASgBUghsYXRpdHVkZRIcCglsb25naXR1ZGUYAyABKAFSCWxvbmdpdHVkZRI5Cghs'
        'b2NhdGlvbhgEIAEoCzIdLnJlc2N1ZW5vdy5jb21tb24udjEuTG9jYXRpb25SCGxvY2F0aW9u');

@$core.Deprecated('Use updateAmbulanceLocationResponseDescriptor instead')
const UpdateAmbulanceLocationResponse$json = {
  '1': 'UpdateAmbulanceLocationResponse',
  '2': [
    {
      '1': 'ambulance',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.ambulance.v1.Ambulance',
      '10': 'ambulance'
    },
  ],
};

/// Descriptor for `UpdateAmbulanceLocationResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAmbulanceLocationResponseDescriptor =
    $convert.base64Decode(
        'Ch9VcGRhdGVBbWJ1bGFuY2VMb2NhdGlvblJlc3BvbnNlEj8KCWFtYnVsYW5jZRgBIAEoCzIhLn'
        'Jlc2N1ZW5vdy5hbWJ1bGFuY2UudjEuQW1idWxhbmNlUglhbWJ1bGFuY2U=');
