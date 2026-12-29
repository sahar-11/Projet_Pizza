// ignore_for_file: deprecated_member_use
import 'package:flutter/material.dart';
import '../api.dart';
import 'ui_helpers.dart';
import 'order_detail_screen.dart';

/// US13 - Historique des commandes
class OrdersScreen extends StatefulWidget {
  const OrdersScreen({super.key});
  @override
  State<OrdersScreen> createState() => _OrdersScreenState();
}

class _OrdersScreenState extends State<OrdersScreen> {
  late Future<List<dynamic>> _future = _fetch();

  Future<List<dynamic>> _fetch() async {
    final list = List<dynamic>.from(await Api.commandes());
    list.sort((a, b) => '${b['dateCommande']}'.compareTo('${a['dateCommande']}'));
    return list;
  }

  void _reload() => setState(() => _future = _fetch());

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<List<dynamic>>(
      future: _future,
      builder: (context, snap) {
        if (snap.connectionState != ConnectionState.done) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snap.hasError) return Center(child: Text(errMsg(snap.error!)));
        final commandes = snap.data!;
        if (commandes.isEmpty) return const Center(child: Text('Aucune commande pour le moment'));
        return RefreshIndicator(
          onRefresh: () async => _reload(),
          child: ListView.separated(
            itemCount: commandes.length,
            separatorBuilder: (_, _) => const Divider(height: 1),
            itemBuilder: (_, i) {
              final c = commandes[i];
              return ListTile(
                title: Text('Commande #${c['id']} â€¢ ${money(c['total'])}'),
                subtitle: Text('${fmtDate(c['dateCommande'])}\n${commandeResume(c)}'),
                isThreeLine: true,
                trailing: Chip(label: Text(statutLabel('${c['statut']}', c['modeReception'] as String?))),
                onTap: () async {
                  await Navigator.push(
                      context, MaterialPageRoute(builder: (_) => OrderDetailScreen(commandeId: c['id'] as int)));
                  _reload();
                },
              );
            },
          ),
        );
      },
    );
  }
}
