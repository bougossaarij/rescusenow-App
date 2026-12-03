import 'package:grpc/grpc.dart';

String grpcErrorMessage(
  GrpcError error, {
  required String unavailableMessage,
  required String fallbackMessage,
}) {
  if (error.code == StatusCode.unauthenticated) {
    return 'Your session has expired. Please sign in again.';
  }
  if (error.code == StatusCode.unavailable ||
      error.code == StatusCode.deadlineExceeded) {
    return unavailableMessage;
  }

  final message = error.message?.trim();
  if (message != null && message.isNotEmpty) return message;
  return fallbackMessage;
}
