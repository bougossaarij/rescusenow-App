import 'package:flutter/material.dart';

import '../../../core/constants/app_routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../shared/widgets/state_views.dart';
import '../../emergency/data/emergency_repository.dart';
import '../../emergency/data/emergency_requests_repository.dart';
import '../../emergency/data/grpc_emergency_requests_repository.dart';
import '../../emergency/models/emergency_request.dart';
import '../widgets/request_list_tile.dart';

class HistoryScreen extends StatefulWidget {
  const HistoryScreen({super.key, this.repository});

  /// Optional, to allow swapping the demo repository for the gRPC one later.
  final EmergencyRequestsRepository? repository;

  @override
  State<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  late final EmergencyRequestsRepository _repository;
  List<EmergencyRequest> _requests = const [];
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
      final list = await _repository.getMyRequests();
      if (!mounted) return;
      setState(() {
        _requests = list;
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
        _error = 'Unable to load your requests. Please try again.';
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
    return DefaultTabController(
      length: 3,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('My Requests'),
          actions: [
            IconButton(
              tooltip: 'Refresh',
              icon: const Icon(Icons.refresh_rounded),
              onPressed: _loading ? null : _reload,
            ),
          ],
          bottom: const TabBar(
            labelColor: Colors.white,
            unselectedLabelColor: Colors.white70,
            indicatorColor: Colors.white,
            indicatorWeight: 3,
            indicatorSize: TabBarIndicatorSize.tab,
            dividerColor: Colors.transparent,
            tabs: [
              Tab(text: 'All'),
              Tab(text: 'In Progress'),
              Tab(text: 'Resolved'),
            ],
          ),
        ),
        body: _buildBody(),
      ),
    );
  }

  Widget _buildBody() {
    if (_loading) {
      return const LoadingView(message: 'Loading your requests…');
    }

    if (_error != null) {
      return ErrorView(message: _error!, onRetry: _reload);
    }

    final inProgress = _requests.where((r) => !r.isResolved).toList();
    final resolved = _requests.where((r) => r.isResolved).toList();

    return Column(
      children: [
        if (_requests.any((r) => r.isDemo)) const _SampleDataBanner(),
        Expanded(
          child: TabBarView(
            children: [
              _buildList(
                _requests,
                emptyTitle: 'No requests yet',
                emptyMessage: 'Your emergency requests will appear here.',
              ),
              _buildList(
                inProgress,
                emptyTitle: 'Nothing in progress',
                emptyMessage: 'You have no request in progress.',
              ),
              _buildList(
                resolved,
                emptyTitle: 'No resolved requests',
                emptyMessage: 'Resolved requests will appear here.',
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildList(
    List<EmergencyRequest> items, {
    required String emptyTitle,
    required String emptyMessage,
  }) {
    if (items.isEmpty) {
      return EmptyState(
        icon: Icons.inbox_rounded,
        title: emptyTitle,
        message: emptyMessage,
      );
    }

    return ListView.separated(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
      itemCount: items.length,
      separatorBuilder: (context, index) => const SizedBox(height: 12),
      itemBuilder: (context, index) {
        final request = items[index];
        return RequestListTile(
          request: request,
          onTap: () => Navigator.pushNamed(
            context,
            AppRoutes.emergencyTracking,
            arguments: request,
          ),
        );
      },
    );
  }
}

class _SampleDataBanner extends StatelessWidget {
  const _SampleDataBanner();

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.fromLTRB(20, 16, 20, 4),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.warning.withValues(alpha: 0.12),
        borderRadius: BorderRadius.circular(12),
      ),
      child: const Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(Icons.info_outline_rounded, size: 20, color: AppColors.warning),
          SizedBox(width: 10),
          Expanded(
            child: Text(
              'Demo data: sample requests plus the reports you created in '
              'this session. Nothing comes from the backend.',
              style: TextStyle(fontSize: 12.5, color: AppColors.textSecondary),
            ),
          ),
        ],
      ),
    );
  }
}
