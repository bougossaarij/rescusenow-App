import 'package:flutter/material.dart';

import '../../../core/constants/app_routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/demo_badge.dart';
import '../../../shared/widgets/secondary_button.dart';
import '../../../shared/widgets/state_views.dart';
import '../../../shared/widgets/status_chip.dart';
import '../../auth/widgets/demo_mode_notice.dart';
import '../../emergency/data/emergency_repository.dart';
import '../../emergency/data/emergency_requests_repository.dart';
import '../../emergency/data/grpc_emergency_requests_repository.dart';
import '../../emergency/models/emergency_request.dart';
import '../widgets/status_timeline.dart';

/// Shows one request: details, status and timeline.
/// With no [request], it loads the citizen's active request.
class EmergencyTrackingScreen extends StatefulWidget {
  const EmergencyTrackingScreen({super.key, this.request, this.repository});

  final EmergencyRequest? request;

  /// Optional, to allow swapping the demo repository for the gRPC one later.
  final EmergencyRequestsRepository? repository;

  @override
  State<EmergencyTrackingScreen> createState() =>
      _EmergencyTrackingScreenState();
}

class _EmergencyTrackingScreenState extends State<EmergencyTrackingScreen> {
  late final EmergencyRequestsRepository _repository;
  EmergencyRequest? _request;
  bool _loading = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _repository = widget.repository ?? GrpcEmergencyRequestsRepository();
    _request = widget.request;
    _loading = true;
    _load();
  }

  Future<void> _load() async {
    try {
      final request = widget.request == null
          ? await _repository.getActiveRequest()
          : await _repository.getRequest(widget.request!.reference);
      if (!mounted) return;
      setState(() {
        _request = request;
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
        _error = 'Unable to load your request. Please try again.';
      });
    }
  }

  void _reload() {
    setState(() {
      _loading = true;
      _error = null;
    });
    _load();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Track Request'),
        actions: [
          if (widget.request == null)
            IconButton(
              tooltip: 'Refresh',
              icon: const Icon(Icons.refresh_rounded),
              onPressed: _loading ? null : _reload,
            ),
        ],
      ),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_loading) {
      return const LoadingView(message: 'Loading your request…');
    }

    if (_error != null) {
      return ErrorView(message: _error!, onRetry: _reload);
    }

    final request = _request;
    if (request == null) {
      return Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const EmptyState(
                icon: Icons.manage_search_rounded,
                title: 'No active request',
                message:
                    'When you report an emergency, you can follow '
                    'its progress here.',
              ),
              const SizedBox(height: 8),
              SecondaryButton(
                label: 'My Requests',
                icon: Icons.history_rounded,
                expand: false,
                onPressed: () =>
                    Navigator.pushNamed(context, AppRoutes.history),
              ),
            ],
          ),
        ),
      );
    }

    return _buildContent(request);
  }

  Widget _buildContent(EmergencyRequest request) {
    final waitingForBackend =
        request.isDemo && !request.isSample && !request.isResolved;

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 20, 20, 28),
      children: [
        AppCard(
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Request #${request.reference}',
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    const SizedBox(height: 8),
                    StatusChip(status: request.status),
                    const SizedBox(height: 8),
                    Text(
                      'Received: ${Formatters.relative(request.createdAt)}',
                      style: const TextStyle(
                        fontSize: 13,
                        color: AppColors.textSecondary,
                      ),
                    ),
                  ],
                ),
              ),
              if (request.isDemo) const DemoBadge(),
            ],
          ),
        ),
        const SizedBox(height: 20),
        const Text(
          'Status timeline',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800),
        ),
        const SizedBox(height: 12),
        AppCard(
          padding: const EdgeInsets.fromLTRB(16, 18, 16, 18),
          child: StatusTimeline(request: request),
        ),
        if (waitingForBackend) ...[
          const SizedBox(height: 12),
          const Text(
            'Demo: this report stays "Reported" because there is no backend '
            'to update its status yet.',
            style: TextStyle(fontSize: 12.5, color: AppColors.textSecondary),
          ),
        ],
        const SizedBox(height: 20),
        const Text(
          'Details',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800),
        ),
        const SizedBox(height: 12),
        AppCard(
          child: Column(
            children: [
              _DetailRow(label: 'Type', value: request.type.label),
              const Divider(),
              _DetailRow(
                label: 'Address',
                value: request.address ?? 'Address not available',
              ),
              const Divider(),
              _DetailRow(
                label: 'Coordinates',
                value: request.coordinatesLabel ?? 'Not available',
              ),
              if (request.description.isNotEmpty) ...[
                const Divider(),
                _DetailRow(label: 'Details', value: request.description),
              ],
            ],
          ),
        ),
        if (request.isDemo) ...[
          const SizedBox(height: 16),
          const DemoModeNotice(),
        ],
      ],
    );
  }
}

class _DetailRow extends StatelessWidget {
  const _DetailRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 10),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 104,
            child: Text(
              label,
              style: const TextStyle(
                fontSize: 13.5,
                color: AppColors.textSecondary,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(
                fontSize: 13.5,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
