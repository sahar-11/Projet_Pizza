// ignore_for_file: deprecated_member_use
import 'dart:async';
import 'package:flutter/material.dart';
import '../api.dart';
import 'ui_helpers.dart';
import 'reception_sheet.dart';

/// US12 - Suivi du statut (rafraichi toutes les 10 s)
/// + US14 (ajouter aux favoris) + US15 (recommander)
class OrderDetailScreen extends StatefulWidget {
  final int commandeId;
  const OrderDetailScreen({super.key, required this.commandeId});
  @override
  State<OrderDetailScreen> createState() => _OrderDetailScreenState();
}

class _OrderDetailScreenState extends State<OrderDetailScreen> {
  Map<String, dynamic>? _c;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _load();
    _timer = Timer.periodic(const Duration(seconds: 10), (_) => _load());
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final c = await Api.commande(widget.commandeId);
      if (mounted) setState(() => _c = c);
    } catch (e) {
      if (mounted) showSnack(context, errMsg(e));
    }
  }

  Future<void> _favori() async {
    try {
      await Api.ajouterFavori(widget.commandeId);
      if (mounted) showSnack(context, 'AjoutÃ©e aux favoris');
    } catch (e) {
      if (mounted) showSnack(context, errMsg(e));
    }
  }

  Future<void> _recommander() async {
    final r = await askReception(context, modeInitial: (_c?['modeReception'] as String?) ?? 'LIVRAISON');
    if (r == null) return;
    try {
      final nouvelle = await Api.recommanderCommande(widget.commandeId, r['mode']!, r['adresse']);
      if (!mounted) return;
      showSnack(context, 'Nouvelle commande #${nouvelle['id']} crÃ©Ã©e');
      Navigator.pushReplacement(
          context, MaterialPageRoute(builder: (_) => OrderDetailScreen(commandeId: nouvelle['id'] as int)));
    } catch (e) {
      if (mounted) showSnack(context, errMsg(e));
    }
  }

  @override
  Widget build(BuildContext context) {
    final c = _c;
    return Scaffold(
      appBar: AppBar(title: Text('Commande #${widget.commandeId}')),
      body: c == null
          ? const Center(child: CircularProgressIndicator())
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Text(c['modeReception'] == 'LIVRAISON'
                    ? 'Livraison : ${c['adresseLivraison'] ?? ''}'
                    : 'Retrait en restaurant'),
                const SizedBox(height: 4),
                Text(fmtDate(c['dateCommande'])),
                const SizedBox(height: 16),
                _tracker(c),
                const Divider(height: 32),
                for (final l in (c['lignes'] as List))
                  ListTile(
                    dense: true,
                    title: Text('${l['quantite']}x ${l['produit']['nom']} (${l['taille']['nom']})'),
                    subtitle: (l['details'] == null || '${l['details']}'.isEmpty) ? null : Text('${l['details']}'),
                    trailing: Text(money((l['prixUnitaire'] as num) * (l['quantite'] as int))),
                  ),
                ListTile(
                  title: const Text('Total', style: TextStyle(fontWeight: FontWeight.bold)),
                  trailing: Text(money(c['total']), style: const TextStyle(fontWeight: FontWeight.bold)),
                ),
                const SizedBox(height: 8),
                Row(children: [
                  Expanded(
                    child: OutlinedButton.icon(
                        onPressed: _favori, icon: const Icon(Icons.favorite_border), label: const Text('Favori')),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: FilledButton.icon(
                        onPressed: _recommander, icon: const Icon(Icons.replay), label: const Text('Recommander')),
                  ),
                ]),
              ],
            ),
    );
  }

  Widget _tracker(Map<String, dynamic> c) {
    final statut = '${c['statut']}';
    final mode = c['modeReception'] as String?;
    if (statut == 'ANNULEE') {
      return const ListTile(leading: Icon(Icons.cancel, color: Colors.red), title: Text('Commande annulÃ©e'));
    }
    const steps = ['EN_ATTENTE', 'EN_PREPARATION', 'PRETE', 'LIVREE'];
    final current = steps.indexOf(statut);
    return Column(
      children: [
        for (int i = 0; i < steps.length; i++)
          ListTile(
            dense: true,
            leading: Icon(
              i <= current ? Icons.check_circle : Icons.radio_button_unchecked,
              color: i <= current ? Colors.green : Colors.grey,
            ),
            title: Text(
              statutLabel(steps[i], mode),
              style: TextStyle(fontWeight: i == current ? FontWeight.bold : FontWeight.normal),
            ),
          ),
      ],
    );
  }
}
