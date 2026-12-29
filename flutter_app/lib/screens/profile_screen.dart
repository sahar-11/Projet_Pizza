// ignore_for_file: deprecated_member_use
import 'package:flutter/material.dart';
import '../api.dart';
import 'ui_helpers.dart';

/// US3 - Consulter et modifier le profil
class ProfileScreen extends StatefulWidget {
  final VoidCallback onLogout;
  const ProfileScreen({super.key, required this.onLogout});
  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nom = TextEditingController();
  final _prenom = TextEditingController();
  final _email = TextEditingController();
  final _tel = TextEditingController();
  final _adresse = TextEditingController();
  final _ancienMdp = TextEditingController();
  final _nouveauMdp = TextEditingController();
  bool _loading = true;
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    for (final c in [_nom, _prenom, _email, _tel, _adresse, _ancienMdp, _nouveauMdp]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final p = await Api.getProfile();
      _nom.text = p['nom'] ?? '';
      _prenom.text = p['prenom'] ?? '';
      _email.text = p['email'] ?? '';
      _tel.text = p['telephone'] ?? '';
      _adresse.text = p['adresse'] ?? '';
    } catch (e) {
      if (mounted) showSnack(context, errMsg(e));
    }
    if (mounted) setState(() => _loading = false);
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _saving = true);
    try {
      await Api.updateProfile({
        'nom': _nom.text.trim(),
        'prenom': _prenom.text.trim(),
        'email': _email.text.trim(),
        'telephone': _tel.text.trim(),
        'adresse': _adresse.text.trim(),
        'ancienMotDePasse': _ancienMdp.text,
        'nouveauMotDePasse': _nouveauMdp.text,
      });
      _ancienMdp.clear();
      _nouveauMdp.clear();
      if (mounted) showSnack(context, 'Profil mis Ã  jour');
    } catch (e) {
      if (mounted) showSnack(context, errMsg(e));
    }
    if (mounted) setState(() => _saving = false);
  }

  String? _required(String? v) => (v == null || v.trim().isEmpty) ? 'Champ obligatoire' : null;

  @override
  Widget build(BuildContext context) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    return Form(
      key: _formKey,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text('Mon profil', style: Theme.of(context).textTheme.headlineSmall),
          const SizedBox(height: 16),
          TextFormField(controller: _nom, validator: _required, decoration: const InputDecoration(labelText: 'Nom', border: OutlineInputBorder())),
          const SizedBox(height: 12),
          TextFormField(controller: _prenom, validator: _required, decoration: const InputDecoration(labelText: 'PrÃ©nom', border: OutlineInputBorder())),
          const SizedBox(height: 12),
          TextFormField(
            controller: _email,
            keyboardType: TextInputType.emailAddress,
            validator: (v) => (v == null || !v.contains('@')) ? 'Email invalide' : null,
            decoration: const InputDecoration(labelText: 'Email', border: OutlineInputBorder()),
          ),
          const SizedBox(height: 12),
          TextFormField(controller: _tel, keyboardType: TextInputType.phone, decoration: const InputDecoration(labelText: 'TÃ©lÃ©phone', border: OutlineInputBorder())),
          const SizedBox(height: 12),
          TextFormField(controller: _adresse, decoration: const InputDecoration(labelText: 'Adresse de livraison', border: OutlineInputBorder())),
          const SizedBox(height: 20),
          ExpansionTile(
            title: const Text('Changer le mot de passe'),
            children: [
              TextFormField(controller: _ancienMdp, obscureText: true, decoration: const InputDecoration(labelText: 'Ancien mot de passe', border: OutlineInputBorder())),
              const SizedBox(height: 12),
              TextFormField(controller: _nouveauMdp, obscureText: true, decoration: const InputDecoration(labelText: 'Nouveau mot de passe', border: OutlineInputBorder())),
              const SizedBox(height: 12),
            ],
          ),
          const SizedBox(height: 12),
          FilledButton(
            onPressed: _saving ? null : _save,
            child: _saving
                ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2))
                : const Text('Enregistrer'),
          ),
          const SizedBox(height: 12),
          OutlinedButton.icon(onPressed: widget.onLogout, icon: const Icon(Icons.logout), label: const Text('Se dÃ©connecter')),
        ],
      ),
    );
  }
}
