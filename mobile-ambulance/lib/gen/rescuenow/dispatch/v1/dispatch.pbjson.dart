// This is a generated file - do not edit.
//
// Generated from rescuenow/dispatch/v1/dispatch.proto.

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

@$core.Deprecated('Use assignmentStatusDescriptor instead')
const AssignmentStatus$json = {
  '1': 'AssignmentStatus',
  '2': [
    {'1': 'ASSIGNMENT_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'ASSIGNMENT_STATUS_PENDING', '2': 1},
    {'1': 'ASSIGNMENT_STATUS_ACCEPTED', '2': 2},
    {'1': 'ASSIGNMENT_STATUS_REJECTED', '2': 3},
    {'1': 'ASSIGNMENT_STATUS_CANCELLED', '2': 4},
    {'1': 'ASSIGNMENT_STATUS_COMPLETED', '2': 5},
  ],
};

/// Descriptor for `AssignmentStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List assignmentStatusDescriptor = $convert.base64Decode(
    'ChBBc3NpZ25tZW50U3RhdHVzEiEKHUFTU0lHTk1FTlRfU1RBVFVTX1VOU1BFQ0lGSUVEEAASHQ'
    'oZQVNTSUdOTUVOVF9TVEFUVVNfUEVORElORxABEh4KGkFTU0lHTk1FTlRfU1RBVFVTX0FDQ0VQ'
    'VEVEEAISHgoaQVNTSUdOTUVOVF9TVEFUVVNfUkVKRUNURUQQAxIfChtBU1NJR05NRU5UX1NUQV'
    'RVU19DQU5DRUxMRUQQBBIfChtBU1NJR05NRU5UX1NUQVRVU19DT01QTEVURUQQBQ==');

@$core.Deprecated('Use assignmentEventTypeDescriptor instead')
const AssignmentEventType$json = {
  '1': 'AssignmentEventType',
  '2': [
    {'1': 'ASSIGNMENT_EVENT_TYPE_UNSPECIFIED', '2': 0},
    {'1': 'ASSIGNMENT_EVENT_TYPE_CREATED', '2': 1},
    {'1': 'ASSIGNMENT_EVENT_TYPE_UPDATED', '2': 2},
    {'1': 'ASSIGNMENT_EVENT_TYPE_CANCELLED', '2': 3},
  ],
};

/// Descriptor for `AssignmentEventType`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List assignmentEventTypeDescriptor = $convert.base64Decode(
    'ChNBc3NpZ25tZW50RXZlbnRUeXBlEiUKIUFTU0lHTk1FTlRfRVZFTlRfVFlQRV9VTlNQRUNJRk'
    'lFRBAAEiEKHUFTU0lHTk1FTlRfRVZFTlRfVFlQRV9DUkVBVEVEEAESIQodQVNTSUdOTUVOVF9F'
    'VkVOVF9UWVBFX1VQREFURUQQAhIjCh9BU1NJR05NRU5UX0VWRU5UX1RZUEVfQ0FOQ0VMTEVEEA'
    'M=');

@$core.Deprecated('Use assignmentDescriptor instead')
const Assignment$json = {
  '1': 'Assignment',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'emergency_id', '3': 2, '4': 1, '5': 9, '10': 'emergencyId'},
    {'1': 'ambulance_id', '3': 3, '4': 1, '5': 9, '10': 'ambulanceId'},
    {
      '1': 'status',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.dispatch.v1.AssignmentStatus',
      '10': 'status'
    },
    {
      '1': 'assigned_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'assignedAt'
    },
    {
      '1': 'responded_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'respondedAt'
    },
  ],
};

/// Descriptor for `Assignment`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List assignmentDescriptor = $convert.base64Decode(
    'CgpBc3NpZ25tZW50Eg4KAmlkGAEgASgJUgJpZBIhCgxlbWVyZ2VuY3lfaWQYAiABKAlSC2VtZX'
    'JnZW5jeUlkEiEKDGFtYnVsYW5jZV9pZBgDIAEoCVILYW1idWxhbmNlSWQSPwoGc3RhdHVzGAQg'
    'ASgOMicucmVzY3Vlbm93LmRpc3BhdGNoLnYxLkFzc2lnbm1lbnRTdGF0dXNSBnN0YXR1cxI7Cg'
    'thc3NpZ25lZF9hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCmFzc2lnbmVk'
    'QXQSPQoMcmVzcG9uZGVkX2F0GAYgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFILcm'
    'VzcG9uZGVkQXQ=');

@$core.Deprecated('Use assignAmbulanceRequestDescriptor instead')
const AssignAmbulanceRequest$json = {
  '1': 'AssignAmbulanceRequest',
  '2': [
    {'1': 'emergency_id', '3': 1, '4': 1, '5': 9, '10': 'emergencyId'},
    {'1': 'ambulance_id', '3': 2, '4': 1, '5': 9, '10': 'ambulanceId'},
  ],
};

/// Descriptor for `AssignAmbulanceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List assignAmbulanceRequestDescriptor =
    $convert.base64Decode(
        'ChZBc3NpZ25BbWJ1bGFuY2VSZXF1ZXN0EiEKDGVtZXJnZW5jeV9pZBgBIAEoCVILZW1lcmdlbm'
        'N5SWQSIQoMYW1idWxhbmNlX2lkGAIgASgJUgthbWJ1bGFuY2VJZA==');

@$core.Deprecated('Use assignAmbulanceResponseDescriptor instead')
const AssignAmbulanceResponse$json = {
  '1': 'AssignAmbulanceResponse',
  '2': [
    {
      '1': 'assignment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.dispatch.v1.Assignment',
      '10': 'assignment'
    },
  ],
};

/// Descriptor for `AssignAmbulanceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List assignAmbulanceResponseDescriptor =
    $convert.base64Decode(
        'ChdBc3NpZ25BbWJ1bGFuY2VSZXNwb25zZRJBCgphc3NpZ25tZW50GAEgASgLMiEucmVzY3Vlbm'
        '93LmRpc3BhdGNoLnYxLkFzc2lnbm1lbnRSCmFzc2lnbm1lbnQ=');

@$core.Deprecated('Use changeAssignmentAmbulanceRequestDescriptor instead')
const ChangeAssignmentAmbulanceRequest$json = {
  '1': 'ChangeAssignmentAmbulanceRequest',
  '2': [
    {'1': 'assignment_id', '3': 1, '4': 1, '5': 9, '10': 'assignmentId'},
    {'1': 'new_ambulance_id', '3': 2, '4': 1, '5': 9, '10': 'newAmbulanceId'},
  ],
};

/// Descriptor for `ChangeAssignmentAmbulanceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List changeAssignmentAmbulanceRequestDescriptor =
    $convert.base64Decode(
        'CiBDaGFuZ2VBc3NpZ25tZW50QW1idWxhbmNlUmVxdWVzdBIjCg1hc3NpZ25tZW50X2lkGAEgAS'
        'gJUgxhc3NpZ25tZW50SWQSKAoQbmV3X2FtYnVsYW5jZV9pZBgCIAEoCVIObmV3QW1idWxhbmNl'
        'SWQ=');

@$core.Deprecated('Use changeAssignmentAmbulanceResponseDescriptor instead')
const ChangeAssignmentAmbulanceResponse$json = {
  '1': 'ChangeAssignmentAmbulanceResponse',
  '2': [
    {
      '1': 'assignment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.dispatch.v1.Assignment',
      '10': 'assignment'
    },
  ],
};

/// Descriptor for `ChangeAssignmentAmbulanceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List changeAssignmentAmbulanceResponseDescriptor =
    $convert.base64Decode(
        'CiFDaGFuZ2VBc3NpZ25tZW50QW1idWxhbmNlUmVzcG9uc2USQQoKYXNzaWdubWVudBgBIAEoCz'
        'IhLnJlc2N1ZW5vdy5kaXNwYXRjaC52MS5Bc3NpZ25tZW50Ugphc3NpZ25tZW50');

@$core.Deprecated('Use cancelAssignmentRequestDescriptor instead')
const CancelAssignmentRequest$json = {
  '1': 'CancelAssignmentRequest',
  '2': [
    {'1': 'assignment_id', '3': 1, '4': 1, '5': 9, '10': 'assignmentId'},
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `CancelAssignmentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelAssignmentRequestDescriptor =
    $convert.base64Decode(
        'ChdDYW5jZWxBc3NpZ25tZW50UmVxdWVzdBIjCg1hc3NpZ25tZW50X2lkGAEgASgJUgxhc3NpZ2'
        '5tZW50SWQSFgoGcmVhc29uGAIgASgJUgZyZWFzb24=');

@$core.Deprecated('Use cancelAssignmentResponseDescriptor instead')
const CancelAssignmentResponse$json = {
  '1': 'CancelAssignmentResponse',
  '2': [
    {
      '1': 'assignment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.dispatch.v1.Assignment',
      '10': 'assignment'
    },
  ],
};

/// Descriptor for `CancelAssignmentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelAssignmentResponseDescriptor =
    $convert.base64Decode(
        'ChhDYW5jZWxBc3NpZ25tZW50UmVzcG9uc2USQQoKYXNzaWdubWVudBgBIAEoCzIhLnJlc2N1ZW'
        '5vdy5kaXNwYXRjaC52MS5Bc3NpZ25tZW50Ugphc3NpZ25tZW50');

@$core.Deprecated('Use respondToAssignmentRequestDescriptor instead')
const RespondToAssignmentRequest$json = {
  '1': 'RespondToAssignmentRequest',
  '2': [
    {'1': 'assignment_id', '3': 1, '4': 1, '5': 9, '10': 'assignmentId'},
    {'1': 'accepted', '3': 2, '4': 1, '5': 8, '10': 'accepted'},
    {'1': 'rejection_reason', '3': 3, '4': 1, '5': 9, '10': 'rejectionReason'},
  ],
};

/// Descriptor for `RespondToAssignmentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondToAssignmentRequestDescriptor =
    $convert.base64Decode(
        'ChpSZXNwb25kVG9Bc3NpZ25tZW50UmVxdWVzdBIjCg1hc3NpZ25tZW50X2lkGAEgASgJUgxhc3'
        'NpZ25tZW50SWQSGgoIYWNjZXB0ZWQYAiABKAhSCGFjY2VwdGVkEikKEHJlamVjdGlvbl9yZWFz'
        'b24YAyABKAlSD3JlamVjdGlvblJlYXNvbg==');

@$core.Deprecated('Use respondToAssignmentResponseDescriptor instead')
const RespondToAssignmentResponse$json = {
  '1': 'RespondToAssignmentResponse',
  '2': [
    {
      '1': 'assignment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.dispatch.v1.Assignment',
      '10': 'assignment'
    },
  ],
};

/// Descriptor for `RespondToAssignmentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondToAssignmentResponseDescriptor =
    $convert.base64Decode(
        'ChtSZXNwb25kVG9Bc3NpZ25tZW50UmVzcG9uc2USQQoKYXNzaWdubWVudBgBIAEoCzIhLnJlc2'
        'N1ZW5vdy5kaXNwYXRjaC52MS5Bc3NpZ25tZW50Ugphc3NpZ25tZW50');

@$core.Deprecated('Use updateInterventionStatusRequestDescriptor instead')
const UpdateInterventionStatusRequest$json = {
  '1': 'UpdateInterventionStatusRequest',
  '2': [
    {'1': 'assignment_id', '3': 1, '4': 1, '5': 9, '10': 'assignmentId'},
    {
      '1': 'new_status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.common.v1.EmergencyStatus',
      '10': 'newStatus'
    },
  ],
};

/// Descriptor for `UpdateInterventionStatusRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateInterventionStatusRequestDescriptor =
    $convert.base64Decode(
        'Ch9VcGRhdGVJbnRlcnZlbnRpb25TdGF0dXNSZXF1ZXN0EiMKDWFzc2lnbm1lbnRfaWQYASABKA'
        'lSDGFzc2lnbm1lbnRJZBJDCgpuZXdfc3RhdHVzGAIgASgOMiQucmVzY3Vlbm93LmNvbW1vbi52'
        'MS5FbWVyZ2VuY3lTdGF0dXNSCW5ld1N0YXR1cw==');

@$core.Deprecated('Use updateInterventionStatusResponseDescriptor instead')
const UpdateInterventionStatusResponse$json = {
  '1': 'UpdateInterventionStatusResponse',
  '2': [
    {
      '1': 'assignment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.dispatch.v1.Assignment',
      '10': 'assignment'
    },
  ],
};

/// Descriptor for `UpdateInterventionStatusResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateInterventionStatusResponseDescriptor =
    $convert.base64Decode(
        'CiBVcGRhdGVJbnRlcnZlbnRpb25TdGF0dXNSZXNwb25zZRJBCgphc3NpZ25tZW50GAEgASgLMi'
        'EucmVzY3Vlbm93LmRpc3BhdGNoLnYxLkFzc2lnbm1lbnRSCmFzc2lnbm1lbnQ=');

@$core.Deprecated('Use getAssignmentByIdRequestDescriptor instead')
const GetAssignmentByIdRequest$json = {
  '1': 'GetAssignmentByIdRequest',
  '2': [
    {'1': 'assignment_id', '3': 1, '4': 1, '5': 9, '10': 'assignmentId'},
  ],
};

/// Descriptor for `GetAssignmentByIdRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAssignmentByIdRequestDescriptor =
    $convert.base64Decode(
        'ChhHZXRBc3NpZ25tZW50QnlJZFJlcXVlc3QSIwoNYXNzaWdubWVudF9pZBgBIAEoCVIMYXNzaW'
        'dubWVudElk');

@$core.Deprecated('Use getAssignmentByIdResponseDescriptor instead')
const GetAssignmentByIdResponse$json = {
  '1': 'GetAssignmentByIdResponse',
  '2': [
    {
      '1': 'assignment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.dispatch.v1.Assignment',
      '10': 'assignment'
    },
  ],
};

/// Descriptor for `GetAssignmentByIdResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAssignmentByIdResponseDescriptor =
    $convert.base64Decode(
        'ChlHZXRBc3NpZ25tZW50QnlJZFJlc3BvbnNlEkEKCmFzc2lnbm1lbnQYASABKAsyIS5yZXNjdW'
        'Vub3cuZGlzcGF0Y2gudjEuQXNzaWdubWVudFIKYXNzaWdubWVudA==');

@$core.Deprecated('Use listAssignmentsRequestDescriptor instead')
const ListAssignmentsRequest$json = {
  '1': 'ListAssignmentsRequest',
  '2': [
    {'1': 'ambulance_id', '3': 1, '4': 1, '5': 9, '10': 'ambulanceId'},
    {'1': 'emergency_id', '3': 2, '4': 1, '5': 9, '10': 'emergencyId'},
    {
      '1': 'status_filter',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.dispatch.v1.AssignmentStatus',
      '10': 'statusFilter'
    },
  ],
};

/// Descriptor for `ListAssignmentsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAssignmentsRequestDescriptor = $convert.base64Decode(
    'ChZMaXN0QXNzaWdubWVudHNSZXF1ZXN0EiEKDGFtYnVsYW5jZV9pZBgBIAEoCVILYW1idWxhbm'
    'NlSWQSIQoMZW1lcmdlbmN5X2lkGAIgASgJUgtlbWVyZ2VuY3lJZBJMCg1zdGF0dXNfZmlsdGVy'
    'GAMgASgOMicucmVzY3Vlbm93LmRpc3BhdGNoLnYxLkFzc2lnbm1lbnRTdGF0dXNSDHN0YXR1c0'
    'ZpbHRlcg==');

@$core.Deprecated('Use listAssignmentsResponseDescriptor instead')
const ListAssignmentsResponse$json = {
  '1': 'ListAssignmentsResponse',
  '2': [
    {
      '1': 'assignments',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.rescuenow.dispatch.v1.Assignment',
      '10': 'assignments'
    },
  ],
};

/// Descriptor for `ListAssignmentsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAssignmentsResponseDescriptor =
    $convert.base64Decode(
        'ChdMaXN0QXNzaWdubWVudHNSZXNwb25zZRJDCgthc3NpZ25tZW50cxgBIAMoCzIhLnJlc2N1ZW'
        '5vdy5kaXNwYXRjaC52MS5Bc3NpZ25tZW50Ugthc3NpZ25tZW50cw==');

@$core.Deprecated('Use subscribeToAssignmentsRequestDescriptor instead')
const SubscribeToAssignmentsRequest$json = {
  '1': 'SubscribeToAssignmentsRequest',
  '2': [
    {'1': 'ambulance_id', '3': 1, '4': 1, '5': 9, '10': 'ambulanceId'},
  ],
};

/// Descriptor for `SubscribeToAssignmentsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List subscribeToAssignmentsRequestDescriptor =
    $convert.base64Decode(
        'Ch1TdWJzY3JpYmVUb0Fzc2lnbm1lbnRzUmVxdWVzdBIhCgxhbWJ1bGFuY2VfaWQYASABKAlSC2'
        'FtYnVsYW5jZUlk');

@$core.Deprecated('Use subscribeToAssignmentsResponseDescriptor instead')
const SubscribeToAssignmentsResponse$json = {
  '1': 'SubscribeToAssignmentsResponse',
  '2': [
    {
      '1': 'event_type',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.rescuenow.dispatch.v1.AssignmentEventType',
      '10': 'eventType'
    },
    {
      '1': 'assignment',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.rescuenow.dispatch.v1.Assignment',
      '10': 'assignment'
    },
  ],
};

/// Descriptor for `SubscribeToAssignmentsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List subscribeToAssignmentsResponseDescriptor =
    $convert.base64Decode(
        'Ch5TdWJzY3JpYmVUb0Fzc2lnbm1lbnRzUmVzcG9uc2USSQoKZXZlbnRfdHlwZRgBIAEoDjIqLn'
        'Jlc2N1ZW5vdy5kaXNwYXRjaC52MS5Bc3NpZ25tZW50RXZlbnRUeXBlUglldmVudFR5cGUSQQoK'
        'YXNzaWdubWVudBgCIAEoCzIhLnJlc2N1ZW5vdy5kaXNwYXRjaC52MS5Bc3NpZ25tZW50Ugphc3'
        'NpZ25tZW50');
