// ignore_for_file: deprecated_member_use
import 'package:flutter/material.dart';

void showSnack(BuildContext c, String msg) {
  ScaffoldMessenger.of(c).showSnackBar(SnackBar(content: Text(msg)));
}

String errMsg(Object e) => e.toString().replaceFirst('Exception: ', '');

String money(dynamic v) => '${((v ?? 0) as num).toStringAsFixed(2)} DT';

String fmtDate(dynamic iso) {
  final s = '$iso';
  return s.length >= 16 ? s.substring(0, 16).replaceFirst('T', ' ') : s;
}

/// Statuts du backend : EN_ATTENTE, EN_PREPARATION, PRETE, LIVREE, ANNULEE
String statutLabel(String statut, String? mode) {
  switch (statut) {
    case 'EN_ATTENTE':
      return 'En attente';
    case 'EN_PREPARATION':
      return 'En prÃ©paration';
    case 'PRETE':
      return mode == 'LIVRAISON' ? 'PrÃªte (en route)' : 'PrÃªte Ã  retirer';
    case 'LIVREE':
      return mode == 'LIVRAISON' ? 'LivrÃ©e' : 'RÃ©cupÃ©rÃ©e';
    case 'ANNULEE':
      return 'AnnulÃ©e';
    default:
      return statut;
  }
}

String commandeResume(Map c) {
  final lignes = (c['lignes'] as List?) ?? [];
  return lignes.map((l) => '${l['quantite']}x ${l['produit']?['nom']} (${l['taille']?['nom']})').join(', ');
}
