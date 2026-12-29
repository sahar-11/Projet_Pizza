// ignore_for_file: deprecated_member_use
import 'package:flutter/material.dart';
import '../api.dart';
import 'ui_helpers.dart';

class MenuScreen extends StatefulWidget {
  const MenuScreen({super.key});
  @override
  State<MenuScreen> createState() => _MenuScreenState();
}

class _MenuScreenState extends State<MenuScreen> {
  late Future<List<dynamic>> _future = Api.produits();

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<List<dynamic>>(
      future: _future,
      builder: (context, snap) {
        if (snap.connectionState != ConnectionState.done) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snap.hasError) {
          return Center(
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              Text(errMsg(snap.error!)),
              TextButton(onPressed: () => setState(() => _future = Api.produits()), child: const Text('RÃ©essayer')),
            ]),
          );
        }
        // On cache le produit technique "Pizza personnalisÃ©e" (prix 0, utilisÃ© par le Composer du site)
        final produits = snap.data!
            .where((p) => !'${p['nom']}'.toLowerCase().contains('personnalis'))
            .toList();
        if (produits.isEmpty) return const Center(child: Text('Aucun produit disponible'));
        return ListView.separated(
          padding: const EdgeInsets.all(12),
          itemCount: produits.length,
          separatorBuilder: (_, _) => const Divider(),
          itemBuilder: (_, i) {
            final p = produits[i];
            return ListTile(
              leading: const Icon(Icons.local_pizza, color: Colors.deepOrange),
              title: Text('${p['nom']}'),
              subtitle: Text('${p['description'] ?? ''}\nÃ  partir de ${money(p['prix'])}'),
              isThreeLine: true,
              trailing: const Icon(Icons.add_shopping_cart),
              onTap: () async {
                final ok = await showModalBottomSheet<bool>(
                  context: context,
                  isScrollControlled: true,
                  builder: (_) => _AddSheet(produit: Map<String, dynamic>.from(p)),
                );
                if (ok == true && context.mounted) showSnack(context, '${p['nom']} ajoutÃ©e au panier');
              },
            );
          },
        );
      },
    );
  }
}

class _AddSheet extends StatefulWidget {
  final Map<String, dynamic> produit;
  const _AddSheet({required this.produit});
  @override
  State<_AddSheet> createState() => _AddSheetState();
}

class _AddSheetState extends State<_AddSheet> {
  List<dynamic> _tailles = [];
  List<dynamic> _garnitures = [];
  int? _tailleId;
  final Set<int> _garnitureIds = {};
  int _quantite = 1;
  bool _loading = true;
  bool _busy = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final r = await Future.wait([Api.tailles(), Api.garnitures()]);
      _tailles = r[0];
      _garnitures = r[1];
      if (_tailles.isNotEmpty) _tailleId = _tailles.first['id'] as int;
    } catch (e) {
      if (mounted) showSnack(context, errMsg(e));
    }
    if (mounted) setState(() => _loading = false);
  }

  double get _prixUnitaire {
    double p = (widget.produit['prix'] as num).toDouble();
    for (final t in _tailles) {
      if (t['id'] == _tailleId) p += ((t['supplement'] ?? 0) as num).toDouble();
    }
    for (final g in _garnitures) {
      if (_garnitureIds.contains(g['id'])) p += ((g['prixSupplement'] ?? 0) as num).toDouble();
    }
    return p;
  }

  Future<void> _add() async {
    if (_tailleId == null) return;
    setState(() => _busy = true);
    try {
      final panier = await Api.panier();
      await Api.ajouterLigne(
          panier['id'] as int, widget.produit['id'] as int, _tailleId!, _quantite, _garnitureIds.toList());
      if (mounted) Navigator.pop(context, true);
    } catch (e) {
      if (mounted) {
        showSnack(context, errMsg(e));
        setState(() => _busy = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const SizedBox(height: 200, child: Center(child: CircularProgressIndicator()));
    }
    return SingleChildScrollView(
      padding: EdgeInsets.fromLTRB(16, 16, 16, MediaQuery.of(context).viewInsets.bottom + 16),
      child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('${widget.produit['nom']}', style: Theme.of(context).textTheme.titleLarge),
        const SizedBox(height: 12),
        const Text('Taille'),
        Wrap(spacing: 8, children: [
          for (final t in _tailles)
            ChoiceChip(
              label: Text('${t['nom']}'),
              selected: _tailleId == t['id'],
              onSelected: (_) => setState(() => _tailleId = t['id'] as int),
            ),
        ]),
        const SizedBox(height: 12),
        const Text('Garnitures'),
        Wrap(spacing: 8, children: [
          for (final g in _garnitures)
            FilterChip(
              label: Text('${g['nom']} (+${money(g['prixSupplement'])})'),
              selected: _garnitureIds.contains(g['id']),
              onSelected: (v) => setState(() {
                final id = g['id'] as int;
                v ? _garnitureIds.add(id) : _garnitureIds.remove(id);
              }),
            ),
        ]),
        const SizedBox(height: 12),
        Row(children: [
          IconButton(
              onPressed: _quantite > 1 ? () => setState(() => _quantite--) : null,
              icon: const Icon(Icons.remove_circle_outline)),
          Text('$_quantite', style: const TextStyle(fontSize: 18)),
          IconButton(onPressed: () => setState(() => _quantite++), icon: const Icon(Icons.add_circle_outline)),
          const Spacer(),
          Text(money(_prixUnitaire * _quantite), style: Theme.of(context).textTheme.titleMedium),
        ]),
        const SizedBox(height: 8),
        SizedBox(
          width: double.infinity,
          child: FilledButton(
            onPressed: _busy ? null : _add,
            child: const Text('Ajouter au panier'),
          ),
        ),
      ]),
    );
  }
}
