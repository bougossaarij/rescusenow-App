// This is a generated file - do not edit.
//
// Generated from rescuenow/emergency/v1/emergency.proto.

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

import 'emergency.pb.dart' as $0;

export 'emergency.pb.dart';

@$pb.GrpcServiceName('rescuenow.emergency.v1.EmergencyService')
class EmergencyServiceClient extends $grpc.Client {
  /// The hostname for this service.
  static const $core.String defaultHost = '';

  /// OAuth scopes needed for the client.
  static const $core.List<$core.String> oauthScopes = [
    '',
  ];

  EmergencyServiceClient(super.channel, {super.options, super.interceptors});

  $grpc.ResponseFuture<$0.CreateEmergencyResponse> createEmergency(
    $0.CreateEmergencyRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$createEmergency, request, options: options);
  }

  $grpc.ResponseFuture<$0.GetEmergencyResponse> getEmergency(
    $0.GetEmergencyRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$getEmergency, request, options: options);
  }

  $grpc.ResponseFuture<$0.ListEmergenciesResponse> listEmergencies(
    $0.ListEmergenciesRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$listEmergencies, request, options: options);
  }

  $grpc.ResponseFuture<$0.UpdateEmergencyStatusResponse> updateEmergencyStatus(
    $0.UpdateEmergencyStatusRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$updateEmergencyStatus, request, options: options);
  }

  $grpc.ResponseStream<$0.WatchEmergenciesResponse> watchEmergencies(
    $0.WatchEmergenciesRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createStreamingCall(
        _$watchEmergencies, $async.Stream.fromIterable([request]),
        options: options);
  }

  // method descriptors

  static final _$createEmergency =
      $grpc.ClientMethod<$0.CreateEmergencyRequest, $0.CreateEmergencyResponse>(
          '/rescuenow.emergency.v1.EmergencyService/CreateEmergency',
          ($0.CreateEmergencyRequest value) => value.writeToBuffer(),
          $0.CreateEmergencyResponse.fromBuffer);
  static final _$getEmergency =
      $grpc.ClientMethod<$0.GetEmergencyRequest, $0.GetEmergencyResponse>(
          '/rescuenow.emergency.v1.EmergencyService/GetEmergency',
          ($0.GetEmergencyRequest value) => value.writeToBuffer(),
          $0.GetEmergencyResponse.fromBuffer);
  static final _$listEmergencies =
      $grpc.ClientMethod<$0.ListEmergenciesRequest, $0.ListEmergenciesResponse>(
          '/rescuenow.emergency.v1.EmergencyService/ListEmergencies',
          ($0.ListEmergenciesRequest value) => value.writeToBuffer(),
          $0.ListEmergenciesResponse.fromBuffer);
  static final _$updateEmergencyStatus = $grpc.ClientMethod<
          $0.UpdateEmergencyStatusRequest, $0.UpdateEmergencyStatusResponse>(
      '/rescuenow.emergency.v1.EmergencyService/UpdateEmergencyStatus',
      ($0.UpdateEmergencyStatusRequest value) => value.writeToBuffer(),
      $0.UpdateEmergencyStatusResponse.fromBuffer);
  static final _$watchEmergencies = $grpc.ClientMethod<
          $0.WatchEmergenciesRequest, $0.WatchEmergenciesResponse>(
      '/rescuenow.emergency.v1.EmergencyService/WatchEmergencies',
      ($0.WatchEmergenciesRequest value) => value.writeToBuffer(),
      $0.WatchEmergenciesResponse.fromBuffer);
}

@$pb.GrpcServiceName('rescuenow.emergency.v1.EmergencyService')
abstract class EmergencyServiceBase extends $grpc.Service {
  $core.String get $name => 'rescuenow.emergency.v1.EmergencyService';

  EmergencyServiceBase() {
    $addMethod($grpc.ServiceMethod<$0.CreateEmergencyRequest,
            $0.CreateEmergencyResponse>(
        'CreateEmergency',
        createEmergency_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.CreateEmergencyRequest.fromBuffer(value),
        ($0.CreateEmergencyResponse value) => value.writeToBuffer()));
    $addMethod(
        $grpc.ServiceMethod<$0.GetEmergencyRequest, $0.GetEmergencyResponse>(
            'GetEmergency',
            getEmergency_Pre,
            false,
            false,
            ($core.List<$core.int> value) =>
                $0.GetEmergencyRequest.fromBuffer(value),
            ($0.GetEmergencyResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.ListEmergenciesRequest,
            $0.ListEmergenciesResponse>(
        'ListEmergencies',
        listEmergencies_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.ListEmergenciesRequest.fromBuffer(value),
        ($0.ListEmergenciesResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.UpdateEmergencyStatusRequest,
            $0.UpdateEmergencyStatusResponse>(
        'UpdateEmergencyStatus',
        updateEmergencyStatus_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.UpdateEmergencyStatusRequest.fromBuffer(value),
        ($0.UpdateEmergencyStatusResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.WatchEmergenciesRequest,
            $0.WatchEmergenciesResponse>(
        'WatchEmergencies',
        watchEmergencies_Pre,
        false,
        true,
        ($core.List<$core.int> value) =>
            $0.WatchEmergenciesRequest.fromBuffer(value),
        ($0.WatchEmergenciesResponse value) => value.writeToBuffer()));
  }

  $async.Future<$0.CreateEmergencyResponse> createEmergency_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.CreateEmergencyRequest> $request) async {
    return createEmergency($call, await $request);
  }

  $async.Future<$0.CreateEmergencyResponse> createEmergency(
      $grpc.ServiceCall call, $0.CreateEmergencyRequest request);

  $async.Future<$0.GetEmergencyResponse> getEmergency_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.GetEmergencyRequest> $request) async {
    return getEmergency($call, await $request);
  }

  $async.Future<$0.GetEmergencyResponse> getEmergency(
      $grpc.ServiceCall call, $0.GetEmergencyRequest request);

  $async.Future<$0.ListEmergenciesResponse> listEmergencies_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.ListEmergenciesRequest> $request) async {
    return listEmergencies($call, await $request);
  }

  $async.Future<$0.ListEmergenciesResponse> listEmergencies(
      $grpc.ServiceCall call, $0.ListEmergenciesRequest request);

  $async.Future<$0.UpdateEmergencyStatusResponse> updateEmergencyStatus_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.UpdateEmergencyStatusRequest> $request) async {
    return updateEmergencyStatus($call, await $request);
  }

  $async.Future<$0.UpdateEmergencyStatusResponse> updateEmergencyStatus(
      $grpc.ServiceCall call, $0.UpdateEmergencyStatusRequest request);

  $async.Stream<$0.WatchEmergenciesResponse> watchEmergencies_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.WatchEmergenciesRequest> $request) async* {
    yield* watchEmergencies($call, await $request);
  }

  $async.Stream<$0.WatchEmergenciesResponse> watchEmergencies(
      $grpc.ServiceCall call, $0.WatchEmergenciesRequest request);
}
