// ignore_for_file: deprecated_member_use
import 'package:flutter/material.dart';
import '../api.dart';
import 'ui_helpers.dart';

/// Connexion / inscription (memes endpoints que le site web).
class AuthScreen extends StatefulWidget {
  final VoidCallback onLoggedIn;
  const AuthScreen({super.key, required this.onLoggedIn});
  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nom = TextEditingController();
  final _prenom = TextEditingController();
  final _email = TextEditingController();
  final _password = TextEditingController();
  bool _register = false;
  bool _busy = false;

  @override
  void dispose() {
    for (final c in [_nom, _prenom, _email, _password]) {
      c.dispose();
    }
    super.dispose();
  }

  String? _required(String? v) => (v == null || v.trim().isEmpty) ? 'Champ obligatoire' : null;

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _busy = true);
    try {
      final email = _email.text.trim();
      final pwd = _password.text;
      if (_register) {
        await Api.register(_nom.text.trim(), _prenom.text.trim(), email, pwd);
      }
      final user = await Api.login(email, pwd);
      await Session.save(user['id'] as int);
      widget.onLoggedIn();
    } catch (e) {
      if (mounted) showSnack(context, errMsg(e));
    }
    if (mounted) setState(() => _busy = false);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: Form(
              key: _formKey,
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                const Icon(Icons.local_pizza, size: 64, color: Colors.deepOrange),
                const SizedBox(height: 8),
                Text("Pizza Pete's", style: Theme.of(context).textTheme.headlineMedium),
                const SizedBox(height: 24),
                if (_register) ...[
                  TextFormField(
                      controller: _nom,
                      validator: _required,
                      decoration: const InputDecoration(labelText: 'Nom', border: OutlineInputBorder())),
                  const SizedBox(height: 12),
                  TextFormField(
                      controller: _prenom,
                      validator: _required,
                      decoration: const InputDecoration(labelText: 'PrÃ©nom', border: OutlineInputBorder())),
                  const SizedBox(height: 12),
                ],
                TextFormField(
                  controller: _email,
                  keyboardType: TextInputType.emailAddress,
                  validator: (v) => (v == null || !v.contains('@')) ? 'Email invalide' : null,
                  decoration: const InputDecoration(labelText: 'Email', border: OutlineInputBorder()),
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _password,
                  obscureText: true,
                  validator: _required,
                  decoration: const InputDecoration(labelText: 'Mot de passe', border: OutlineInputBorder()),
                ),
                const SizedBox(height: 20),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton(
                    onPressed: _busy ? null : _submit,
                    child: _busy
                        ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2))
                        : Text(_register ? "S'inscrire" : 'Se connecter'),
                  ),
                ),
                TextButton(
                  onPressed: () => setState(() => _register = !_register),
                  child: Text(_register ? 'DÃ©jÃ  un compte ? Se connecter' : 'Pas de compte ? CrÃ©er un compte'),
                ),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}
