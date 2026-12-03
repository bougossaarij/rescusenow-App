import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:grpc/grpc.dart';
import 'package:latlong2/latlong.dart';
import 'package:url_launcher/url_launcher.dart';

import '../gen/rescuenow/common/v1/common.pb.dart' as common_pb;
import '../gen/rescuenow/dispatch/v1/dispatch.pb.dart' as dispatch_pb;
import '../gen/rescuenow/dispatch/v1/dispatch.pbenum.dart' as dispatch_enum;
import '../gen/rescuenow/emergency/v1/emergency.pb.dart' as emergency_pb;
import '../models/active_session.dart';
import '../services/rescue_now_gateway.dart';
import '../theme.dart';

class AssignmentDetailScreen extends StatefulWidget {
  const AssignmentDetailScreen({
    required this.assignment,
    required this.gateway,
    required this.session,
    super.key,
  });

  final dispatch_pb.Assignment assignment;
  final RescueNowGateway gateway;
  final ActiveSession session;

  @override
  State<AssignmentDetailScreen> createState() => _AssignmentDetailScreenState();
}

class _AssignmentDetailScreenState extends State<AssignmentDetailScreen> {
  late dispatch_pb.Assignment _assignment;
  late Future<emergency_pb.Emergency> _emergencyFuture;
  bool _isResponding = false;
  String? _actionError;

  @override
  void initState() {
    super.initState();
    _assignment = widget.assignment;
    _emergencyFuture = _loadEmergency();
  }

  Future<emergency_pb.Emergency> _loadEmergency() => widget.gateway
      .getEmergency(widget.session.accessToken, _assignment.emergencyId);

  Future<void> _openIntervention() async {
    setState(() {
      _isResponding = true;
      _actionError = null;
    });
    try {
      final emergency = await _loadEmergency();
      if (!mounted) return;
      await Navigator.of(context).pushReplacement<void, void>(
        MaterialPageRoute(
          builder: (_) => InterventionScreen(
            assignment: _assignment,
            emergency: emergency,
            gateway: widget.gateway,
            session: widget.session,
          ),
        ),
      );
    } on GrpcError catch (error) {
      if (mounted) setState(() => _actionError = _grpcMessage(error));
    } finally {
      if (mounted) setState(() => _isResponding = false);
    }
  }

  Future<void> _respond(bool accepted) async {
    setState(() {
      _isResponding = true;
      _actionError = null;
    });
    try {
      final updated = await widget.gateway.respondToAssignment(
        widget.session.accessToken,
        _assignment.id,
        accepted,
      );
      final expected = accepted
          ? dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_ACCEPTED
          : dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_REJECTED;
      if (updated.status != expected) {
        throw StateError(
          'Le serveur n’a pas confirmé la réponse à cette affectation.',
        );
      }

      if (!accepted) {
        if (mounted) Navigator.of(context).pop();
        return;
      }

      if (mounted) setState(() => _assignment = updated);
      final emergency = await _loadEmergency();
      if (!mounted) return;
      await Navigator.of(context).pushReplacement<void, void>(
        MaterialPageRoute(
          builder: (_) => InterventionScreen(
            assignment: updated,
            emergency: emergency,
            gateway: widget.gateway,
            session: widget.session,
          ),
        ),
      );
    } on GrpcError catch (error) {
      if (mounted) {
        setState(() {
          _actionError =
              _assignment.status ==
                  dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_ACCEPTED
              ? 'Affectation acceptée par Dispatch, mais détails indisponibles : ${_grpcMessage(error)}'
              : _grpcMessage(error);
        });
      }
    } on StateError catch (error) {
      if (mounted) setState(() => _actionError = error.message);
    } finally {
      if (mounted) setState(() => _isResponding = false);
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Détails de l’affectation')),
    body: FutureBuilder<emergency_pb.Emergency>(
      future: _emergencyFuture,
      builder: (context, snapshot) {
        if (snapshot.hasError) {
          return _DetailError(
            message: _friendlyError(snapshot.error!),
            onRetry: () => setState(() => _emergencyFuture = _loadEmergency()),
          );
        }
        if (!snapshot.hasData) {
          return const Center(child: CircularProgressIndicator());
        }

        final emergency = snapshot.data!;
        return ListView(
          padding: const EdgeInsets.all(18),
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    'Urgence #${emergency.id}',
                    style: Theme.of(context).textTheme.headlineMedium,
                  ),
                ),
                _AssignmentStatusChip(status: _assignment.status),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              _emergencyTypeLabel(emergency.type),
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 14),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Description',
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                    const SizedBox(height: 7),
                    Text(
                      emergency.description.isEmpty
                          ? 'Aucune description fournie.'
                          : emergency.description,
                    ),
                    const SizedBox(height: 14),
                    const Text('Localisation'),
                    const SizedBox(height: 5),
                    Text(
                      '${emergency.latitude.toStringAsFixed(5)}, ${emergency.longitude.toStringAsFixed(5)}',
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 14),
            _EmergencyMap(emergency: emergency),
            if (_actionError != null) ...[
              const SizedBox(height: 14),
              _ErrorBox(message: _actionError!),
            ],
            const SizedBox(height: 18),
            if (_assignment.status ==
                dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_PENDING)
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: _isResponding ? null : () => _respond(false),
                      icon: const Icon(Icons.close_rounded),
                      label: const Text('Refuser'),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: FilledButton.icon(
                      onPressed: _isResponding ? null : () => _respond(true),
                      icon: const Icon(Icons.check_rounded),
                      label: const Text('Accepter'),
                    ),
                  ),
                ],
              )
            else if (_assignment.status ==
                dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_ACCEPTED)
              FilledButton.icon(
                onPressed: _isResponding ? null : _openIntervention,
                icon: const Icon(Icons.emergency_rounded),
                label: const Text('Ouvrir l’intervention'),
              )
            else
              const Text(
                'Cette affectation ne peut plus recevoir de réponse.',
                textAlign: TextAlign.center,
              ),
          ],
        );
      },
    ),
  );
}

class InterventionScreen extends StatefulWidget {
  const InterventionScreen({
    required this.assignment,
    required this.emergency,
    required this.gateway,
    required this.session,
    super.key,
  });

  final dispatch_pb.Assignment assignment;
  final emergency_pb.Emergency emergency;
  final RescueNowGateway gateway;
  final ActiveSession session;

  @override
  State<InterventionScreen> createState() => _InterventionScreenState();
}

class _InterventionScreenState extends State<InterventionScreen> {
  late emergency_pb.Emergency _emergency;
  bool _isUpdating = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _emergency = widget.emergency;
  }

  Future<void> _advance() async {
    final target =
        _emergency.status ==
            emergency_pb.EmergencyStatus.EMERGENCY_STATUS_ASSIGNED
        ? common_pb.EmergencyStatus.EMERGENCY_STATUS_ON_THE_WAY
        : common_pb.EmergencyStatus.EMERGENCY_STATUS_RESOLVED;
    setState(() {
      _isUpdating = true;
      _error = null;
    });
    try {
      await widget.gateway.updateInterventionStatus(
        widget.session.accessToken,
        widget.assignment.id,
        target,
      );
      final updated = await widget.gateway.getEmergency(
        widget.session.accessToken,
        widget.assignment.emergencyId,
      );
      final expected =
          target == common_pb.EmergencyStatus.EMERGENCY_STATUS_ON_THE_WAY
          ? emergency_pb.EmergencyStatus.EMERGENCY_STATUS_ON_THE_WAY
          : emergency_pb.EmergencyStatus.EMERGENCY_STATUS_RESOLVED;
      if (updated.status != expected) {
        throw StateError(
          'Dispatch n’a pas confirmé le nouveau statut de l’intervention.',
        );
      }
      if (!mounted) return;
      if (target == common_pb.EmergencyStatus.EMERGENCY_STATUS_RESOLVED) {
        await Navigator.of(context).pushReplacement<void, void>(
          MaterialPageRoute(
            builder: (_) => InterventionCompleteScreen(emergency: updated),
          ),
        );
      } else {
        setState(() => _emergency = updated);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Statut confirmé par Dispatch.')),
        );
      }
    } on GrpcError catch (error) {
      if (mounted) setState(() => _error = _grpcMessage(error));
    } on StateError catch (error) {
      if (mounted) setState(() => _error = error.message);
    } finally {
      if (mounted) setState(() => _isUpdating = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final onTheWay =
        _emergency.status ==
        emergency_pb.EmergencyStatus.EMERGENCY_STATUS_ON_THE_WAY;
    final assigned =
        _emergency.status ==
        emergency_pb.EmergencyStatus.EMERGENCY_STATUS_ASSIGNED;
    return Scaffold(
      appBar: AppBar(title: const Text('Intervention en cours')),
      body: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: kDanger,
              borderRadius: BorderRadius.circular(20),
            ),
            child: Row(
              children: [
                const Icon(
                  Icons.emergency_rounded,
                  color: Colors.white,
                  size: 32,
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Intervention en cours',
                        style: TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      Text(
                        'Urgence #${_emergency.id}',
                        style: const TextStyle(color: Colors.white),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          _ProgressSteps(onTheWay: onTheWay),
          const SizedBox(height: 18),
          _EmergencyMap(emergency: _emergency),
          const SizedBox(height: 14),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    _emergencyTypeLabel(_emergency.type),
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 6),
                  Text(
                    _emergency.description.isEmpty
                        ? 'Aucune description fournie.'
                        : _emergency.description,
                  ),
                  const SizedBox(height: 10),
                  Text(
                    '${_emergency.latitude.toStringAsFixed(5)}, ${_emergency.longitude.toStringAsFixed(5)}',
                  ),
                ],
              ),
            ),
          ),
          if (_error != null) ...[
            const SizedBox(height: 12),
            _ErrorBox(message: _error!),
          ],
          const SizedBox(height: 18),
          if (assigned || onTheWay)
            FilledButton.icon(
              onPressed: _isUpdating ? null : _advance,
              icon: _isUpdating
                  ? const SizedBox(
                      width: 18,
                      height: 18,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        color: Colors.white,
                      ),
                    )
                  : Icon(
                      onTheWay
                          ? Icons.task_alt_rounded
                          : Icons.navigation_rounded,
                    ),
              label: Text(
                _isUpdating
                    ? 'Mise à jour…'
                    : onTheWay
                    ? 'Terminer l’intervention'
                    : 'En route vers le lieu',
              ),
            )
          else
            _ErrorBox(
              message:
                  'Statut reçu : ${_emergency.status.name}. Aucun changement non prévu par le contrat ne sera envoyé.',
            ),
          if (_emergency.latitude != 0 || _emergency.longitude != 0) ...[
            const SizedBox(height: 10),
            OutlinedButton.icon(
              onPressed: () => _openNavigation(
                context,
                _emergency.latitude,
                _emergency.longitude,
              ),
              icon: const Icon(Icons.map_outlined),
              label: const Text('Ouvrir l’itinéraire'),
            ),
          ],
        ],
      ),
    );
  }
}

class InterventionCompleteScreen extends StatelessWidget {
  const InterventionCompleteScreen({required this.emergency, super.key});

  final emergency_pb.Emergency emergency;

  @override
  Widget build(BuildContext context) => Scaffold(
    body: SafeArea(
      child: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 440),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  children: [
                    const CircleAvatar(
                      radius: 42,
                      backgroundColor: Color(0xFFE7F8ED),
                      child: Icon(
                        Icons.check_rounded,
                        color: kSuccess,
                        size: 48,
                      ),
                    ),
                    const SizedBox(height: 18),
                    Text(
                      'Intervention terminée !',
                      style: Theme.of(context).textTheme.headlineMedium,
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: 8),
                    Text('Urgence #${emergency.id}'),
                    const SizedBox(height: 10),
                    Text(
                      emergency.description.isEmpty
                          ? _emergencyTypeLabel(emergency.type)
                          : emergency.description,
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: 24),
                    FilledButton.icon(
                      onPressed: () =>
                          Navigator.of(context)
                              .popUntil((route) => route.isFirst),
                      icon: const Icon(Icons.home_rounded),
                      label: const Text('Retour à l’accueil'),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

class _EmergencyMap extends StatelessWidget {
  const _EmergencyMap({required this.emergency});

  final emergency_pb.Emergency emergency;

  @override
  Widget build(BuildContext context) {
    if (emergency.latitude == 0 && emergency.longitude == 0) {
      return const _ErrorBox(
        message: 'Aucune coordonnée GPS n’est fournie pour cette urgence.',
      );
    }
    final point = LatLng(emergency.latitude, emergency.longitude);
    return SizedBox(
      height: 220,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(18),
        child: Stack(
          children: [
            FlutterMap(
              options: MapOptions(initialCenter: point, initialZoom: 14),
              children: [
                TileLayer(
                  urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                  userAgentPackageName: 'com.rescuenow.rescuenow_ambulance',
                ),
                MarkerLayer(
                  markers: [
                    Marker(
                      point: point,
                      width: 46,
                      height: 46,
                      child: const Icon(
                        Icons.location_on_rounded,
                        color: kDanger,
                        size: 42,
                      ),
                    ),
                  ],
                ),
              ],
            ),
            const Positioned(
              left: 8,
              bottom: 8,
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.all(Radius.circular(6)),
                ),
                child: Padding(
                  padding: EdgeInsets.symmetric(horizontal: 7, vertical: 4),
                  child: Text(
                    '© OpenStreetMap contributors',
                    style: TextStyle(fontSize: 10),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ProgressSteps extends StatelessWidget {
  const _ProgressSteps({required this.onTheWay});

  final bool onTheWay;

  @override
  Widget build(BuildContext context) {
    final activeColor = kSuccess;
    return Card(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 18),
        child: Row(
          children: [
            _StepNode(label: 'Acceptée', done: true, color: activeColor),
            Expanded(
              child: Divider(
                color: onTheWay ? activeColor : Colors.black12,
                thickness: 2,
              ),
            ),
            _StepNode(label: 'En route', done: onTheWay, color: activeColor),
            Expanded(child: Divider(color: Colors.black12, thickness: 2)),
            const _StepNode(label: 'Terminée', done: false, color: kPrimary),
          ],
        ),
      ),
    );
  }
}

class _StepNode extends StatelessWidget {
  const _StepNode({
    required this.label,
    required this.done,
    required this.color,
  });

  final String label;
  final bool done;
  final Color color;

  @override
  Widget build(BuildContext context) => Column(
    children: [
      CircleAvatar(
        radius: 15,
        backgroundColor: done ? color : Colors.blueGrey.shade100,
        child: Icon(
          done ? Icons.check_rounded : Icons.circle_outlined,
          size: 17,
          color: done ? Colors.white : Colors.blueGrey,
        ),
      ),
      const SizedBox(height: 5),
      Text(label, style: Theme.of(context).textTheme.bodySmall),
    ],
  );
}

class _AssignmentStatusChip extends StatelessWidget {
  const _AssignmentStatusChip({required this.status});

  final dispatch_enum.AssignmentStatus status;

  @override
  Widget build(BuildContext context) {
    final pending =
        status == dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_PENDING;
    final accepted =
        status == dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_ACCEPTED;
    final color = pending
        ? kDanger
        : accepted
        ? kPrimary
        : kSuccess;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 7),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(24),
      ),
      child: Text(
        _assignmentStatusLabel(status),
        style: TextStyle(color: color, fontWeight: FontWeight.w700),
      ),
    );
  }
}

class _DetailError extends StatelessWidget {
  const _DetailError({required this.message, required this.onRetry});

  final String message;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) => Center(
    child: Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          _ErrorBox(message: message),
          const SizedBox(height: 12),
          OutlinedButton.icon(
            onPressed: onRetry,
            icon: const Icon(Icons.refresh_rounded),
            label: const Text('Réessayer'),
          ),
        ],
      ),
    ),
  );
}

class _ErrorBox extends StatelessWidget {
  const _ErrorBox({required this.message});

  final String message;

  @override
  Widget build(BuildContext context) => Container(
    width: double.infinity,
    padding: const EdgeInsets.all(12),
    decoration: BoxDecoration(
      color: kDanger.withValues(alpha: 0.08),
      borderRadius: BorderRadius.circular(12),
      border: Border.all(color: kDanger.withValues(alpha: 0.25)),
    ),
    child: Text(message, style: const TextStyle(color: kDanger)),
  );
}

String _grpcMessage(GrpcError error) => error.code == StatusCode.unavailable
    ? 'Service indisponible : ${error.message}'
    : error.code == StatusCode.unauthenticated
    ? 'La session a expiré. Reconnectez-vous.'
    : error.message ?? error.toString();

String _friendlyError(Object error) =>
    error is GrpcError ? _grpcMessage(error) : error.toString();

String _assignmentStatusLabel(dispatch_enum.AssignmentStatus status) {
  if (status == dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_PENDING) {
    return 'En attente';
  }
  if (status == dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_ACCEPTED) {
    return 'Acceptée';
  }
  if (status == dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_REJECTED) {
    return 'Refusée';
  }
  if (status == dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_CANCELLED) {
    return 'Annulée';
  }
  if (status == dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_COMPLETED) {
    return 'Terminée';
  }
  return 'Statut inconnu';
}

String _emergencyTypeLabel(emergency_pb.EmergencyType type) {
  if (type == emergency_pb.EmergencyType.EMERGENCY_TYPE_ACCIDENT) {
    return 'Accident de la route';
  }
  if (type == emergency_pb.EmergencyType.EMERGENCY_TYPE_MEDICAL_EMERGENCY) {
    return 'Urgence médicale';
  }
  if (type == emergency_pb.EmergencyType.EMERGENCY_TYPE_FIRE) return 'Incendie';
  if (type == emergency_pb.EmergencyType.EMERGENCY_TYPE_OTHER) {
    return 'Autre urgence';
  }
  return 'Urgence';
}

Future<void> _openNavigation(
  BuildContext context,
  double latitude,
  double longitude,
) async {
  final uri = Uri.parse(
    'https://www.google.com/maps/dir/?api=1&destination=$latitude,$longitude&travelmode=driving',
  );
  final opened = await launchUrl(uri, mode: LaunchMode.externalApplication);
  if (!opened && context.mounted) {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Impossible d’ouvrir l’itinéraire.')),
    );
  }
}
