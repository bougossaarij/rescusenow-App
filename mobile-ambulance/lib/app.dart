import 'dart:async';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:grpc/grpc.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:geolocator/geolocator.dart';
import 'package:latlong2/latlong.dart';
import 'package:url_launcher/url_launcher.dart';

import 'gen/rescuenow/ambulance/v1/ambulance.pb.dart' as ambulance_pb;
import 'gen/rescuenow/auth/v1/auth.pb.dart' as auth_pb;
import 'gen/rescuenow/common/v1/common.pb.dart' as common_pb;
import 'gen/rescuenow/dispatch/v1/dispatch.pb.dart' as dispatch_pb;
import 'gen/rescuenow/dispatch/v1/dispatch.pbenum.dart' as dispatch_enum;
import 'gen/rescuenow/emergency/v1/emergency.pb.dart' as emergency_pb;
import 'models/active_session.dart';
import 'screens/assignment_flow.dart';
import 'services/rescue_now_gateway.dart';
import 'services/session_store.dart';
import 'theme.dart';

class RescueNowApp extends StatefulWidget {
  RescueNowApp({
    super.key,
    RescueNowGateway? gateway,
    SessionStore? sessionStore,
    this.enableLocationTracking = true,
  }) : gateway = gateway ?? GrpcRescueNowGateway(),
       sessionStore = sessionStore ?? SecureSessionStore();

  final RescueNowGateway gateway;
  final SessionStore sessionStore;
  final bool enableLocationTracking;

  @override
  State<RescueNowApp> createState() => _RescueNowAppState();
}

class _RescueNowAppState extends State<RescueNowApp> {
  ActiveSession? _session;
  bool _isRestoring = true;
  bool _rememberMe = true;
  bool _showRegistration = false;
  String? _startupError;
  String? _loginNotice;

  @override
  void initState() {
    super.initState();
    unawaited(_restoreSession());
  }

  @override
  void dispose() {
    unawaited(widget.gateway.close());
    super.dispose();
  }

  Future<void> _restoreSession() async {
    await Future<void>.delayed(const Duration(milliseconds: 650));
    try {
      final stored = await widget.sessionStore.read();
      if (stored == null) {
        if (mounted) setState(() => _isRestoring = false);
        return;
      }

      final user = await widget.gateway.getProfile(
        stored.accessToken,
        stored.userId,
      );
      _requireAmbulanceRole(user);

      ambulance_pb.Ambulance? ambulance;
      if (stored.ambulanceId.isNotEmpty) {
        ambulance = await widget.gateway.getAmbulance(
          stored.accessToken,
          stored.ambulanceId,
        );
        _requireOwnership(ambulance, user);
      }

      if (!mounted) return;
      setState(() {
        _session = ActiveSession(
          accessToken: stored.accessToken,
          user: user,
          ambulanceId: ambulance?.id,
          ambulance: ambulance,
        );
        _isRestoring = false;
      });
    } on FormatException catch (error) {
      await widget.sessionStore.clear();
      if (mounted) {
        setState(() {
          _startupError = error.message;
          _isRestoring = false;
        });
      }
    } on GrpcError catch (error) {
      if (mounted) {
        setState(() {
          _startupError =
              'Impossible de vérifier la session auprès du serveur : ${error.message}';
          _isRestoring = false;
        });
      }
    } on StateError catch (error) {
      await widget.sessionStore.clear();
      if (mounted) {
        setState(() {
          _startupError = error.message;
          _isRestoring = false;
        });
      }
    }
  }

  void _requireAmbulanceRole(auth_pb.User user) {
    if (user.role != common_pb.UserRole.USER_ROLE_AMBULANCE) {
      throw StateError(
        'Ce compte n’a pas le rôle Ambulance. Contactez un administrateur.',
      );
    }
  }

  void _requireOwnership(ambulance_pb.Ambulance ambulance, auth_pb.User user) {
    if (ambulance.userId != user.id) {
      throw StateError(
        'Cette ambulance n’est pas associée au compte connecté.',
      );
    }
  }

  Future<void> _retryRestore() async {
    setState(() {
      _startupError = null;
      _isRestoring = true;
    });
    await _restoreSession();
  }

  Future<void> _login(String email, String password, bool rememberMe) async {
    final result = await widget.gateway.login(email, password);
    if (result.accessToken.isEmpty || result.user.id.isEmpty) {
      throw StateError('Le serveur Auth a renvoyé une session incomplète.');
    }
    _requireAmbulanceRole(result.user);

    final user = await widget.gateway.getProfile(
      result.accessToken,
      result.user.id,
    );
    _requireAmbulanceRole(user);

    if (rememberMe) {
      await widget.sessionStore.write(
        StoredSession(
          accessToken: result.accessToken,
          userId: user.id,
          ambulanceId: '',
        ),
      );
    } else {
      await widget.sessionStore.clear();
    }

    if (!mounted) return;
    setState(() {
      _session = ActiveSession(accessToken: result.accessToken, user: user);
      _rememberMe = rememberMe;
      _loginNotice = null;
    });
  }

  Future<void> _linkAmbulance(String ambulanceId) async {
    final session = _session;
    if (session == null) throw StateError('Session expirée. Reconnectez-vous.');

    final ambulance = await widget.gateway.getAmbulance(
      session.accessToken,
      ambulanceId,
    );
    _requireOwnership(ambulance, session.user);

    if (_rememberMe) {
      await widget.sessionStore.write(
        StoredSession(
          accessToken: session.accessToken,
          userId: session.user.id,
          ambulanceId: ambulance.id,
        ),
      );
    }
    if (mounted) setState(() => _session = session.withAmbulance(ambulance));
  }

  Future<void> _logout() async {
    final session = _session;
    String? notice;
    if (session != null) {
      try {
        await widget.gateway.logout(session.accessToken, session.user.id);
      } on GrpcError catch (error) {
        notice = error.code == StatusCode.unimplemented
            ? 'La session locale est fermée. Le serveur Auth ne propose pas encore la révocation de session.'
            : 'La session locale est fermée, mais Auth n’a pas confirmé la déconnexion : ${error.message}';
      }
    }

    await widget.sessionStore.clear();
    if (!mounted) return;
    setState(() {
      _session = null;
      _loginNotice = notice;
      _startupError = null;
    });
  }

  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'RescueNow Ambulance',
    debugShowCheckedModeBanner: false,
    theme: buildTheme(),
    home: _buildHome(),
  );

  Widget _buildHome() {
    if (_isRestoring) return const SplashScreen();
    if (_startupError != null) {
      return StartupErrorScreen(
        message: _startupError!,
        onRetry: _retryRestore,
        onSignIn: () async {
          await widget.sessionStore.clear();
          if (mounted) {
            setState(() {
              _startupError = null;
              _session = null;
            });
          }
        },
      );
    }
    final session = _session;
    if (session == null) {
      if (_showRegistration) {
        return AmbulanceRegistrationScreen(
          onSubmit: widget.gateway.requestAmbulanceRegistration,
          onBack: () => setState(() => _showRegistration = false),
        );
      }
      return LoginScreen(
        onLogin: _login,
        onOpenRegistration: () => setState(() => _showRegistration = true),
        notice: _loginNotice,
      );
    }
    if (session.ambulance == null) {
      return AmbulanceLinkScreen(
        user: session.user,
        onLink: _linkAmbulance,
        onLogout: _logout,
      );
    }
    return HomeShell(
      key: ValueKey(session.ambulance!.id),
      session: session,
      gateway: widget.gateway,
      enableLocationTracking: widget.enableLocationTracking,
      onLogout: _logout,
    );
  }
}

class SplashScreen extends StatelessWidget {
  const SplashScreen({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: kBlueLight,
    body: SafeArea(
      child: Center(
        child: Padding(
          padding: const EdgeInsets.all(28),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const AmbulanceIllustration(size: 168),
              const SizedBox(height: 22),
              const RescueNowWordmark(),
              const SizedBox(height: 10),
              Text(
                'Together for a faster rescue',
                style: Theme.of(context).textTheme.bodyLarge
                    ?.copyWith(color: kNavy, fontWeight: FontWeight.w500),
              ),
              const SizedBox(height: 34),
              const SizedBox(
                width: 28,
                height: 28,
                child: CircularProgressIndicator(strokeWidth: 2.5),
              ),
            ],
          ),
        ),
      ),
    ),
  );
}

class RescueNowWordmark extends StatelessWidget {
  const RescueNowWordmark({super.key, this.compact = false});

  final bool compact;

  @override
  Widget build(BuildContext context) => Row(
    mainAxisSize: MainAxisSize.min,
    children: [
      Container(
        width: compact ? 38 : 54,
        height: compact ? 38 : 54,
        decoration: BoxDecoration(
          color: kPrimary,
          borderRadius: BorderRadius.circular(compact ? 12 : 17),
        ),
        child: Icon(
          Icons.monitor_heart_rounded,
          color: Colors.white,
          size: compact ? 23 : 34,
        ),
      ),
      const SizedBox(width: 11),
      Text.rich(
        TextSpan(
          style: Theme.of(context).textTheme.headlineMedium
              ?.copyWith(fontSize: compact ? 22 : 32),
          children: [
            const TextSpan(text: 'Rescue'),
            TextSpan(
              text: 'Now',
              style: TextStyle(color: kPrimary),
            ),
          ],
        ),
      ),
    ],
  );
}

class AmbulanceIllustration extends StatelessWidget {
  const AmbulanceIllustration({super.key, this.size = 132});

  final double size;

  @override
  Widget build(BuildContext context) => SizedBox(
    width: size,
    height: size * 0.72,
    child: Stack(
      alignment: Alignment.center,
      children: [
        Positioned(
          bottom: size * 0.08,
          left: size * 0.08,
          right: size * 0.08,
          child: Container(
            height: size * 0.18,
            decoration: BoxDecoration(
              color: kPrimary.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(size),
            ),
          ),
        ),
        Positioned(
          bottom: size * 0.22,
          left: size * 0.1,
          child: Icon(
            Icons.local_hospital_rounded,
            color: kPrimary,
            size: size * 0.75,
          ),
        ),
        Positioned(
          top: 0,
          child: Icon(Icons.add_box_rounded, color: kDanger, size: size * 0.24),
        ),
      ],
    ),
  );
}

class StartupErrorScreen extends StatelessWidget {
  const StartupErrorScreen({
    required this.message,
    required this.onRetry,
    required this.onSignIn,
    super.key,
  });

  final String message;
  final VoidCallback onRetry;
  final VoidCallback onSignIn;

  @override
  Widget build(BuildContext context) => Scaffold(
    body: Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.cloud_off_rounded, size: 52, color: kDanger),
              const SizedBox(height: 18),
              Text(
                'Connexion au service impossible',
                style: Theme.of(context).textTheme.titleLarge,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 10),
              Text(message, textAlign: TextAlign.center),
              const SizedBox(height: 24),
              FilledButton.icon(
                onPressed: onRetry,
                icon: const Icon(Icons.refresh_rounded),
                label: const Text('Réessayer'),
              ),
              TextButton(
                onPressed: onSignIn,
                child: const Text('Utiliser un autre compte'),
              ),
            ],
          ),
        ),
      ),
    ),
  );
}

class LoginScreen extends StatefulWidget {
  const LoginScreen({
    required this.onLogin,
    required this.onOpenRegistration,
    this.notice,
    super.key,
  });

  final Future<void> Function(String email, String password, bool rememberMe)
  onLogin;
  final VoidCallback onOpenRegistration;
  final String? notice;

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _rememberMe = false;
  bool _showPassword = false;
  bool _isSubmitting = false;
  String? _error;

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _isSubmitting = true;
      _error = null;
    });
    try {
      await widget.onLogin(
        _emailController.text.trim(),
        _passwordController.text,
        _rememberMe,
      );
    } on GrpcError catch (error) {
      if (mounted) setState(() => _error = _grpcMessage(error));
    } on StateError catch (error) {
      if (mounted) setState(() => _error = error.message);
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    body: SafeArea(
      child: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 440),
            child: Column(
              children: [
                const SizedBox(height: 12),
                const RescueNowWordmark(),
                const SizedBox(height: 10),
                Text(
                  'Espace équipe ambulance',
                  style: Theme.of(context).textTheme.bodyLarge,
                ),
                const SizedBox(height: 30),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(22),
                    child: Form(
                      key: _formKey,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Text(
                            'Connexion',
                            style: Theme.of(context).textTheme.headlineMedium
                                ?.copyWith(fontSize: 26),
                            textAlign: TextAlign.center,
                          ),
                          const SizedBox(height: 8),
                          const Text(
                            'Accédez à votre compte ambulancier',
                            textAlign: TextAlign.center,
                          ),
                          const SizedBox(height: 24),
                          TextFormField(
                            key: const ValueKey('login-email'),
                            controller: _emailController,
                            keyboardType: TextInputType.emailAddress,
                            autofillHints: const [AutofillHints.username],
                            textInputAction: TextInputAction.next,
                            decoration: const InputDecoration(
                              labelText: 'Adresse e-mail',
                              prefixIcon: Icon(Icons.email_outlined),
                            ),
                            validator: (value) {
                              final email = value?.trim() ?? '';
                              if (email.isEmpty ||
                                  !email.contains('@') ||
                                  !email.contains('.')) {
                                return 'Saisissez une adresse e-mail valide.';
                              }
                              return null;
                            },
                          ),
                          const SizedBox(height: 14),
                          TextFormField(
                            key: const ValueKey('login-password'),
                            controller: _passwordController,
                            obscureText: !_showPassword,
                            autofillHints: const [AutofillHints.password],
                            textInputAction: TextInputAction.done,
                            onFieldSubmitted: (_) => _submit(),
                            decoration: InputDecoration(
                              labelText: 'Mot de passe',
                              prefixIcon: const Icon(
                                Icons.lock_outline_rounded,
                              ),
                              suffixIcon: IconButton(
                                tooltip: _showPassword
                                    ? 'Masquer le mot de passe'
                                    : 'Afficher le mot de passe',
                                onPressed: () => setState(
                                  () => _showPassword = !_showPassword,
                                ),
                                icon: Icon(
                                  _showPassword
                                      ? Icons.visibility_off_outlined
                                      : Icons.visibility_outlined,
                                ),
                              ),
                            ),
                            validator: (value) => (value ?? '').isEmpty
                                ? 'Saisissez votre mot de passe.'
                                : null,
                          ),
                          const SizedBox(height: 12),
                          CheckboxListTile(
                            contentPadding: EdgeInsets.zero,
                            controlAffinity: ListTileControlAffinity.leading,
                            title: const Text('Se souvenir de moi'),
                            value: _rememberMe,
                            onChanged: _isSubmitting
                                ? null
                                : (value) => setState(
                                    () => _rememberMe = value ?? false,
                                  ),
                          ),
                          if (widget.notice != null) ...[
                            const SizedBox(height: 8),
                            _MessageBox(
                              message: widget.notice!,
                              color: kPrimary,
                            ),
                          ],
                          if (_error != null) ...[
                            const SizedBox(height: 8),
                            _MessageBox(message: _error!, color: kDanger),
                          ],
                          const SizedBox(height: 14),
                          FilledButton.icon(
                            onPressed: _isSubmitting ? null : _submit,
                            icon: _isSubmitting
                                ? const SizedBox(
                                    height: 18,
                                    width: 18,
                                    child: CircularProgressIndicator(
                                      strokeWidth: 2,
                                      color: Colors.white,
                                    ),
                                  )
                                : const Icon(Icons.login_rounded),
                            label: Text(
                              _isSubmitting ? 'Connexion…' : 'Se connecter',
                            ),
                          ),
                          const SizedBox(height: 8),
                          TextButton(
                            key: const ValueKey('open-registration'),
                            onPressed: _isSubmitting
                                ? null
                                : widget.onOpenRegistration,
                            child: const Text('Créer un compte Ambulance'),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 18),
                Text(
                  'La connexion est vérifiée par le service Auth RescueNow.',
                  textAlign: TextAlign.center,
                  style: Theme.of(context).textTheme.bodySmall,
                ),
              ],
            ),
          ),
        ),
      ),
    ),
  );
}

class AmbulanceRegistrationScreen extends StatefulWidget {
  const AmbulanceRegistrationScreen({
    required this.onSubmit,
    required this.onBack,
    super.key,
  });

  final Future<auth_pb.AmbulanceRegistrationRequest> Function(
    String fullName,
    String email,
    String password,
  )
  onSubmit;
  final VoidCallback onBack;

  @override
  State<AmbulanceRegistrationScreen> createState() =>
      _AmbulanceRegistrationScreenState();
}

class _AmbulanceRegistrationScreenState
    extends State<AmbulanceRegistrationScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _confirmationController = TextEditingController();
  bool _isSubmitting = false;
  String? _error;
  bool _submitted = false;

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _confirmationController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _isSubmitting = true;
      _error = null;
    });
    try {
      final request = await widget.onSubmit(
        _nameController.text.trim(),
        _emailController.text.trim(),
        _passwordController.text,
      );
      if (request.status !=
          auth_pb
              .AmbulanceRegistrationStatus
              .AMBULANCE_REGISTRATION_STATUS_PENDING) {
        throw StateError(
          'Le serveur n’a pas enregistré une demande en attente.',
        );
      }
      if (mounted) setState(() => _submitted = true);
    } on GrpcError catch (error) {
      if (mounted) setState(() => _error = _grpcMessage(error));
    } on StateError catch (error) {
      if (mounted) setState(() => _error = error.message);
    } catch (error) {
      if (mounted) setState(() => _error = 'Échec de l’inscription : $error');
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    body: SafeArea(
      child: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 480),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(22),
                child: _submitted
                    ? Column(
                        mainAxisSize: MainAxisSize.min,
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          const Icon(
                            Icons.mark_email_read_outlined,
                            color: kPrimary,
                            size: 48,
                          ),
                          const SizedBox(height: 16),
                          Text(
                            'Demande envoyée',
                            textAlign: TextAlign.center,
                            style: Theme.of(context).textTheme.headlineSmall,
                          ),
                          const SizedBox(height: 12),
                          const Text(
                            'Votre demande d’inscription sera vérifiée par un administrateur. Vous pourrez vous connecter après son approbation.',
                            textAlign: TextAlign.center,
                          ),
                          const SizedBox(height: 16),
                          OutlinedButton(
                            onPressed: widget.onBack,
                            child: const Text('Retour à la connexion'),
                          ),
                        ],
                      )
                    : Form(
                        key: _formKey,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Text(
                              'Inscription Ambulance',
                              textAlign: TextAlign.center,
                              style: Theme.of(context).textTheme.headlineSmall,
                            ),
                            const SizedBox(height: 8),
                            const Text(
                              'Créez une demande. Un administrateur doit l’approuver avant la première connexion.',
                              textAlign: TextAlign.center,
                            ),
                            const SizedBox(height: 22),
                            TextFormField(
                              key: const ValueKey('registration-name'),
                              controller: _nameController,
                              maxLength: 120,
                              textCapitalization: TextCapitalization.words,
                              autofillHints: const [AutofillHints.name],
                              decoration: const InputDecoration(
                                labelText: 'Nom complet',
                                prefixIcon: Icon(Icons.person_outline),
                              ),
                              validator: (value) =>
                                  (value?.trim().isNotEmpty ?? false)
                                  ? null
                                  : 'Saisissez votre nom complet.',
                            ),
                            TextFormField(
                              key: const ValueKey('registration-email'),
                              controller: _emailController,
                              keyboardType: TextInputType.emailAddress,
                              autofillHints: const [AutofillHints.email],
                              decoration: const InputDecoration(
                                labelText: 'Adresse e-mail',
                                prefixIcon: Icon(Icons.email_outlined),
                              ),
                              validator: (value) {
                                final email = value?.trim() ?? '';
                                return email.contains('@') &&
                                        email.contains('.')
                                    ? null
                                    : 'Saisissez une adresse e-mail valide.';
                              },
                            ),
                            const SizedBox(height: 14),
                            TextFormField(
                              key: const ValueKey('registration-password'),
                              controller: _passwordController,
                              obscureText: true,
                              autofillHints: const [AutofillHints.newPassword],
                              decoration: const InputDecoration(
                                labelText:
                                    'Mot de passe (8 caractères minimum)',
                                prefixIcon: Icon(Icons.lock_outline),
                              ),
                              validator: (value) =>
                                  (value?.length ?? 0) >= 8 ? null : 'Le mot de passe doit contenir au moins 8 caractères.',
                            ),
                            const SizedBox(height: 14),
                            TextFormField(
                              key: const ValueKey('registration-confirmation'),
                              controller: _confirmationController,
                              obscureText: true,
                              textInputAction: TextInputAction.done,
                              onFieldSubmitted: (_) => _submit(),
                              decoration: const InputDecoration(
                                labelText: 'Confirmer le mot de passe',
                                prefixIcon: Icon(Icons.lock_outline),
                              ),
                              validator: (value) =>
                                  value == _passwordController.text
                                  ? null
                                  : 'Les mots de passe ne correspondent pas.',
                            ),
                            if (_error != null) ...[
                              const SizedBox(height: 12),
                              _MessageBox(message: _error!, color: kDanger),
                            ],
                            const SizedBox(height: 16),
                            FilledButton(
                              onPressed: _isSubmitting ? null : _submit,
                              child: _isSubmitting
                                  ? const CircularProgressIndicator()
                                  : const Text('Envoyer la demande'),
                            ),
                            TextButton(
                              onPressed: _isSubmitting ? null : widget.onBack,
                              child: const Text('Retour à la connexion'),
                            ),
                          ],
                        ),
                      ),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

class AmbulanceLinkScreen extends StatefulWidget {
  const AmbulanceLinkScreen({
    required this.user,
    required this.onLink,
    required this.onLogout,
    super.key,
  });

  final auth_pb.User user;
  final Future<void> Function(String ambulanceId) onLink;
  final Future<void> Function() onLogout;

  @override
  State<AmbulanceLinkScreen> createState() => _AmbulanceLinkScreenState();
}

class _AmbulanceLinkScreenState extends State<AmbulanceLinkScreen> {
  final _controller = TextEditingController();
  bool _isSubmitting = false;
  String? _error;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final id = _controller.text.trim();
    if (id.isEmpty) {
      setState(
        () => _error = 'Saisissez l’identifiant fourni par votre responsable.',
      );
      return;
    }
    setState(() {
      _isSubmitting = true;
      _error = null;
    });
    try {
      await widget.onLink(id);
    } on GrpcError catch (error) {
      if (mounted) setState(() => _error = _grpcMessage(error));
    } on StateError catch (error) {
      if (mounted) setState(() => _error = error.message);
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      title: const Text('Associer une ambulance'),
      actions: [
        IconButton(
          tooltip: 'Déconnexion',
          onPressed: widget.onLogout,
          icon: const Icon(Icons.logout_rounded),
        ),
      ],
    ),
    body: Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 440),
          child: Card(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Icon(
                    Icons.local_shipping_rounded,
                    color: kPrimary,
                    size: 54,
                  ),
                  const SizedBox(height: 14),
                  Text(
                    'Bonjour ${widget.user.fullName}',
                    style: Theme.of(context).textTheme.titleLarge,
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Le contrat Ambulance ne permet pas de retrouver une ambulance par utilisateur. Saisissez l’identifiant que votre responsable vous a communiqué.',
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 22),
                  TextField(
                    key: const ValueKey('ambulance-id'),
                    controller: _controller,
                    decoration: const InputDecoration(
                      labelText: 'Identifiant de l’ambulance',
                      prefixIcon: Icon(Icons.badge_outlined),
                    ),
                  ),
                  if (_error != null) ...[
                    const SizedBox(height: 12),
                    _MessageBox(message: _error!, color: kDanger),
                  ],
                  const SizedBox(height: 18),
                  FilledButton(
                    onPressed: _isSubmitting ? null : _submit,
                    child: Text(_isSubmitting ? 'Vérification…' : 'Continuer'),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

class HomeShell extends StatefulWidget {
  const HomeShell({
    required this.session,
    required this.gateway,
    required this.enableLocationTracking,
    required this.onLogout,
    super.key,
  });

  final ActiveSession session;
  final RescueNowGateway gateway;
  final bool enableLocationTracking;
  final Future<void> Function() onLogout;

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _selectedIndex = 0;
  late ambulance_pb.Ambulance _ambulance;
  List<dispatch_pb.Assignment> _assignments = [];
  final List<dispatch_pb.SubscribeToAssignmentsResponse> _notifications = [];
  final Map<String, Future<emergency_pb.Emergency>> _emergencyFutures = {};
  bool _isLoading = true;
  bool _isChangingAvailability = false;
  bool _isUpdatingLocation = false;
  String? _loadError;
  String? _streamMessage;
  String? _locationMessage;
  Position? _position;
  StreamSubscription<dispatch_pb.SubscribeToAssignmentsResponse>?
  _assignmentSubscription;
  StreamSubscription<Position>? _locationSubscription;
  Timer? _reconnectTimer;
  bool _connectingAssignments = false;
  bool _locationUpdateInProgress = false;
  Position? _pendingLocation;

  String get _token => widget.session.accessToken;
  String get _ambulanceId => widget.session.ambulanceId!;
  bool get _hasActiveAssignment => _assignments.any(
    (assignment) =>
        assignment.status ==
        dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_ACCEPTED,
  );
  bool get _availabilityLocked =>
      _hasActiveAssignment ||
      _ambulance.status == common_pb.AmbulanceStatus.AMBULANCE_STATUS_BUSY;

  @override
  void initState() {
    super.initState();
    _ambulance = widget.session.ambulance!;
    unawaited(_refresh());
    _connectToAssignments();
    if (widget.enableLocationTracking) {
      unawaited(_startLocationTracking());
    }
  }

  @override
  void dispose() {
    _reconnectTimer?.cancel();
    unawaited(_assignmentSubscription?.cancel());
    unawaited(_locationSubscription?.cancel());
    super.dispose();
  }

  Future<void> _refresh() async {
    if (mounted) {
      setState(() {
        _isLoading = true;
        _loadError = null;
      });
    }
    try {
      final ambulance = await widget.gateway.getAmbulance(_token, _ambulanceId);
      final assignments = await widget.gateway.listAssignments(
        _token,
        _ambulanceId,
      );
      if (ambulance.userId != widget.session.user.id) {
        throw StateError(
          'Le serveur a renvoyé une ambulance associée à un autre compte.',
        );
      }
      if (mounted) {
        setState(() {
          _ambulance = ambulance;
          _assignments = assignments;
          _emergencyFutures.clear();
          _isLoading = false;
        });
      }
    } on GrpcError catch (error) {
      if (mounted) {
        setState(() {
          _loadError = _grpcMessage(error);
          _isLoading = false;
        });
      }
    } on StateError catch (error) {
      if (mounted) {
        setState(() {
          _loadError = error.message;
          _isLoading = false;
        });
      }
    }
  }

  Future<emergency_pb.Emergency> _emergencyFor(
    dispatch_pb.Assignment assignment,
  ) => _emergencyFutures.putIfAbsent(
    assignment.emergencyId,
    () => widget.gateway.getEmergency(_token, assignment.emergencyId),
  );

  void _connectToAssignments() {
    if (!mounted || _connectingAssignments || _assignmentSubscription != null) {
      return;
    }
    _connectingAssignments = true;
    _assignmentSubscription = widget.gateway
        .subscribeToAssignments(_token, _ambulanceId)
        .listen(
          (event) {
            if (!mounted) return;
            setState(() {
              _streamMessage = null;
              _notifications.insert(0, event);
              if (_notifications.length > 30) _notifications.removeLast();
            });
            unawaited(_refresh());
          },
          onError: (Object error) {
            if (mounted) {
              setState(
                () => _streamMessage =
                    'Flux temps réel interrompu; reconnexion automatique en cours. $error',
              );
            }
            _scheduleAssignmentReconnect();
          },
          onDone: () {
            if (mounted) {
              setState(
                () => _streamMessage =
                    'Flux temps réel fermé; reconnexion automatique en cours.',
              );
            }
            _scheduleAssignmentReconnect();
          },
        );
    _connectingAssignments = false;
  }

  void _scheduleAssignmentReconnect() {
    _assignmentSubscription = null;
    if (!mounted) return;
    _reconnectTimer?.cancel();
    _reconnectTimer = Timer(const Duration(seconds: 5), _connectToAssignments);
  }

  Future<void> _startLocationTracking() async {
    if (!await Geolocator.isLocationServiceEnabled()) {
      if (mounted) {
        setState(
          () => _locationMessage = 'Activez le service de localisation pour partager votre position.',
        );
      }
      return;
    }

    var permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }
    if (permission == LocationPermission.denied ||
        permission == LocationPermission.deniedForever) {
      if (mounted) {
        setState(
          () => _locationMessage = 'La permission de localisation est nécessaire pour transmettre votre position.',
        );
      }
      return;
    }

    final settings = Platform.isAndroid
        ? AndroidSettings(
            accuracy: LocationAccuracy.high,
            distanceFilter: 25,
            intervalDuration: const Duration(seconds: 30),
          )
        : const LocationSettings(
            accuracy: LocationAccuracy.high,
            distanceFilter: 25,
          );
    _locationSubscription =
        Geolocator.getPositionStream(locationSettings: settings).listen(
          (position) {
            if (!mounted) return;
            setState(() {
              _position = position;
              _locationMessage = null;
            });
            _queueLocationUpdate(position);
          },
          onError: (Object error) {
            if (mounted) {
              setState(
                () => _locationMessage =
                    'La localisation n’a pas pu être suivie : $error',
              );
            }
          },
        );
  }

  void _queueLocationUpdate(Position position) {
    _pendingLocation = position;
    if (_locationUpdateInProgress) return;
    unawaited(_sendPendingLocation());
  }

  Future<void> _sendPendingLocation() async {
    _locationUpdateInProgress = true;
    try {
      while (_pendingLocation != null && mounted) {
        final position = _pendingLocation!;
        _pendingLocation = null;
        await widget.gateway.updateLocation(
          _token,
          _ambulanceId,
          position.latitude,
          position.longitude,
        );
      }
    } on GrpcError catch (error) {
      if (mounted) {
        setState(
          () => _locationMessage =
              'La position n’a pas été confirmée par le service Ambulance : ${error.message}',
        );
      }
    } finally {
      _locationUpdateInProgress = false;
    }
  }

  Future<void> _requestLocation() async {
    setState(() => _isUpdatingLocation = true);
    try {
      final position = await Geolocator.getCurrentPosition();
      if (!mounted) return;
      setState(() {
        _position = position;
        _locationMessage = null;
      });
      await widget.gateway.updateLocation(
        _token,
        _ambulanceId,
        position.latitude,
        position.longitude,
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Position confirmée par le serveur.')),
        );
      }
    } on GrpcError catch (error) {
      if (mounted) {
        setState(() => _locationMessage = _grpcMessage(error));
      }
    } on LocationServiceDisabledException {
      if (mounted) {
        setState(
          () => _locationMessage = 'Le service de localisation est désactivé.',
        );
      }
    } on PermissionDeniedException {
      if (mounted) {
        setState(
          () => _locationMessage = 'Permission de localisation refusée.',
        );
      }
    } finally {
      if (mounted) setState(() => _isUpdatingLocation = false);
    }
  }

  Future<void> _changeAvailability(bool available) async {
    if (_isChangingAvailability) return;
    if (available && _availabilityLocked) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'Terminez l’intervention en cours avant de redevenir disponible.',
          ),
        ),
      );
      return;
    }

    setState(() => _isChangingAvailability = true);
    final target = available
        ? common_pb.AmbulanceStatus.AMBULANCE_STATUS_AVAILABLE
        : common_pb.AmbulanceStatus.AMBULANCE_STATUS_OFFLINE;
    try {
      final updated = await widget.gateway.updateAvailability(
        _token,
        _ambulanceId,
        target,
      );
      if (updated.status != target) {
        throw StateError('Le serveur n’a pas confirmé le statut demandé.');
      }
      if (mounted) setState(() => _ambulance = updated);
    } on GrpcError catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text(_grpcMessage(error))));
      }
    } on StateError catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text(error.message)));
      }
    } finally {
      if (mounted) setState(() => _isChangingAvailability = false);
    }
  }

  Future<void> _openAssignment(dispatch_pb.Assignment assignment) async {
    await Navigator.of(context).push<void>(
      MaterialPageRoute(
        builder: (_) => AssignmentDetailScreen(
          assignment: assignment,
          gateway: widget.gateway,
          session: widget.session,
        ),
      ),
    );
    await _refresh();
  }

  dispatch_pb.Assignment? get _mapAssignment => _assignments
      .where(
        (assignment) =>
            assignment.status ==
                dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_ACCEPTED ||
            assignment.status ==
                dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_PENDING,
      )
      .firstOrNull;

  Future<void> _showNotifications() async {
    await showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      builder: (context) => SafeArea(
        child: SizedBox(
          height: 420,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 8, 20, 14),
                child: Text(
                  'Notifications',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
              ),
              Expanded(
                child: _notifications.isEmpty
                    ? const Center(
                        child: Text('Aucune notification reçue du serveur.'),
                      )
                    : ListView.separated(
                        itemCount: _notifications.length,
                        separatorBuilder: (_, _) =>
                            const Divider(height: 1, indent: 64),
                        itemBuilder: (context, index) {
                          final event = _notifications[index];
                          return ListTile(
                            leading: const CircleAvatar(
                              backgroundColor: kBlueLight,
                              child: Icon(
                                Icons.notifications_active_outlined,
                                color: kPrimary,
                              ),
                            ),
                            title: Text('Affectation ${event.assignment.id}'),
                            subtitle: Text(
                              _assignmentStatusLabel(event.assignment.status),
                            ),
                            onTap: () {
                              Navigator.pop(context);
                              unawaited(_openAssignment(event.assignment));
                            },
                          );
                        },
                      ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final titles = ['Accueil', 'Mes affectations', 'Carte', 'Profil'];
    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            const Icon(Icons.monitor_heart_rounded, color: kPrimary),
            const SizedBox(width: 8),
            Text(titles[_selectedIndex]),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Notifications',
            onPressed: _showNotifications,
            icon: Badge(
              isLabelVisible: _notifications.isNotEmpty,
              label: Text('${_notifications.length}'),
              child: const Icon(Icons.notifications_none_rounded),
            ),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: IndexedStack(
        index: _selectedIndex,
        children: [
          _DashboardTab(
            session: widget.session,
            ambulance: _ambulance,
            assignments: _assignments,
            isLoading: _isLoading,
            isChangingAvailability: _isChangingAvailability,
            availabilityLocked: _availabilityLocked,
            loadError: _loadError,
            streamMessage: _streamMessage,
            emergencyFor: _emergencyFor,
            onAvailabilityChanged: _changeAvailability,
            onOpenAssignment: _openAssignment,
            onRefresh: _refresh,
          ),
          _AssignmentsTab(
            assignments: _assignments,
            isLoading: _isLoading,
            loadError: _loadError,
            emergencyFor: _emergencyFor,
            onOpenAssignment: _openAssignment,
            onRefresh: _refresh,
          ),
          _MapTab(
            position: _position,
            targetAssignment: _mapAssignment,
            emergencyFor: _emergencyFor,
            locationMessage: _locationMessage,
            isUpdatingLocation: _isUpdatingLocation,
            onRequestLocation: _requestLocation,
          ),
          _ProfileTab(
            session: widget.session,
            ambulance: _ambulance,
            locationMessage: _locationMessage,
            onLogout: widget.onLogout,
          ),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _selectedIndex,
        onDestinationSelected: (index) =>
            setState(() => _selectedIndex = index),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home_rounded),
            label: 'Accueil',
          ),
          NavigationDestination(
            icon: Icon(Icons.assignment_outlined),
            selectedIcon: Icon(Icons.assignment_rounded),
            label: 'Interventions',
          ),
          NavigationDestination(
            icon: Icon(Icons.map_outlined),
            selectedIcon: Icon(Icons.map_rounded),
            label: 'Carte',
          ),
          NavigationDestination(
            icon: Icon(Icons.person_outline_rounded),
            selectedIcon: Icon(Icons.person_rounded),
            label: 'Profil',
          ),
        ],
      ),
    );
  }
}

class _DashboardTab extends StatelessWidget {
  const _DashboardTab({
    required this.session,
    required this.ambulance,
    required this.assignments,
    required this.isLoading,
    required this.isChangingAvailability,
    required this.availabilityLocked,
    required this.loadError,
    required this.streamMessage,
    required this.emergencyFor,
    required this.onAvailabilityChanged,
    required this.onOpenAssignment,
    required this.onRefresh,
  });

  final ActiveSession session;
  final ambulance_pb.Ambulance ambulance;
  final List<dispatch_pb.Assignment> assignments;
  final bool isLoading;
  final bool isChangingAvailability;
  final bool availabilityLocked;
  final String? loadError;
  final String? streamMessage;
  final Future<emergency_pb.Emergency> Function(
    dispatch_pb.Assignment assignment,
  )
  emergencyFor;
  final ValueChanged<bool> onAvailabilityChanged;
  final ValueChanged<dispatch_pb.Assignment> onOpenAssignment;
  final VoidCallback onRefresh;

  @override
  Widget build(BuildContext context) {
    final completed = assignments
        .where(
          (item) =>
              item.status ==
              dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_COMPLETED,
        )
        .length;
    final active = assignments
        .where(
          (item) =>
              item.status ==
              dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_ACCEPTED,
        )
        .length;
    final hasActiveAssignment = active > 0;
    final upcoming = assignments.where(
      (item) =>
          item.status ==
          dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_PENDING,
    );
    final next =
        upcoming.firstOrNull ??
        assignments
            .where(
              (item) =>
                  item.status ==
                  dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_ACCEPTED,
            )
            .firstOrNull;
    final isAvailable =
        ambulance.status ==
        common_pb.AmbulanceStatus.AMBULANCE_STATUS_AVAILABLE;
    final isOffline =
        ambulance.status == common_pb.AmbulanceStatus.AMBULANCE_STATUS_OFFLINE;

    return RefreshIndicator(
      onRefresh: () async => onRefresh(),
      child: ListView(
        padding: const EdgeInsets.fromLTRB(18, 12, 18, 28),
        children: [
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Bonjour, ${session.user.fullName}',
                      style: Theme.of(context).textTheme.headlineMedium,
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '${ambulance.crewName} · ${ambulance.name.isEmpty ? ambulance.plateNumber : ambulance.name}',
                    ),
                  ],
                ),
              ),
              IconButton(
                tooltip: 'Actualiser',
                onPressed: isLoading ? null : onRefresh,
                icon: const Icon(Icons.refresh_rounded),
              ),
            ],
          ),
          if (loadError != null) ...[
            const SizedBox(height: 14),
            _MessageBox(message: loadError!, color: kDanger),
          ],
          if (streamMessage != null) ...[
            const SizedBox(height: 10),
            _MessageBox(message: streamMessage!, color: kPrimary),
          ],
          const SizedBox(height: 18),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(18),
              child: Row(
                children: [
                  Container(
                    width: 46,
                    height: 46,
                    decoration: BoxDecoration(
                      color:
                          (availabilityLocked
                                  ? kDanger
                                  : isAvailable
                                  ? kSuccess
                                  : Colors.blueGrey)
                              .withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Icon(
                      availabilityLocked
                          ? Icons.emergency_rounded
                          : Icons.radio_button_checked_rounded,
                      color: availabilityLocked
                          ? kDanger
                          : isAvailable
                          ? kSuccess
                          : Colors.blueGrey,
                    ),
                  ),
                  const SizedBox(width: 13),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          availabilityLocked
                              ? hasActiveAssignment
                                    ? 'En intervention'
                                    : 'Occupée'
                              : isAvailable
                              ? 'Disponible'
                              : isOffline
                              ? 'Hors ligne'
                              : 'Occupée',
                          style: Theme.of(context).textTheme.titleMedium,
                        ),
                        const SizedBox(height: 3),
                        Text(
                          availabilityLocked
                              ? 'Le statut occupé est verrouillé jusqu’à la fin de l’intervention.'
                              : 'Mettez à jour votre disponibilité.',
                        ),
                      ],
                    ),
                  ),
                  if (availabilityLocked)
                    const Icon(Icons.lock_outline_rounded, color: kNavy)
                  else
                    Switch.adaptive(
                      value: isAvailable,
                      onChanged: isChangingAvailability
                          ? null
                          : onAvailabilityChanged,
                      activeTrackColor: kSuccess,
                    ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 18),
          Row(
            children: [
              Expanded(
                child: _StatisticCard(
                  icon: Icons.assignment_turned_in_outlined,
                  label: 'Affectations',
                  value: '${assignments.length}',
                  tint: kPrimary,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _StatisticCard(
                  icon: Icons.medical_services_outlined,
                  label: 'En cours',
                  value: '$active',
                  tint: kDanger,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _StatisticCard(
                  icon: Icons.task_alt_rounded,
                  label: 'Terminées',
                  value: '$completed',
                  tint: kSuccess,
                ),
              ),
            ],
          ),
          const SizedBox(height: 22),
          Row(
            children: [
              Expanded(
                child: Text(
                  'Prochaine affectation',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
              ),
              if (isLoading)
                const SizedBox(
                  width: 18,
                  height: 18,
                  child: CircularProgressIndicator(strokeWidth: 2),
                ),
            ],
          ),
          const SizedBox(height: 12),
          if (next != null)
            _AssignmentCard(
              assignment: next,
              emergencyFuture: emergencyFor(next),
              onTap: () => onOpenAssignment(next),
              showAction: true,
            )
          else if (!isLoading)
            const _EmptyCard(
              icon: Icons.event_available_outlined,
              title: 'Aucune affectation en attente',
              message: 'Les nouvelles affectations apparaîtront ici.',
            ),
        ],
      ),
    );
  }
}

class _AssignmentsTab extends StatefulWidget {
  const _AssignmentsTab({
    required this.assignments,
    required this.isLoading,
    required this.loadError,
    required this.emergencyFor,
    required this.onOpenAssignment,
    required this.onRefresh,
  });

  final List<dispatch_pb.Assignment> assignments;
  final bool isLoading;
  final String? loadError;
  final Future<emergency_pb.Emergency> Function(
    dispatch_pb.Assignment assignment,
  )
  emergencyFor;
  final ValueChanged<dispatch_pb.Assignment> onOpenAssignment;
  final VoidCallback onRefresh;

  @override
  State<_AssignmentsTab> createState() => _AssignmentsTabState();
}

class _AssignmentsTabState extends State<_AssignmentsTab> {
  int _filterIndex = 0;
  static const _filters = ['En attente', 'Acceptées', 'Refusées', 'Terminées'];

  bool _matches(dispatch_pb.Assignment assignment) {
    final status = assignment.status;
    switch (_filterIndex) {
      case 0:
        return status ==
            dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_PENDING;
      case 1:
        return status ==
            dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_ACCEPTED;
      case 2:
        return status ==
                dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_REJECTED ||
            status ==
                dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_CANCELLED;
      case 3:
        return status ==
            dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_COMPLETED;
      default:
        return false;
    }
  }

  @override
  Widget build(BuildContext context) {
    final filtered = widget.assignments.where(_matches).toList(growable: false);
    return Column(
      children: [
        SizedBox(
          height: 56,
          child: ListView.separated(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            scrollDirection: Axis.horizontal,
            itemCount: _filters.length,
            separatorBuilder: (_, _) => const SizedBox(width: 8),
            itemBuilder: (context, index) => ChoiceChip(
              label: Text(_filters[index]),
              selected: _filterIndex == index,
              onSelected: (_) => setState(() => _filterIndex = index),
            ),
          ),
        ),
        if (widget.loadError != null)
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
            child: _MessageBox(message: widget.loadError!, color: kDanger),
          ),
        Expanded(
          child: RefreshIndicator(
            onRefresh: () async => widget.onRefresh(),
            child: widget.isLoading && widget.assignments.isEmpty
                ? const Center(child: CircularProgressIndicator())
                : filtered.isEmpty
                ? ListView(
                    children: const [
                      SizedBox(height: 110),
                      _EmptyCard(
                        icon: Icons.assignment_outlined,
                        title: 'Aucune affectation',
                        message: 'Les affectations confirmées par le serveur apparaîtront dans cette catégorie.',
                      ),
                    ],
                  )
                : ListView.separated(
                    padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
                    itemCount: filtered.length,
                    separatorBuilder: (_, _) => const SizedBox(height: 12),
                    itemBuilder: (context, index) {
                      final assignment = filtered[index];
                      return _AssignmentCard(
                        assignment: assignment,
                        emergencyFuture: widget.emergencyFor(assignment),
                        onTap: () => widget.onOpenAssignment(assignment),
                        showAction: false,
                      );
                    },
                  ),
          ),
        ),
      ],
    );
  }
}

class _AssignmentCard extends StatelessWidget {
  const _AssignmentCard({
    required this.assignment,
    required this.emergencyFuture,
    required this.onTap,
    required this.showAction,
  });

  final dispatch_pb.Assignment assignment;
  final Future<emergency_pb.Emergency> emergencyFuture;
  final VoidCallback onTap;
  final bool showAction;

  @override
  Widget build(BuildContext context) => Card(
    child: InkWell(
      borderRadius: BorderRadius.circular(20),
      onTap: onTap,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    'Urgence #${assignment.emergencyId}',
                    style: Theme.of(context).textTheme.titleMedium,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                _StatusPill(
                  label: _assignmentStatusLabel(assignment.status),
                  color: _assignmentStatusColor(assignment.status),
                ),
              ],
            ),
            const SizedBox(height: 12),
            FutureBuilder<emergency_pb.Emergency>(
              future: emergencyFuture,
              builder: (context, snapshot) {
                if (snapshot.hasError) {
                  return Text(
                    'Détails indisponibles : ${_friendlyError(snapshot.error!)}',
                    style: const TextStyle(color: kDanger),
                  );
                }
                if (!snapshot.hasData) {
                  return const LinearProgressIndicator(minHeight: 2);
                }
                final emergency = snapshot.data!;
                return Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(_emergencyTypeLabel(emergency.type)),
                    const SizedBox(height: 5),
                    Row(
                      children: [
                        const Icon(
                          Icons.location_on_outlined,
                          size: 17,
                          color: kPrimary,
                        ),
                        const SizedBox(width: 4),
                        Expanded(
                          child: Text(
                            '${emergency.latitude.toStringAsFixed(4)}, ${emergency.longitude.toStringAsFixed(4)}',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                  ],
                );
              },
            ),
            if (showAction) ...[
              const SizedBox(height: 14),
              FilledButton.icon(
                onPressed: onTap,
                icon: const Icon(Icons.visibility_outlined),
                label: const Text('Voir les détails'),
              ),
            ],
          ],
        ),
      ),
    ),
  );
}

class _MapTab extends StatelessWidget {
  const _MapTab({
    required this.position,
    required this.targetAssignment,
    required this.emergencyFor,
    required this.locationMessage,
    required this.isUpdatingLocation,
    required this.onRequestLocation,
  });

  final Position? position;
  final dispatch_pb.Assignment? targetAssignment;
  final Future<emergency_pb.Emergency> Function(
    dispatch_pb.Assignment assignment,
  )
  emergencyFor;
  final String? locationMessage;
  final bool isUpdatingLocation;
  final VoidCallback onRequestLocation;

  @override
  Widget build(BuildContext context) {
    final assignment = targetAssignment;
    if (assignment == null) {
      return _MapEmptyState(
        locationMessage: locationMessage,
        isUpdatingLocation: isUpdatingLocation,
        onRequestLocation: onRequestLocation,
      );
    }
    return FutureBuilder<emergency_pb.Emergency>(
      future: emergencyFor(assignment),
      builder: (context, snapshot) {
        if (snapshot.hasError) {
          return Center(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: _MessageBox(
                message: _friendlyError(snapshot.error!),
                color: kDanger,
              ),
            ),
          );
        }
        if (!snapshot.hasData) {
          return const Center(child: CircularProgressIndicator());
        }
        final emergency = snapshot.data!;
        final hasDestination =
            emergency.latitude != 0 || emergency.longitude != 0;
        final destination = hasDestination
            ? LatLng(emergency.latitude, emergency.longitude)
            : null;
        final current = position == null
            ? null
            : LatLng(position!.latitude, position!.longitude);
        final center = current ?? destination;
        if (center == null) {
          return _MapEmptyState(
            locationMessage: locationMessage,
            isUpdatingLocation: isUpdatingLocation,
            onRequestLocation: onRequestLocation,
          );
        }
        final markers = <Marker>[
          if (current != null)
            Marker(
              point: current,
              width: 44,
              height: 44,
              child: const Icon(
                Icons.local_shipping_rounded,
                color: kPrimary,
                size: 36,
              ),
            ),
          if (destination != null)
            Marker(
              point: destination,
              width: 44,
              height: 44,
              child: const Icon(
                Icons.location_on_rounded,
                color: kDanger,
                size: 40,
              ),
            ),
        ];
        return Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                'Localisation de l’intervention',
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 12),
              Expanded(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(20),
                  child: Stack(
                    children: [
                      FlutterMap(
                        options: MapOptions(
                          initialCenter: center,
                          initialZoom: 13,
                        ),
                        children: [
                          TileLayer(
                            urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                            userAgentPackageName:
                                'com.rescuenow.rescuenow_ambulance',
                          ),
                          MarkerLayer(markers: markers),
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
                            padding: EdgeInsets.symmetric(
                              horizontal: 7,
                              vertical: 4,
                            ),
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
              ),
              const SizedBox(height: 14),
              Text(
                'Urgence #${emergency.id}',
                style: Theme.of(context).textTheme.titleMedium,
              ),
              const SizedBox(height: 5),
              Text(
                '${emergency.latitude.toStringAsFixed(5)}, ${emergency.longitude.toStringAsFixed(5)}',
              ),
              if (locationMessage != null) ...[
                const SizedBox(height: 8),
                _MessageBox(message: locationMessage!, color: kDanger),
              ],
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: isUpdatingLocation ? null : onRequestLocation,
                      icon: isUpdatingLocation
                          ? const SizedBox(
                              width: 17,
                              height: 17,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : const Icon(Icons.my_location_rounded),
                      label: const Text('Ma position'),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: FilledButton.icon(
                      onPressed: destination == null
                          ? null
                          : () => _openNavigation(
                              context,
                              destination.latitude,
                              destination.longitude,
                            ),
                      icon: const Icon(Icons.navigation_rounded),
                      label: const Text('Itinéraire'),
                    ),
                  ),
                ],
              ),
            ],
          ),
        );
      },
    );
  }
}

class _MapEmptyState extends StatelessWidget {
  const _MapEmptyState({
    required this.locationMessage,
    required this.isUpdatingLocation,
    required this.onRequestLocation,
  });

  final String? locationMessage;
  final bool isUpdatingLocation;
  final VoidCallback onRequestLocation;

  @override
  Widget build(BuildContext context) => Center(
    child: Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Icon(Icons.map_outlined, size: 62, color: kPrimary),
          const SizedBox(height: 16),
          Text(
            'Aucune position disponible',
            style: Theme.of(context).textTheme.titleLarge,
          ),
          const SizedBox(height: 8),
          Text(
            locationMessage ?? 'La carte affichera votre position ou celle d’une affectation réelle.',
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 16),
          OutlinedButton.icon(
            onPressed: isUpdatingLocation ? null : onRequestLocation,
            icon: const Icon(Icons.my_location_rounded),
            label: const Text('Actualiser ma position'),
          ),
        ],
      ),
    ),
  );
}

class _ProfileTab extends StatelessWidget {
  const _ProfileTab({
    required this.session,
    required this.ambulance,
    required this.locationMessage,
    required this.onLogout,
  });

  final ActiveSession session;
  final ambulance_pb.Ambulance ambulance;
  final String? locationMessage;
  final Future<void> Function() onLogout;

  @override
  Widget build(BuildContext context) => ListView(
    padding: const EdgeInsets.all(18),
    children: [
      Card(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            children: [
              const CircleAvatar(
                radius: 34,
                backgroundColor: kBlueLight,
                child: Icon(Icons.person_rounded, color: kPrimary, size: 36),
              ),
              const SizedBox(height: 12),
              Text(
                session.user.fullName,
                style: Theme.of(context).textTheme.titleLarge,
                textAlign: TextAlign.center,
              ),
              Text(session.user.email),
            ],
          ),
        ),
      ),
      const SizedBox(height: 14),
      Card(
        child: Column(
          children: [
            _ProfileRow(
              icon: Icons.local_shipping_outlined,
              label: 'Ambulance',
              value: ambulance.name.isEmpty
                  ? ambulance.plateNumber
                  : ambulance.name,
            ),
            const Divider(height: 1, indent: 54),
            _ProfileRow(
              icon: Icons.badge_outlined,
              label: 'Identifiant',
              value: ambulance.id,
            ),
            const Divider(height: 1, indent: 54),
            _ProfileRow(
              icon: Icons.groups_outlined,
              label: 'Équipe',
              value: ambulance.crewName,
            ),
          ],
        ),
      ),
      if (locationMessage != null) ...[
        const SizedBox(height: 14),
        _MessageBox(message: locationMessage!, color: kDanger),
      ],
      const SizedBox(height: 22),
      OutlinedButton.icon(
        onPressed: onLogout,
        icon: const Icon(Icons.logout_rounded),
        label: const Text('Déconnexion'),
      ),
    ],
  );
}

class _StatisticCard extends StatelessWidget {
  const _StatisticCard({
    required this.icon,
    required this.label,
    required this.value,
    required this.tint,
  });

  final IconData icon;
  final String label;
  final String value;
  final Color tint;

  @override
  Widget build(BuildContext context) => Card(
    child: Padding(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 14),
      child: Column(
        children: [
          Icon(icon, color: tint, size: 22),
          const SizedBox(height: 8),
          Text(
            value,
            style: Theme.of(context).textTheme.titleLarge
                ?.copyWith(color: tint, fontWeight: FontWeight.w800),
          ),
          Text(
            label,
            style: Theme.of(context).textTheme.bodySmall,
            textAlign: TextAlign.center,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    ),
  );
}

class _ProfileRow extends StatelessWidget {
  const _ProfileRow({
    required this.icon,
    required this.label,
    required this.value,
  });

  final IconData icon;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) => ListTile(
    leading: Icon(icon, color: kPrimary),
    title: Text(label, style: Theme.of(context).textTheme.bodySmall),
    subtitle: Text(
      value.isEmpty ? 'Non renseigné' : value,
      maxLines: 1,
      overflow: TextOverflow.ellipsis,
    ),
  );
}

class _StatusPill extends StatelessWidget {
  const _StatusPill({required this.label, required this.color});

  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
    decoration: BoxDecoration(
      color: color.withValues(alpha: 0.1),
      borderRadius: BorderRadius.circular(30),
    ),
    child: Text(
      label,
      style: TextStyle(color: color, fontSize: 12, fontWeight: FontWeight.w700),
    ),
  );
}

class _EmptyCard extends StatelessWidget {
  const _EmptyCard({
    required this.icon,
    required this.title,
    required this.message,
  });

  final IconData icon;
  final String title;
  final String message;

  @override
  Widget build(BuildContext context) => Card(
    child: Padding(
      padding: const EdgeInsets.all(22),
      child: Column(
        children: [
          Icon(icon, size: 36, color: kPrimary),
          const SizedBox(height: 10),
          Text(title, style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 5),
          Text(message, textAlign: TextAlign.center),
        ],
      ),
    ),
  );
}

class _MessageBox extends StatelessWidget {
  const _MessageBox({required this.message, required this.color});

  final String message;
  final Color color;

  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.all(12),
    decoration: BoxDecoration(
      color: color.withValues(alpha: 0.09),
      borderRadius: BorderRadius.circular(12),
      border: Border.all(color: color.withValues(alpha: 0.3)),
    ),
    child: Text(message, style: TextStyle(color: color)),
  );
}

String _grpcMessage(GrpcError error) {
  if (error.code == StatusCode.unavailable) {
    return 'Service indisponible. Vérifiez le réseau et l’adresse du serveur. (${error.message})';
  }
  if (error.code == StatusCode.unauthenticated) {
    return 'Identifiants invalides ou session expirée.';
  }
  return error.message ?? error.toString();
}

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

Color _assignmentStatusColor(dispatch_enum.AssignmentStatus status) {
  if (status == dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_PENDING) {
    return kDanger;
  }
  if (status == dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_ACCEPTED) {
    return kPrimary;
  }
  if (status == dispatch_enum.AssignmentStatus.ASSIGNMENT_STATUS_COMPLETED) {
    return kSuccess;
  }
  return Colors.blueGrey;
}

String _emergencyTypeLabel(emergency_pb.EmergencyType type) {
  if (type == emergency_pb.EmergencyType.EMERGENCY_TYPE_ACCIDENT) {
    return 'Accident de la route';
  }
  if (type == emergency_pb.EmergencyType.EMERGENCY_TYPE_MEDICAL_EMERGENCY) {
    return 'Urgence médicale';
  }
  if (type == emergency_pb.EmergencyType.EMERGENCY_TYPE_FIRE) {
    return 'Incendie';
  }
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
