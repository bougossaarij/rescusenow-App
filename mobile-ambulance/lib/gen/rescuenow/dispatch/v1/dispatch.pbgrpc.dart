// This is a generated file - do not edit.
//
// Generated from rescuenow/dispatch/v1/dispatch.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:grpc/service_api.dart' as $grpc;
import 'package:protobuf/protobuf.dart' as $pb;

import 'dispatch.pb.dart' as $0;

export 'dispatch.pb.dart';

@$pb.GrpcServiceName('rescuenow.dispatch.v1.DispatchService')
class DispatchServiceClient extends $grpc.Client {
  /// The hostname for this service.
  static const $core.String defaultHost = '';

  /// OAuth scopes needed for the client.
  static const $core.List<$core.String> oauthScopes = [
    '',
  ];

  DispatchServiceClient(super.channel, {super.options, super.interceptors});

  $grpc.ResponseFuture<$0.AssignAmbulanceResponse> assignAmbulance(
    $0.AssignAmbulanceRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$assignAmbulance, request, options: options);
  }

  $grpc.ResponseFuture<$0.ChangeAssignmentAmbulanceResponse>
      changeAssignmentAmbulance(
    $0.ChangeAssignmentAmbulanceRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$changeAssignmentAmbulance, request,
        options: options);
  }

  $grpc.ResponseFuture<$0.CancelAssignmentResponse> cancelAssignment(
    $0.CancelAssignmentRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$cancelAssignment, request, options: options);
  }

  $grpc.ResponseFuture<$0.RespondToAssignmentResponse> respondToAssignment(
    $0.RespondToAssignmentRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$respondToAssignment, request, options: options);
  }

  $grpc.ResponseFuture<$0.UpdateInterventionStatusResponse>
      updateInterventionStatus(
    $0.UpdateInterventionStatusRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$updateInterventionStatus, request,
        options: options);
  }

  $grpc.ResponseFuture<$0.GetAssignmentByIdResponse> getAssignmentById(
    $0.GetAssignmentByIdRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$getAssignmentById, request, options: options);
  }

  $grpc.ResponseFuture<$0.ListAssignmentsResponse> listAssignments(
    $0.ListAssignmentsRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$listAssignments, request, options: options);
  }

  $grpc.ResponseStream<$0.SubscribeToAssignmentsResponse>
      subscribeToAssignments(
    $0.SubscribeToAssignmentsRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createStreamingCall(
        _$subscribeToAssignments, $async.Stream.fromIterable([request]),
        options: options);
  }

  // method descriptors

  static final _$assignAmbulance =
      $grpc.ClientMethod<$0.AssignAmbulanceRequest, $0.AssignAmbulanceResponse>(
          '/rescuenow.dispatch.v1.DispatchService/AssignAmbulance',
          ($0.AssignAmbulanceRequest value) => value.writeToBuffer(),
          $0.AssignAmbulanceResponse.fromBuffer);
  static final _$changeAssignmentAmbulance = $grpc.ClientMethod<
          $0.ChangeAssignmentAmbulanceRequest,
          $0.ChangeAssignmentAmbulanceResponse>(
      '/rescuenow.dispatch.v1.DispatchService/ChangeAssignmentAmbulance',
      ($0.ChangeAssignmentAmbulanceRequest value) => value.writeToBuffer(),
      $0.ChangeAssignmentAmbulanceResponse.fromBuffer);
  static final _$cancelAssignment = $grpc.ClientMethod<
          $0.CancelAssignmentRequest, $0.CancelAssignmentResponse>(
      '/rescuenow.dispatch.v1.DispatchService/CancelAssignment',
      ($0.CancelAssignmentRequest value) => value.writeToBuffer(),
      $0.CancelAssignmentResponse.fromBuffer);
  static final _$respondToAssignment = $grpc.ClientMethod<
          $0.RespondToAssignmentRequest, $0.RespondToAssignmentResponse>(
      '/rescuenow.dispatch.v1.DispatchService/RespondToAssignment',
      ($0.RespondToAssignmentRequest value) => value.writeToBuffer(),
      $0.RespondToAssignmentResponse.fromBuffer);
  static final _$updateInterventionStatus = $grpc.ClientMethod<
          $0.UpdateInterventionStatusRequest,
          $0.UpdateInterventionStatusResponse>(
      '/rescuenow.dispatch.v1.DispatchService/UpdateInterventionStatus',
      ($0.UpdateInterventionStatusRequest value) => value.writeToBuffer(),
      $0.UpdateInterventionStatusResponse.fromBuffer);
  static final _$getAssignmentById = $grpc.ClientMethod<
          $0.GetAssignmentByIdRequest, $0.GetAssignmentByIdResponse>(
      '/rescuenow.dispatch.v1.DispatchService/GetAssignmentById',
      ($0.GetAssignmentByIdRequest value) => value.writeToBuffer(),
      $0.GetAssignmentByIdResponse.fromBuffer);
  static final _$listAssignments =
      $grpc.ClientMethod<$0.ListAssignmentsRequest, $0.ListAssignmentsResponse>(
          '/rescuenow.dispatch.v1.DispatchService/ListAssignments',
          ($0.ListAssignmentsRequest value) => value.writeToBuffer(),
          $0.ListAssignmentsResponse.fromBuffer);
  static final _$subscribeToAssignments = $grpc.ClientMethod<
          $0.SubscribeToAssignmentsRequest, $0.SubscribeToAssignmentsResponse>(
      '/rescuenow.dispatch.v1.DispatchService/SubscribeToAssignments',
      ($0.SubscribeToAssignmentsRequest value) => value.writeToBuffer(),
      $0.SubscribeToAssignmentsResponse.fromBuffer);
}

@$pb.GrpcServiceName('rescuenow.dispatch.v1.DispatchService')
abstract class DispatchServiceBase extends $grpc.Service {
  $core.String get $name => 'rescuenow.dispatch.v1.DispatchService';

  DispatchServiceBase() {
    $addMethod($grpc.ServiceMethod<$0.AssignAmbulanceRequest,
            $0.AssignAmbulanceResponse>(
        'AssignAmbulance',
        assignAmbulance_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.AssignAmbulanceRequest.fromBuffer(value),
        ($0.AssignAmbulanceResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.ChangeAssignmentAmbulanceRequest,
            $0.ChangeAssignmentAmbulanceResponse>(
        'ChangeAssignmentAmbulance',
        changeAssignmentAmbulance_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.ChangeAssignmentAmbulanceRequest.fromBuffer(value),
        ($0.ChangeAssignmentAmbulanceResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.CancelAssignmentRequest,
            $0.CancelAssignmentResponse>(
        'CancelAssignment',
        cancelAssignment_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.CancelAssignmentRequest.fromBuffer(value),
        ($0.CancelAssignmentResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.RespondToAssignmentRequest,
            $0.RespondToAssignmentResponse>(
        'RespondToAssignment',
        respondToAssignment_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.RespondToAssignmentRequest.fromBuffer(value),
        ($0.RespondToAssignmentResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.UpdateInterventionStatusRequest,
            $0.UpdateInterventionStatusResponse>(
        'UpdateInterventionStatus',
        updateInterventionStatus_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.UpdateInterventionStatusRequest.fromBuffer(value),
        ($0.UpdateInterventionStatusResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.GetAssignmentByIdRequest,
            $0.GetAssignmentByIdResponse>(
        'GetAssignmentById',
        getAssignmentById_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.GetAssignmentByIdRequest.fromBuffer(value),
        ($0.GetAssignmentByIdResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.ListAssignmentsRequest,
            $0.ListAssignmentsResponse>(
        'ListAssignments',
        listAssignments_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.ListAssignmentsRequest.fromBuffer(value),
        ($0.ListAssignmentsResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.SubscribeToAssignmentsRequest,
            $0.SubscribeToAssignmentsResponse>(
        'SubscribeToAssignments',
        subscribeToAssignments_Pre,
        false,
        true,
        ($core.List<$core.int> value) =>
            $0.SubscribeToAssignmentsRequest.fromBuffer(value),
        ($0.SubscribeToAssignmentsResponse value) => value.writeToBuffer()));
  }

  $async.Future<$0.AssignAmbulanceResponse> assignAmbulance_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.AssignAmbulanceRequest> $request) async {
    return assignAmbulance($call, await $request);
  }

  $async.Future<$0.AssignAmbulanceResponse> assignAmbulance(
      $grpc.ServiceCall call, $0.AssignAmbulanceRequest request);

  $async.Future<$0.ChangeAssignmentAmbulanceResponse>
      changeAssignmentAmbulance_Pre($grpc.ServiceCall $call,
          $async.Future<$0.ChangeAssignmentAmbulanceRequest> $request) async {
    return changeAssignmentAmbulance($call, await $request);
  }

  $async.Future<$0.ChangeAssignmentAmbulanceResponse> changeAssignmentAmbulance(
      $grpc.ServiceCall call, $0.ChangeAssignmentAmbulanceRequest request);

  $async.Future<$0.CancelAssignmentResponse> cancelAssignment_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.CancelAssignmentRequest> $request) async {
    return cancelAssignment($call, await $request);
  }

  $async.Future<$0.CancelAssignmentResponse> cancelAssignment(
      $grpc.ServiceCall call, $0.CancelAssignmentRequest request);

  $async.Future<$0.RespondToAssignmentResponse> respondToAssignment_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.RespondToAssignmentRequest> $request) async {
    return respondToAssignment($call, await $request);
  }

  $async.Future<$0.RespondToAssignmentResponse> respondToAssignment(
      $grpc.ServiceCall call, $0.RespondToAssignmentRequest request);

  $async.Future<$0.UpdateInterventionStatusResponse>
      updateInterventionStatus_Pre($grpc.ServiceCall $call,
          $async.Future<$0.UpdateInterventionStatusRequest> $request) async {
    return updateInterventionStatus($call, await $request);
  }

  $async.Future<$0.UpdateInterventionStatusResponse> updateInterventionStatus(
      $grpc.ServiceCall call, $0.UpdateInterventionStatusRequest request);

  $async.Future<$0.GetAssignmentByIdResponse> getAssignmentById_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.GetAssignmentByIdRequest> $request) async {
    return getAssignmentById($call, await $request);
  }

  $async.Future<$0.GetAssignmentByIdResponse> getAssignmentById(
      $grpc.ServiceCall call, $0.GetAssignmentByIdRequest request);

  $async.Future<$0.ListAssignmentsResponse> listAssignments_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.ListAssignmentsRequest> $request) async {
    return listAssignments($call, await $request);
  }

  $async.Future<$0.ListAssignmentsResponse> listAssignments(
      $grpc.ServiceCall call, $0.ListAssignmentsRequest request);

  $async.Stream<$0.SubscribeToAssignmentsResponse> subscribeToAssignments_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.SubscribeToAssignmentsRequest> $request) async* {
    yield* subscribeToAssignments($call, await $request);
  }

  $async.Stream<$0.SubscribeToAssignmentsResponse> subscribeToAssignments(
      $grpc.ServiceCall call, $0.SubscribeToAssignmentsRequest request);
}
