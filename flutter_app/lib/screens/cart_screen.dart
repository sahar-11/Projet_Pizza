// ignore_for_file: deprecated_member_use
import 'package:flutter/material.dart';
import '../api.dart';
import 'ui_helpers.dart';
import 'reception_sheet.dart';
import 'order_detail_screen.dart';

/// US9 (modifier / supprimer) + US7 (livraison ou retrait)
class CartScreen extends StatefulWidget {
  const CartScreen({super.key});
  @override
  State<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends State<CartScreen> {
  Map<String, dynamic>? _panier;
  bool _loading = true;

  List<dynamic> get _lignes => (_panier?['lignes'] as List?) ?? [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final p = await Api.panier();
      if (mounted) setState(() { _panier = p; _loading = false; });
    } catch (e) {
      if (mounted) { setState(() => _loading = false); showSnack(context, errMsg(e)); }
    }
  }

  double get _total =>
      _lignes.fold(0.0, (s, l) => s + (l['prixUnitaire'] as num) * (l['quantite'] as int));

  Future<void> _run(Future<void> Function() action) async {
    try {
      await action();
      await _load();
    } catch (e) {
      if (mounted) showSnack(context, errMsg(e));
    }
  }

  Future<void> _commander() async {
    final r = await askReception(context);
    if (r == null) return;
    try {
      final commande = await Api.valider(_panier!['id'] as int, r['mode']!, r['adresse']);
      if (!mounted) return;
      await Navigator.push(
          context, MaterialPageRoute(builder: (_) => OrderDetailScreen(commandeId: commande['id'] as int)));
      _load();
    } catch (e) {
      if (mounted) showSnack(context, errMsg(e));
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_panier == null) return Center(child: TextButton(onPressed: _load, child: const Text('RÃ©essayer')));
    if (_lignes.isEmpty) return const Center(child: Text('Votre panier est vide'));
    final panierId = _panier!['id'] as int;
    return Column(
      children: [
        Expanded(
          child: ListView.separated(
            itemCount: _lignes.length,
            separatorBuilder: (_, _) => const Divider(height: 1),
            itemBuilder: (_, i) {
              final l = _lignes[i];
              final q = l['quantite'] as int;
              final garnitures = ((l['garnitures'] as List?) ?? []).map((g) => g['nom']).join(', ');
              return ListTile(
                title: Text('${l['produit']['nom']} (${l['taille']['nom']})'),
                subtitle: Text('${garnitures.isEmpty ? 'Sans garniture' : garnitures}\n${money(l['prixUnitaire'])}'),
                isThreeLine: true,
                trailing: Row(mainAxisSize: MainAxisSize.min, children: [
                  IconButton(
                    icon: const Icon(Icons.remove_circle_outline),
                    onPressed: q > 1 ? () => _run(() => Api.modifierQuantite(panierId, l['id'] as int, q - 1)) : null,
                  ),
                  Text('$q', style: const TextStyle(fontSize: 16)),
                  IconButton(
                    icon: const Icon(Icons.add_circle_outline),
                    onPressed: () => _run(() => Api.modifierQuantite(panierId, l['id'] as int, q + 1)),
                  ),
                  IconButton(
                    icon: const Icon(Icons.delete_outline, color: Colors.red),
                    onPressed: () => _run(() => Api.supprimerLigne(panierId, l['id'] as int)),
                  ),
                ]),
              );
            },
          ),
        ),
        Padding(
          padding: const EdgeInsets.all(16),
          child: Row(children: [
            Expanded(child: Text('Total : ${money(_total)}', style: Theme.of(context).textTheme.titleLarge)),
            FilledButton(onPressed: _commander, child: const Text('Commander')),
          ]),
        ),
      ],
    );
  }
}
