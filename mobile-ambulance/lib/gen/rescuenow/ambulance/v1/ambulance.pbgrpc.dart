// This is a generated file - do not edit.
//
// Generated from rescuenow/ambulance/v1/ambulance.proto.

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

import 'ambulance.pb.dart' as $0;

export 'ambulance.pb.dart';

@$pb.GrpcServiceName('rescuenow.ambulance.v1.AmbulanceService')
class AmbulanceServiceClient extends $grpc.Client {
  /// The hostname for this service.
  static const $core.String defaultHost = '';

  /// OAuth scopes needed for the client.
  static const $core.List<$core.String> oauthScopes = [
    '',
  ];

  AmbulanceServiceClient(super.channel, {super.options, super.interceptors});

  $grpc.ResponseFuture<$0.CreateAmbulanceResponse> createAmbulance(
    $0.CreateAmbulanceRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$createAmbulance, request, options: options);
  }

  $grpc.ResponseFuture<$0.GetAmbulanceByIdResponse> getAmbulanceById(
    $0.GetAmbulanceByIdRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$getAmbulanceById, request, options: options);
  }

  $grpc.ResponseFuture<$0.ListAmbulancesResponse> listAmbulances(
    $0.ListAmbulancesRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$listAmbulances, request, options: options);
  }

  $grpc.ResponseFuture<$0.GetAvailableAmbulancesResponse>
      getAvailableAmbulances(
    $0.GetAvailableAmbulancesRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$getAvailableAmbulances, request,
        options: options);
  }

  $grpc.ResponseFuture<$0.UpdateAmbulanceResponse> updateAmbulance(
    $0.UpdateAmbulanceRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$updateAmbulance, request, options: options);
  }

  $grpc.ResponseFuture<$0.DeleteAmbulanceResponse> deleteAmbulance(
    $0.DeleteAmbulanceRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$deleteAmbulance, request, options: options);
  }

  $grpc.ResponseFuture<$0.UpdateAmbulanceStatusResponse> updateAmbulanceStatus(
    $0.UpdateAmbulanceStatusRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$updateAmbulanceStatus, request, options: options);
  }

  $grpc.ResponseFuture<$0.UpdateAmbulanceLocationResponse>
      updateAmbulanceLocation(
    $0.UpdateAmbulanceLocationRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$updateAmbulanceLocation, request,
        options: options);
  }

  // method descriptors

  static final _$createAmbulance =
      $grpc.ClientMethod<$0.CreateAmbulanceRequest, $0.CreateAmbulanceResponse>(
          '/rescuenow.ambulance.v1.AmbulanceService/CreateAmbulance',
          ($0.CreateAmbulanceRequest value) => value.writeToBuffer(),
          $0.CreateAmbulanceResponse.fromBuffer);
  static final _$getAmbulanceById = $grpc.ClientMethod<
          $0.GetAmbulanceByIdRequest, $0.GetAmbulanceByIdResponse>(
      '/rescuenow.ambulance.v1.AmbulanceService/GetAmbulanceById',
      ($0.GetAmbulanceByIdRequest value) => value.writeToBuffer(),
      $0.GetAmbulanceByIdResponse.fromBuffer);
  static final _$listAmbulances =
      $grpc.ClientMethod<$0.ListAmbulancesRequest, $0.ListAmbulancesResponse>(
          '/rescuenow.ambulance.v1.AmbulanceService/ListAmbulances',
          ($0.ListAmbulancesRequest value) => value.writeToBuffer(),
          $0.ListAmbulancesResponse.fromBuffer);
  static final _$getAvailableAmbulances = $grpc.ClientMethod<
          $0.GetAvailableAmbulancesRequest, $0.GetAvailableAmbulancesResponse>(
      '/rescuenow.ambulance.v1.AmbulanceService/GetAvailableAmbulances',
      ($0.GetAvailableAmbulancesRequest value) => value.writeToBuffer(),
      $0.GetAvailableAmbulancesResponse.fromBuffer);
  static final _$updateAmbulance =
      $grpc.ClientMethod<$0.UpdateAmbulanceRequest, $0.UpdateAmbulanceResponse>(
          '/rescuenow.ambulance.v1.AmbulanceService/UpdateAmbulance',
          ($0.UpdateAmbulanceRequest value) => value.writeToBuffer(),
          $0.UpdateAmbulanceResponse.fromBuffer);
  static final _$deleteAmbulance =
      $grpc.ClientMethod<$0.DeleteAmbulanceRequest, $0.DeleteAmbulanceResponse>(
          '/rescuenow.ambulance.v1.AmbulanceService/DeleteAmbulance',
          ($0.DeleteAmbulanceRequest value) => value.writeToBuffer(),
          $0.DeleteAmbulanceResponse.fromBuffer);
  static final _$updateAmbulanceStatus = $grpc.ClientMethod<
          $0.UpdateAmbulanceStatusRequest, $0.UpdateAmbulanceStatusResponse>(
      '/rescuenow.ambulance.v1.AmbulanceService/UpdateAmbulanceStatus',
      ($0.UpdateAmbulanceStatusRequest value) => value.writeToBuffer(),
      $0.UpdateAmbulanceStatusResponse.fromBuffer);
  static final _$updateAmbulanceLocation = $grpc.ClientMethod<
          $0.UpdateAmbulanceLocationRequest,
          $0.UpdateAmbulanceLocationResponse>(
      '/rescuenow.ambulance.v1.AmbulanceService/UpdateAmbulanceLocation',
      ($0.UpdateAmbulanceLocationRequest value) => value.writeToBuffer(),
      $0.UpdateAmbulanceLocationResponse.fromBuffer);
}

@$pb.GrpcServiceName('rescuenow.ambulance.v1.AmbulanceService')
abstract class AmbulanceServiceBase extends $grpc.Service {
  $core.String get $name => 'rescuenow.ambulance.v1.AmbulanceService';

  AmbulanceServiceBase() {
    $addMethod($grpc.ServiceMethod<$0.CreateAmbulanceRequest,
            $0.CreateAmbulanceResponse>(
        'CreateAmbulance',
        createAmbulance_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.CreateAmbulanceRequest.fromBuffer(value),
        ($0.CreateAmbulanceResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.GetAmbulanceByIdRequest,
            $0.GetAmbulanceByIdResponse>(
        'GetAmbulanceById',
        getAmbulanceById_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.GetAmbulanceByIdRequest.fromBuffer(value),
        ($0.GetAmbulanceByIdResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.ListAmbulancesRequest,
            $0.ListAmbulancesResponse>(
        'ListAmbulances',
        listAmbulances_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.ListAmbulancesRequest.fromBuffer(value),
        ($0.ListAmbulancesResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.GetAvailableAmbulancesRequest,
            $0.GetAvailableAmbulancesResponse>(
        'GetAvailableAmbulances',
        getAvailableAmbulances_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.GetAvailableAmbulancesRequest.fromBuffer(value),
        ($0.GetAvailableAmbulancesResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.UpdateAmbulanceRequest,
            $0.UpdateAmbulanceResponse>(
        'UpdateAmbulance',
        updateAmbulance_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.UpdateAmbulanceRequest.fromBuffer(value),
        ($0.UpdateAmbulanceResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.DeleteAmbulanceRequest,
            $0.DeleteAmbulanceResponse>(
        'DeleteAmbulance',
        deleteAmbulance_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.DeleteAmbulanceRequest.fromBuffer(value),
        ($0.DeleteAmbulanceResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.UpdateAmbulanceStatusRequest,
            $0.UpdateAmbulanceStatusResponse>(
        'UpdateAmbulanceStatus',
        updateAmbulanceStatus_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.UpdateAmbulanceStatusRequest.fromBuffer(value),
        ($0.UpdateAmbulanceStatusResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.UpdateAmbulanceLocationRequest,
            $0.UpdateAmbulanceLocationResponse>(
        'UpdateAmbulanceLocation',
        updateAmbulanceLocation_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.UpdateAmbulanceLocationRequest.fromBuffer(value),
        ($0.UpdateAmbulanceLocationResponse value) => value.writeToBuffer()));
  }

  $async.Future<$0.CreateAmbulanceResponse> createAmbulance_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.CreateAmbulanceRequest> $request) async {
    return createAmbulance($call, await $request);
  }

  $async.Future<$0.CreateAmbulanceResponse> createAmbulance(
      $grpc.ServiceCall call, $0.CreateAmbulanceRequest request);

  $async.Future<$0.GetAmbulanceByIdResponse> getAmbulanceById_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.GetAmbulanceByIdRequest> $request) async {
    return getAmbulanceById($call, await $request);
  }

  $async.Future<$0.GetAmbulanceByIdResponse> getAmbulanceById(
      $grpc.ServiceCall call, $0.GetAmbulanceByIdRequest request);

  $async.Future<$0.ListAmbulancesResponse> listAmbulances_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.ListAmbulancesRequest> $request) async {
    return listAmbulances($call, await $request);
  }

  $async.Future<$0.ListAmbulancesResponse> listAmbulances(
      $grpc.ServiceCall call, $0.ListAmbulancesRequest request);

  $async.Future<$0.GetAvailableAmbulancesResponse> getAvailableAmbulances_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.GetAvailableAmbulancesRequest> $request) async {
    return getAvailableAmbulances($call, await $request);
  }

  $async.Future<$0.GetAvailableAmbulancesResponse> getAvailableAmbulances(
      $grpc.ServiceCall call, $0.GetAvailableAmbulancesRequest request);

  $async.Future<$0.UpdateAmbulanceResponse> updateAmbulance_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.UpdateAmbulanceRequest> $request) async {
    return updateAmbulance($call, await $request);
  }

  $async.Future<$0.UpdateAmbulanceResponse> updateAmbulance(
      $grpc.ServiceCall call, $0.UpdateAmbulanceRequest request);

  $async.Future<$0.DeleteAmbulanceResponse> deleteAmbulance_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.DeleteAmbulanceRequest> $request) async {
    return deleteAmbulance($call, await $request);
  }

  $async.Future<$0.DeleteAmbulanceResponse> deleteAmbulance(
      $grpc.ServiceCall call, $0.DeleteAmbulanceRequest request);

  $async.Future<$0.UpdateAmbulanceStatusResponse> updateAmbulanceStatus_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.UpdateAmbulanceStatusRequest> $request) async {
    return updateAmbulanceStatus($call, await $request);
  }

  $async.Future<$0.UpdateAmbulanceStatusResponse> updateAmbulanceStatus(
      $grpc.ServiceCall call, $0.UpdateAmbulanceStatusRequest request);

  $async.Future<$0.UpdateAmbulanceLocationResponse> updateAmbulanceLocation_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.UpdateAmbulanceLocationRequest> $request) async {
    return updateAmbulanceLocation($call, await $request);
  }

  $async.Future<$0.UpdateAmbulanceLocationResponse> updateAmbulanceLocation(
      $grpc.ServiceCall call, $0.UpdateAmbulanceLocationRequest request);
}
