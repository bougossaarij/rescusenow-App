// This is a generated file - do not edit.
//
// Generated from rescuenow/auth/v1/auth.proto.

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

import 'auth.pb.dart' as $0;

export 'auth.pb.dart';

@$pb.GrpcServiceName('rescuenow.auth.v1.AuthService')
class AuthServiceClient extends $grpc.Client {
  /// The hostname for this service.
  static const $core.String defaultHost = '';

  /// OAuth scopes needed for the client.
  static const $core.List<$core.String> oauthScopes = [
    '',
  ];

  AuthServiceClient(super.channel, {super.options, super.interceptors});

  $grpc.ResponseFuture<$0.RegisterResponse> register(
    $0.RegisterRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$register, request, options: options);
  }

  $grpc.ResponseFuture<$0.LoginResponse> login(
    $0.LoginRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$login, request, options: options);
  }

  $grpc.ResponseFuture<$0.LogoutResponse> logout(
    $0.LogoutRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$logout, request, options: options);
  }

  $grpc.ResponseFuture<$0.GetProfileResponse> getProfile(
    $0.GetProfileRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$getProfile, request, options: options);
  }

  $grpc.ResponseFuture<$0.UpdateProfileResponse> updateProfile(
    $0.UpdateProfileRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$updateProfile, request, options: options);
  }

  $grpc.ResponseFuture<$0.CreateUserResponse> createUser(
    $0.CreateUserRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$createUser, request, options: options);
  }

  $grpc.ResponseFuture<$0.RequestAmbulanceRegistrationResponse>
      requestAmbulanceRegistration(
    $0.RequestAmbulanceRegistrationRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$requestAmbulanceRegistration, request,
        options: options);
  }

  $grpc.ResponseFuture<$0.ListAmbulanceRegistrationRequestsResponse>
      listAmbulanceRegistrationRequests(
    $0.ListAmbulanceRegistrationRequestsRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$listAmbulanceRegistrationRequests, request,
        options: options);
  }

  $grpc.ResponseFuture<$0.ReviewAmbulanceRegistrationRequestResponse>
      reviewAmbulanceRegistrationRequest(
    $0.ReviewAmbulanceRegistrationRequestRequest request, {
    $grpc.CallOptions? options,
  }) {
    return $createUnaryCall(_$reviewAmbulanceRegistrationRequest, request,
        options: options);
  }

  // method descriptors

  static final _$register =
      $grpc.ClientMethod<$0.RegisterRequest, $0.RegisterResponse>(
          '/rescuenow.auth.v1.AuthService/Register',
          ($0.RegisterRequest value) => value.writeToBuffer(),
          $0.RegisterResponse.fromBuffer);
  static final _$login = $grpc.ClientMethod<$0.LoginRequest, $0.LoginResponse>(
      '/rescuenow.auth.v1.AuthService/Login',
      ($0.LoginRequest value) => value.writeToBuffer(),
      $0.LoginResponse.fromBuffer);
  static final _$logout =
      $grpc.ClientMethod<$0.LogoutRequest, $0.LogoutResponse>(
          '/rescuenow.auth.v1.AuthService/Logout',
          ($0.LogoutRequest value) => value.writeToBuffer(),
          $0.LogoutResponse.fromBuffer);
  static final _$getProfile =
      $grpc.ClientMethod<$0.GetProfileRequest, $0.GetProfileResponse>(
          '/rescuenow.auth.v1.AuthService/GetProfile',
          ($0.GetProfileRequest value) => value.writeToBuffer(),
          $0.GetProfileResponse.fromBuffer);
  static final _$updateProfile =
      $grpc.ClientMethod<$0.UpdateProfileRequest, $0.UpdateProfileResponse>(
          '/rescuenow.auth.v1.AuthService/UpdateProfile',
          ($0.UpdateProfileRequest value) => value.writeToBuffer(),
          $0.UpdateProfileResponse.fromBuffer);
  static final _$createUser =
      $grpc.ClientMethod<$0.CreateUserRequest, $0.CreateUserResponse>(
          '/rescuenow.auth.v1.AuthService/CreateUser',
          ($0.CreateUserRequest value) => value.writeToBuffer(),
          $0.CreateUserResponse.fromBuffer);
  static final _$requestAmbulanceRegistration = $grpc.ClientMethod<
          $0.RequestAmbulanceRegistrationRequest,
          $0.RequestAmbulanceRegistrationResponse>(
      '/rescuenow.auth.v1.AuthService/RequestAmbulanceRegistration',
      ($0.RequestAmbulanceRegistrationRequest value) => value.writeToBuffer(),
      $0.RequestAmbulanceRegistrationResponse.fromBuffer);
  static final _$listAmbulanceRegistrationRequests = $grpc.ClientMethod<
          $0.ListAmbulanceRegistrationRequestsRequest,
          $0.ListAmbulanceRegistrationRequestsResponse>(
      '/rescuenow.auth.v1.AuthService/ListAmbulanceRegistrationRequests',
      ($0.ListAmbulanceRegistrationRequestsRequest value) =>
          value.writeToBuffer(),
      $0.ListAmbulanceRegistrationRequestsResponse.fromBuffer);
  static final _$reviewAmbulanceRegistrationRequest = $grpc.ClientMethod<
          $0.ReviewAmbulanceRegistrationRequestRequest,
          $0.ReviewAmbulanceRegistrationRequestResponse>(
      '/rescuenow.auth.v1.AuthService/ReviewAmbulanceRegistrationRequest',
      ($0.ReviewAmbulanceRegistrationRequestRequest value) =>
          value.writeToBuffer(),
      $0.ReviewAmbulanceRegistrationRequestResponse.fromBuffer);
}

@$pb.GrpcServiceName('rescuenow.auth.v1.AuthService')
abstract class AuthServiceBase extends $grpc.Service {
  $core.String get $name => 'rescuenow.auth.v1.AuthService';

  AuthServiceBase() {
    $addMethod($grpc.ServiceMethod<$0.RegisterRequest, $0.RegisterResponse>(
        'Register',
        register_Pre,
        false,
        false,
        ($core.List<$core.int> value) => $0.RegisterRequest.fromBuffer(value),
        ($0.RegisterResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.LoginRequest, $0.LoginResponse>(
        'Login',
        login_Pre,
        false,
        false,
        ($core.List<$core.int> value) => $0.LoginRequest.fromBuffer(value),
        ($0.LoginResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.LogoutRequest, $0.LogoutResponse>(
        'Logout',
        logout_Pre,
        false,
        false,
        ($core.List<$core.int> value) => $0.LogoutRequest.fromBuffer(value),
        ($0.LogoutResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.GetProfileRequest, $0.GetProfileResponse>(
        'GetProfile',
        getProfile_Pre,
        false,
        false,
        ($core.List<$core.int> value) => $0.GetProfileRequest.fromBuffer(value),
        ($0.GetProfileResponse value) => value.writeToBuffer()));
    $addMethod(
        $grpc.ServiceMethod<$0.UpdateProfileRequest, $0.UpdateProfileResponse>(
            'UpdateProfile',
            updateProfile_Pre,
            false,
            false,
            ($core.List<$core.int> value) =>
                $0.UpdateProfileRequest.fromBuffer(value),
            ($0.UpdateProfileResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.CreateUserRequest, $0.CreateUserResponse>(
        'CreateUser',
        createUser_Pre,
        false,
        false,
        ($core.List<$core.int> value) => $0.CreateUserRequest.fromBuffer(value),
        ($0.CreateUserResponse value) => value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.RequestAmbulanceRegistrationRequest,
            $0.RequestAmbulanceRegistrationResponse>(
        'RequestAmbulanceRegistration',
        requestAmbulanceRegistration_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.RequestAmbulanceRegistrationRequest.fromBuffer(value),
        ($0.RequestAmbulanceRegistrationResponse value) =>
            value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.ListAmbulanceRegistrationRequestsRequest,
            $0.ListAmbulanceRegistrationRequestsResponse>(
        'ListAmbulanceRegistrationRequests',
        listAmbulanceRegistrationRequests_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.ListAmbulanceRegistrationRequestsRequest.fromBuffer(value),
        ($0.ListAmbulanceRegistrationRequestsResponse value) =>
            value.writeToBuffer()));
    $addMethod($grpc.ServiceMethod<$0.ReviewAmbulanceRegistrationRequestRequest,
            $0.ReviewAmbulanceRegistrationRequestResponse>(
        'ReviewAmbulanceRegistrationRequest',
        reviewAmbulanceRegistrationRequest_Pre,
        false,
        false,
        ($core.List<$core.int> value) =>
            $0.ReviewAmbulanceRegistrationRequestRequest.fromBuffer(value),
        ($0.ReviewAmbulanceRegistrationRequestResponse value) =>
            value.writeToBuffer()));
  }

  $async.Future<$0.RegisterResponse> register_Pre($grpc.ServiceCall $call,
      $async.Future<$0.RegisterRequest> $request) async {
    return register($call, await $request);
  }

  $async.Future<$0.RegisterResponse> register(
      $grpc.ServiceCall call, $0.RegisterRequest request);

  $async.Future<$0.LoginResponse> login_Pre(
      $grpc.ServiceCall $call, $async.Future<$0.LoginRequest> $request) async {
    return login($call, await $request);
  }

  $async.Future<$0.LoginResponse> login(
      $grpc.ServiceCall call, $0.LoginRequest request);

  $async.Future<$0.LogoutResponse> logout_Pre(
      $grpc.ServiceCall $call, $async.Future<$0.LogoutRequest> $request) async {
    return logout($call, await $request);
  }

  $async.Future<$0.LogoutResponse> logout(
      $grpc.ServiceCall call, $0.LogoutRequest request);

  $async.Future<$0.GetProfileResponse> getProfile_Pre($grpc.ServiceCall $call,
      $async.Future<$0.GetProfileRequest> $request) async {
    return getProfile($call, await $request);
  }

  $async.Future<$0.GetProfileResponse> getProfile(
      $grpc.ServiceCall call, $0.GetProfileRequest request);

  $async.Future<$0.UpdateProfileResponse> updateProfile_Pre(
      $grpc.ServiceCall $call,
      $async.Future<$0.UpdateProfileRequest> $request) async {
    return updateProfile($call, await $request);
  }

  $async.Future<$0.UpdateProfileResponse> updateProfile(
      $grpc.ServiceCall call, $0.UpdateProfileRequest request);

  $async.Future<$0.CreateUserResponse> createUser_Pre($grpc.ServiceCall $call,
      $async.Future<$0.CreateUserRequest> $request) async {
    return createUser($call, await $request);
  }

  $async.Future<$0.CreateUserResponse> createUser(
      $grpc.ServiceCall call, $0.CreateUserRequest request);

  $async.Future<$0.RequestAmbulanceRegistrationResponse>
      requestAmbulanceRegistration_Pre(
          $grpc.ServiceCall $call,
          $async.Future<$0.RequestAmbulanceRegistrationRequest>
              $request) async {
    return requestAmbulanceRegistration($call, await $request);
  }

  $async.Future<$0.RequestAmbulanceRegistrationResponse>
      requestAmbulanceRegistration($grpc.ServiceCall call,
          $0.RequestAmbulanceRegistrationRequest request);

  $async.Future<$0.ListAmbulanceRegistrationRequestsResponse>
      listAmbulanceRegistrationRequests_Pre(
          $grpc.ServiceCall $call,
          $async.Future<$0.ListAmbulanceRegistrationRequestsRequest>
              $request) async {
    return listAmbulanceRegistrationRequests($call, await $request);
  }

  $async.Future<$0.ListAmbulanceRegistrationRequestsResponse>
      listAmbulanceRegistrationRequests($grpc.ServiceCall call,
          $0.ListAmbulanceRegistrationRequestsRequest request);

  $async.Future<$0.ReviewAmbulanceRegistrationRequestResponse>
      reviewAmbulanceRegistrationRequest_Pre(
          $grpc.ServiceCall $call,
          $async.Future<$0.ReviewAmbulanceRegistrationRequestRequest>
              $request) async {
    return reviewAmbulanceRegistrationRequest($call, await $request);
  }

  $async.Future<$0.ReviewAmbulanceRegistrationRequestResponse>
      reviewAmbulanceRegistrationRequest($grpc.ServiceCall call,
          $0.ReviewAmbulanceRegistrationRequestRequest request);
}
