// This is a generated file - do not edit.
//
// Generated from rescuenow/auth/v1/auth.proto.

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

@$core.Deprecated('Use ambulanceRegistrationStatusDescriptor instead')
const AmbulanceRegistrationStatus$json = {
  '1': 'AmbulanceRegistrationStatus',
  '2': [
    {'1': 'AMBULANCE_REGISTRATION_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'AMBULANCE_REGISTRATION_STATUS_PENDING', '2': 1},
    {'1': 'AMBULANCE_REGISTRATION_STATUS_APPROVED', '2': 2},
    {'1': 'AMBULANCE_REGISTRATION_STATUS_REJECTED', '2': 3},
  ],
};

/// Descriptor for `AmbulanceRegistrationStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List ambulanceRegistrationStatusDescriptor = $convert.base64Decode(
    'ChtBbWJ1bGFuY2VSZWdpc3RyYXRpb25TdGF0dXMSLQopQU1CVUxBTkNFX1JFR0lTVFJBVElPTl'
    '9TVEFUVVNfVU5TUEVDSUZJRUQQABIpCiVBTUJVTEFOQ0VfUkVHSVNUUkFUSU9OX1NUQVRVU19Q'
    'RU5ESU5HEAESKgomQU1CVUxBTkNFX1JFR0lTVFJBVElPTl9TVEFUVVNfQVBQUk9WRUQQAhIqCi'
    'ZBTUJVTEFOQ0VfUkVHSVNUUkFUSU9OX1NUQVRVU19SRUpFQ1RFRBAD');

@$core.Deprecated('Use userDescriptor instead')
const User$json = {
  '1': 'User',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'full_name', '3': 2, '4': 1, '5': 9, '10': 'fullName'},
    {'1': 'email', '3': 3, '4': 1, '5': 9, '10': 'email'},
    {
      '1': 'role',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.common.v1.UserRole',
      '10': 'role'
    },
    {
      '1': 'created_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `User`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List userDescriptor = $convert.base64Decode(
    'CgRVc2VyEg4KAmlkGAEgASgJUgJpZBIbCglmdWxsX25hbWUYAiABKAlSCGZ1bGxOYW1lEhQKBW'
    'VtYWlsGAMgASgJUgVlbWFpbBIxCgRyb2xlGAQgASgOMh0ucmVzY3Vlbm93LmNvbW1vbi52MS5V'
    'c2VyUm9sZVIEcm9sZRI5CgpjcmVhdGVkX2F0GAUgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbW'
    'VzdGFtcFIJY3JlYXRlZEF0');

@$core.Deprecated('Use registerRequestDescriptor instead')
const RegisterRequest$json = {
  '1': 'RegisterRequest',
  '2': [
    {'1': 'full_name', '3': 1, '4': 1, '5': 9, '10': 'fullName'},
    {'1': 'email', '3': 2, '4': 1, '5': 9, '10': 'email'},
    {'1': 'password', '3': 3, '4': 1, '5': 9, '10': 'password'},
  ],
};

/// Descriptor for `RegisterRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List registerRequestDescriptor = $convert.base64Decode(
    'Cg9SZWdpc3RlclJlcXVlc3QSGwoJZnVsbF9uYW1lGAEgASgJUghmdWxsTmFtZRIUCgVlbWFpbB'
    'gCIAEoCVIFZW1haWwSGgoIcGFzc3dvcmQYAyABKAlSCHBhc3N3b3Jk');

@$core.Deprecated('Use registerResponseDescriptor instead')
const RegisterResponse$json = {
  '1': 'RegisterResponse',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.auth.v1.User',
      '10': 'user'
    },
    {'1': 'access_token', '3': 2, '4': 1, '5': 9, '10': 'accessToken'},
  ],
};

/// Descriptor for `RegisterResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List registerResponseDescriptor = $convert.base64Decode(
    'ChBSZWdpc3RlclJlc3BvbnNlEisKBHVzZXIYASABKAsyFy5yZXNjdWVub3cuYXV0aC52MS5Vc2'
    'VyUgR1c2VyEiEKDGFjY2Vzc190b2tlbhgCIAEoCVILYWNjZXNzVG9rZW4=');

@$core.Deprecated('Use createUserRequestDescriptor instead')
const CreateUserRequest$json = {
  '1': 'CreateUserRequest',
  '2': [
    {'1': 'full_name', '3': 1, '4': 1, '5': 9, '10': 'fullName'},
    {'1': 'email', '3': 2, '4': 1, '5': 9, '10': 'email'},
    {'1': 'password', '3': 3, '4': 1, '5': 9, '10': 'password'},
    {
      '1': 'role',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.common.v1.UserRole',
      '10': 'role'
    },
  ],
};

/// Descriptor for `CreateUserRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createUserRequestDescriptor = $convert.base64Decode(
    'ChFDcmVhdGVVc2VyUmVxdWVzdBIbCglmdWxsX25hbWUYASABKAlSCGZ1bGxOYW1lEhQKBWVtYW'
    'lsGAIgASgJUgVlbWFpbBIaCghwYXNzd29yZBgDIAEoCVIIcGFzc3dvcmQSMQoEcm9sZRgEIAEo'
    'DjIdLnJlc2N1ZW5vdy5jb21tb24udjEuVXNlclJvbGVSBHJvbGU=');

@$core.Deprecated('Use createUserResponseDescriptor instead')
const CreateUserResponse$json = {
  '1': 'CreateUserResponse',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.auth.v1.User',
      '10': 'user'
    },
  ],
};

/// Descriptor for `CreateUserResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createUserResponseDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVVc2VyUmVzcG9uc2USKwoEdXNlchgBIAEoCzIXLnJlc2N1ZW5vdy5hdXRoLnYxLl'
    'VzZXJSBHVzZXI=');

@$core.Deprecated('Use ambulanceRegistrationRequestDescriptor instead')
const AmbulanceRegistrationRequest$json = {
  '1': 'AmbulanceRegistrationRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'full_name', '3': 2, '4': 1, '5': 9, '10': 'fullName'},
    {'1': 'email', '3': 3, '4': 1, '5': 9, '10': 'email'},
    {
      '1': 'status',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.auth.v1.AmbulanceRegistrationStatus',
      '10': 'status'
    },
    {
      '1': 'created_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'reviewed_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'reviewedAt'
    },
  ],
};

/// Descriptor for `AmbulanceRegistrationRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List ambulanceRegistrationRequestDescriptor = $convert.base64Decode(
    'ChxBbWJ1bGFuY2VSZWdpc3RyYXRpb25SZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZBIbCglmdWxsX2'
    '5hbWUYAiABKAlSCGZ1bGxOYW1lEhQKBWVtYWlsGAMgASgJUgVlbWFpbBJGCgZzdGF0dXMYBCAB'
    'KA4yLi5yZXNjdWVub3cuYXV0aC52MS5BbWJ1bGFuY2VSZWdpc3RyYXRpb25TdGF0dXNSBnN0YX'
    'R1cxI5CgpjcmVhdGVkX2F0GAUgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3Jl'
    'YXRlZEF0EjsKC3Jldmlld2VkX2F0GAYgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcF'
    'IKcmV2aWV3ZWRBdA==');

@$core.Deprecated('Use requestAmbulanceRegistrationRequestDescriptor instead')
const RequestAmbulanceRegistrationRequest$json = {
  '1': 'RequestAmbulanceRegistrationRequest',
  '2': [
    {'1': 'full_name', '3': 1, '4': 1, '5': 9, '10': 'fullName'},
    {'1': 'email', '3': 2, '4': 1, '5': 9, '10': 'email'},
    {'1': 'password', '3': 3, '4': 1, '5': 9, '10': 'password'},
  ],
};

/// Descriptor for `RequestAmbulanceRegistrationRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List requestAmbulanceRegistrationRequestDescriptor =
    $convert.base64Decode(
        'CiNSZXF1ZXN0QW1idWxhbmNlUmVnaXN0cmF0aW9uUmVxdWVzdBIbCglmdWxsX25hbWUYASABKA'
        'lSCGZ1bGxOYW1lEhQKBWVtYWlsGAIgASgJUgVlbWFpbBIaCghwYXNzd29yZBgDIAEoCVIIcGFz'
        'c3dvcmQ=');

@$core.Deprecated('Use requestAmbulanceRegistrationResponseDescriptor instead')
const RequestAmbulanceRegistrationResponse$json = {
  '1': 'RequestAmbulanceRegistrationResponse',
  '2': [
    {
      '1': 'request',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.auth.v1.AmbulanceRegistrationRequest',
      '10': 'request'
    },
  ],
};

/// Descriptor for `RequestAmbulanceRegistrationResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List requestAmbulanceRegistrationResponseDescriptor =
    $convert.base64Decode(
        'CiRSZXF1ZXN0QW1idWxhbmNlUmVnaXN0cmF0aW9uUmVzcG9uc2USSQoHcmVxdWVzdBgBIAEoCz'
        'IvLnJlc2N1ZW5vdy5hdXRoLnYxLkFtYnVsYW5jZVJlZ2lzdHJhdGlvblJlcXVlc3RSB3JlcXVl'
        'c3Q=');

@$core.Deprecated(
    'Use listAmbulanceRegistrationRequestsRequestDescriptor instead')
const ListAmbulanceRegistrationRequestsRequest$json = {
  '1': 'ListAmbulanceRegistrationRequestsRequest',
};

/// Descriptor for `ListAmbulanceRegistrationRequestsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAmbulanceRegistrationRequestsRequestDescriptor =
    $convert.base64Decode(
        'CihMaXN0QW1idWxhbmNlUmVnaXN0cmF0aW9uUmVxdWVzdHNSZXF1ZXN0');

@$core.Deprecated(
    'Use listAmbulanceRegistrationRequestsResponseDescriptor instead')
const ListAmbulanceRegistrationRequestsResponse$json = {
  '1': 'ListAmbulanceRegistrationRequestsResponse',
  '2': [
    {
      '1': 'requests',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.rescuenow.auth.v1.AmbulanceRegistrationRequest',
      '10': 'requests'
    },
  ],
};

/// Descriptor for `ListAmbulanceRegistrationRequestsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List
    listAmbulanceRegistrationRequestsResponseDescriptor = $convert.base64Decode(
        'CilMaXN0QW1idWxhbmNlUmVnaXN0cmF0aW9uUmVxdWVzdHNSZXNwb25zZRJLCghyZXF1ZXN0cx'
        'gBIAMoCzIvLnJlc2N1ZW5vdy5hdXRoLnYxLkFtYnVsYW5jZVJlZ2lzdHJhdGlvblJlcXVlc3RS'
        'CHJlcXVlc3Rz');

@$core.Deprecated(
    'Use reviewAmbulanceRegistrationRequestRequestDescriptor instead')
const ReviewAmbulanceRegistrationRequestRequest$json = {
  '1': 'ReviewAmbulanceRegistrationRequestRequest',
  '2': [
    {'1': 'request_id', '3': 1, '4': 1, '5': 9, '10': 'requestId'},
    {'1': 'approve', '3': 2, '4': 1, '5': 8, '10': 'approve'},
  ],
};

/// Descriptor for `ReviewAmbulanceRegistrationRequestRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List
    reviewAmbulanceRegistrationRequestRequestDescriptor = $convert.base64Decode(
        'CilSZXZpZXdBbWJ1bGFuY2VSZWdpc3RyYXRpb25SZXF1ZXN0UmVxdWVzdBIdCgpyZXF1ZXN0X2'
        'lkGAEgASgJUglyZXF1ZXN0SWQSGAoHYXBwcm92ZRgCIAEoCFIHYXBwcm92ZQ==');

@$core.Deprecated(
    'Use reviewAmbulanceRegistrationRequestResponseDescriptor instead')
const ReviewAmbulanceRegistrationRequestResponse$json = {
  '1': 'ReviewAmbulanceRegistrationRequestResponse',
  '2': [
    {
      '1': 'request',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.auth.v1.AmbulanceRegistrationRequest',
      '10': 'request'
    },
  ],
};

/// Descriptor for `ReviewAmbulanceRegistrationRequestResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List
    reviewAmbulanceRegistrationRequestResponseDescriptor =
    $convert.base64Decode(
        'CipSZXZpZXdBbWJ1bGFuY2VSZWdpc3RyYXRpb25SZXF1ZXN0UmVzcG9uc2USSQoHcmVxdWVzdB'
        'gBIAEoCzIvLnJlc2N1ZW5vdy5hdXRoLnYxLkFtYnVsYW5jZVJlZ2lzdHJhdGlvblJlcXVlc3RS'
        'B3JlcXVlc3Q=');

@$core.Deprecated('Use loginRequestDescriptor instead')
const LoginRequest$json = {
  '1': 'LoginRequest',
  '2': [
    {'1': 'email', '3': 1, '4': 1, '5': 9, '10': 'email'},
    {'1': 'password', '3': 2, '4': 1, '5': 9, '10': 'password'},
  ],
};

/// Descriptor for `LoginRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List loginRequestDescriptor = $convert.base64Decode(
    'CgxMb2dpblJlcXVlc3QSFAoFZW1haWwYASABKAlSBWVtYWlsEhoKCHBhc3N3b3JkGAIgASgJUg'
    'hwYXNzd29yZA==');

@$core.Deprecated('Use loginResponseDescriptor instead')
const LoginResponse$json = {
  '1': 'LoginResponse',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.auth.v1.User',
      '10': 'user'
    },
    {'1': 'access_token', '3': 2, '4': 1, '5': 9, '10': 'accessToken'},
  ],
};

/// Descriptor for `LoginResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List loginResponseDescriptor = $convert.base64Decode(
    'Cg1Mb2dpblJlc3BvbnNlEisKBHVzZXIYASABKAsyFy5yZXNjdWVub3cuYXV0aC52MS5Vc2VyUg'
    'R1c2VyEiEKDGFjY2Vzc190b2tlbhgCIAEoCVILYWNjZXNzVG9rZW4=');

@$core.Deprecated('Use logoutRequestDescriptor instead')
const LogoutRequest$json = {
  '1': 'LogoutRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `LogoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List logoutRequestDescriptor = $convert
    .base64Decode('Cg1Mb2dvdXRSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use logoutResponseDescriptor instead')
const LogoutResponse$json = {
  '1': 'LogoutResponse',
};

/// Descriptor for `LogoutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List logoutResponseDescriptor =
    $convert.base64Decode('Cg5Mb2dvdXRSZXNwb25zZQ==');

@$core.Deprecated('Use getProfileRequestDescriptor instead')
const GetProfileRequest$json = {
  '1': 'GetProfileRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `GetProfileRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getProfileRequestDescriptor = $convert.base64Decode(
    'ChFHZXRQcm9maWxlUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use getProfileResponseDescriptor instead')
const GetProfileResponse$json = {
  '1': 'GetProfileResponse',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.auth.v1.User',
      '10': 'user'
    },
  ],
};

/// Descriptor for `GetProfileResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getProfileResponseDescriptor = $convert.base64Decode(
    'ChJHZXRQcm9maWxlUmVzcG9uc2USKwoEdXNlchgBIAEoCzIXLnJlc2N1ZW5vdy5hdXRoLnYxLl'
    'VzZXJSBHVzZXI=');

@$core.Deprecated('Use updateProfileRequestDescriptor instead')
const UpdateProfileRequest$json = {
  '1': 'UpdateProfileRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'full_name', '3': 2, '4': 1, '5': 9, '10': 'fullName'},
    {'1': 'email', '3': 3, '4': 1, '5': 9, '10': 'email'},
  ],
};

/// Descriptor for `UpdateProfileRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateProfileRequestDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVQcm9maWxlUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSGwoJZnVsbF'
    '9uYW1lGAIgASgJUghmdWxsTmFtZRIUCgVlbWFpbBgDIAEoCVIFZW1haWw=');

@$core.Deprecated('Use updateProfileResponseDescriptor instead')
const UpdateProfileResponse$json = {
  '1': 'UpdateProfileResponse',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.auth.v1.User',
      '10': 'user'
    },
  ],
};

/// Descriptor for `UpdateProfileResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateProfileResponseDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVQcm9maWxlUmVzcG9uc2USKwoEdXNlchgBIAEoCzIXLnJlc2N1ZW5vdy5hdXRoLn'
    'YxLlVzZXJSBHVzZXI=');
