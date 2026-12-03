import 'package:flutter/material.dart';

import '../../../core/constants/app_routes.dart';
import '../../emergency/data/emergency_repository.dart';
import '../../emergency/data/emergency_requests_repository.dart';
import '../../emergency/data/grpc_emergency_requests_repository.dart';
import '../../emergency/models/emergency_request.dart';
import 'emergency_status_card.dart';

/// Loads the citizen's active request and shows it in the status card.
/// With no active request, the card shows its "no active emergency" state.
class HomeStatusSection extends StatefulWidget {
  const HomeStatusSection({super.key, this.repository});

  /// Optional, to allow swapping the demo repository for the gRPC one later.
  final EmergencyRequestsRepository? repository;

  @override
  State<HomeStatusSection> createState() => _HomeStatusSectionState();
}

class _HomeStatusSectionState extends State<HomeStatusSection> {
  late final EmergencyRequestsRepository _repository;
  EmergencyRequest? _active;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _repository = widget.repository ?? GrpcEmergencyRequestsRepository();
    _load();
  }

  Future<void> _load() async {
    try {
      final active = await _repository.getActiveRequest();
      if (!mounted) return;
      setState(() {
        _active = active;
        _loading = false;
        _error = null;
      });
    } on EmergencyException catch (error) {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _error = error.message;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _error = 'Unable to load your active request. Please try again.';
      });
    }
  }

  void _retry() {
    setState(() {
      _loading = true;
      _error = null;
    });
    _load();
  }

  @override
  Widget build(BuildContext context) {
    final error = _error;
    if (_loading) {
      return const Center(child: CircularProgressIndicator());
    }
    if (error != null) {
      return Column(
        children: [
          Text(error, textAlign: TextAlign.center),
          TextButton(onPressed: _retry, child: const Text('Retry')),
        ],
      );
    }

    final active = _active;

    return EmergencyStatusCard(
      status: active?.status,
      requestLabel: active == null ? null : 'Request #${active.reference}',
      onTrack: () => Navigator.pushNamed(
        context,
        AppRoutes.emergencyTracking,
        arguments: active,
      ),
    );
  }
}
