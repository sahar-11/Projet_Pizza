// ignore_for_file: deprecated_member_use
import 'package:flutter/material.dart';
import '../api.dart';
import 'ui_helpers.dart';
import 'reception_sheet.dart';
import 'order_detail_screen.dart';

/// US14 (liste des favoris) + US15 (recommander une commande favorite)
class FavoritesScreen extends StatefulWidget {
  const FavoritesScreen({super.key});
  @override
  State<FavoritesScreen> createState() => _FavoritesScreenState();
}

class _FavoritesScreenState extends State<FavoritesScreen> {
  late Future<List<dynamic>> _future = Api.favoris();

  void _reload() => setState(() => _future = Api.favoris());

  Future<void> _recommander(Map f) async {
    final r = await askReception(context,
        modeInitial: (f['commande']?['modeReception'] as String?) ?? 'LIVRAISON');
    if (r == null) return;
    try {
      final nouvelle = await Api.recommanderFavori(f['id'] as int, r['mode']!, r['adresse']);
      if (!mounted) return;
      showSnack(context, 'Nouvelle commande #${nouvelle['id']} crÃ©Ã©e');
      await Navigator.push(
          context, MaterialPageRoute(builder: (_) => OrderDetailScreen(commandeId: nouvelle['id'] as int)));
    } catch (e) {
      if (mounted) showSnack(context, errMsg(e));
    }
  }

  Future<void> _supprimer(Map f) async {
    try {
      await Api.supprimerFavori(f['id'] as int);
      if (mounted) showSnack(context, 'Favori supprimÃ©');
      _reload();
    } catch (e) {
      if (mounted) showSnack(context, errMsg(e));
    }
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<List<dynamic>>(
      future: _future,
      builder: (context, snap) {
        if (snap.connectionState != ConnectionState.done) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snap.hasError) return Center(child: Text(errMsg(snap.error!)));
        final favoris = snap.data!;
        if (favoris.isEmpty) return const Center(child: Text('Aucun favori pour le moment'));
        return ListView.separated(
          itemCount: favoris.length,
          separatorBuilder: (_, _) => const Divider(height: 1),
          itemBuilder: (_, i) {
            final f = favoris[i] as Map;
            final c = f['commande'] as Map;
            return ListTile(
              leading: const Icon(Icons.favorite, color: Colors.red),
              title: Text('${f['nom']}'),
              subtitle: Text('${commandeResume(c)}\n${money(c['total'])}'),
              isThreeLine: true,
              trailing: Row(mainAxisSize: MainAxisSize.min, children: [
                IconButton(
                  tooltip: 'Recommander',
                  icon: const Icon(Icons.replay),
                  onPressed: () => _recommander(f),
                ),
                IconButton(
                  tooltip: 'Retirer',
                  icon: const Icon(Icons.delete_outline),
                  onPressed: () => _supprimer(f),
                ),
              ]),
            );
          },
        );
      },
    );
  }
}
