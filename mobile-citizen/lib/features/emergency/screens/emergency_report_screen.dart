import 'package:flutter/material.dart';

import '../../../core/constants/app_routes.dart';
import '../../../core/services/location_controller.dart';
import '../../../core/theme/app_colors.dart';
import '../../../shared/widgets/app_text_field.dart';
import '../../../shared/widgets/location_card.dart';
import '../../../shared/widgets/primary_button.dart';
import '../data/emergency_repository.dart';
import '../data/grpc_emergency_repository.dart';
import '../models/emergency_draft.dart';
import '../models/emergency_type.dart';
import '../widgets/emergency_type_tile.dart';

class EmergencyReportScreen extends StatefulWidget {
  const EmergencyReportScreen({super.key, this.repository});

  /// Optional, to allow swapping the demo repository for the gRPC one later.
  final EmergencyRepository? repository;

  @override
  State<EmergencyReportScreen> createState() => _EmergencyReportScreenState();
}

class _EmergencyReportScreenState extends State<EmergencyReportScreen> {
  final _formKey = GlobalKey<FormState>();
  final _descriptionController = TextEditingController();
  final LocationController _location = LocationController.instance;

  late final EmergencyRepository _repository;
  EmergencyType? _selectedType;
  bool _typeError = false;
  bool _submitting = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _repository = widget.repository ?? GrpcEmergencyRepository();
  }

  @override
  void dispose() {
    _descriptionController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    FocusScope.of(context).unfocus();

    final typeOk = _selectedType != null;
    setState(() => _typeError = !typeOk);
    final formOk = _formKey.currentState?.validate() ?? false;
    if (!typeOk || !formOk) return;

    final location = _location.location;
    if (_location.status != LocationStatus.ready || location == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Your location is required to send a report.'),
        ),
      );
      return;
    }

    setState(() {
      _submitting = true;
      _error = null;
    });

    try {
      final submission = await _repository.submit(
        EmergencyDraft(
          type: _selectedType!,
          latitude: location.latitude,
          longitude: location.longitude,
          address: location.address,
          description: _descriptionController.text.trim(),
        ),
      );
      if (!mounted) return;
      Navigator.pushReplacementNamed(
        context,
        AppRoutes.emergencyConfirmation,
        arguments: submission,
      );
    } on EmergencyException catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e.message;
        _submitting = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _error = 'Something went wrong. Please try again.';
        _submitting = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Report Emergency')),
      body: SingleChildScrollView(
        keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
        padding: const EdgeInsets.fromLTRB(20, 20, 20, 28),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Select the type:',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 12),
              GridView.count(
                crossAxisCount: 2,
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                mainAxisSpacing: 12,
                crossAxisSpacing: 12,
                childAspectRatio: 1.35,
                children: [
                  for (final type in EmergencyType.values)
                    EmergencyTypeTile(
                      type: type,
                      selected: _selectedType == type,
                      enabled: !_submitting,
                      onTap: () => setState(() {
                        _selectedType = type;
                        _typeError = false;
                      }),
                    ),
                ],
              ),
              if (_typeError) ...[
                const SizedBox(height: 8),
                const Text(
                  'Please select the type of emergency.',
                  style: TextStyle(
                    color: AppColors.primaryDark,
                    fontSize: 12.5,
                  ),
                ),
              ],
              const SizedBox(height: 20),
              const LocationCard(title: 'Your location'),
              const SizedBox(height: 20),
              AppTextField(
                label: 'Add details (optional)',
                hint: 'Additional information…',
                controller: _descriptionController,
                maxLines: 4,
                keyboardType: TextInputType.multiline,
                enabled: !_submitting,
                validator: (value) {
                  final text = value?.trim() ?? '';
                  if (_selectedType == EmergencyType.other && text.isEmpty) {
                    return 'Please describe the emergency';
                  }
                  if (text.length > 500) {
                    return 'Maximum 500 characters';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 20),
              if (_error != null) ...[
                Center(
                  child: Text(
                    _error!,
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: AppColors.primaryDark),
                  ),
                ),
                const SizedBox(height: 12),
              ],
              ListenableBuilder(
                listenable: _location,
                builder: (context, _) {
                  final ready =
                      _location.status == LocationStatus.ready &&
                      _location.location != null;
                  final loading =
                      _location.status == LocationStatus.loading ||
                      _location.status == LocationStatus.idle;
                  return Column(
                    children: [
                      PrimaryButton(
                        label: 'Send Report',
                        icon: Icons.send_rounded,
                        isLoading: _submitting,
                        onPressed: ready ? _submit : null,
                      ),
                      if (!ready) ...[
                        const SizedBox(height: 8),
                        Text(
                          loading
                              ? 'Waiting for your location…'
                              : 'Your location is required to send a report.',
                          textAlign: TextAlign.center,
                          style: const TextStyle(
                            fontSize: 12.5,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ],
                  );
                },
              ),
            ],
          ),
        ),
      ),
    );
  }
}
