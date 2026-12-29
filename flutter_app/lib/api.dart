// ignore_for_file: deprecated_member_use
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

/// Mettre ici l'IP du PC (commande ipconfig) quand on teste sur un telephone / iPhone.
/// Emulateur Android : http://10.0.2.2:8080/api
const String baseUrl = 'http://192.168.1.16:8080/api';   

/// Utilisateur connecte (memorise sur le telephone).
class Session {
  static int? userId;

  static Future<void> load() async {
    final p = await SharedPreferences.getInstance();
    userId = p.getInt('userId');
  }

  static Future<void> save(int id) async {
    userId = id;
    final p = await SharedPreferences.getInstance();
    await p.setInt('userId', id);
  }

  static Future<void> clear() async {
    userId = null;
    final p = await SharedPreferences.getInstance();
    await p.remove('userId');
  }
}

class Api {
  static const _headers = {'Content-Type': 'application/json'};

  static int get uid => Session.userId!;

  static dynamic _decode(http.Response r) {
    dynamic body;
    if (r.bodyBytes.isNotEmpty) {
      try {
        body = jsonDecode(utf8.decode(r.bodyBytes));
      } catch (_) {
        body = null;
      }
    }
    if (r.statusCode >= 400) {
      String? msg;
      if (body is Map && body['message'] is String && (body['message'] as String).isNotEmpty) {
        msg = body['message'] as String;
      }
      msg ??= switch (r.statusCode) {
        401 => 'Email ou mot de passe incorrect',
        404 => 'Introuvable',
        409 => 'Existe dÃ©jÃ ',
        _ => 'Erreur ${r.statusCode}',
      };
      throw Exception(msg);
    }
    return body;
  }

  static Uri _u(String p) => Uri.parse('$baseUrl$p');

  static Future<dynamic> _get(String p) async {
    try {
      return _decode(await http.get(_u(p)));
    } on http.ClientException {
      throw Exception('Impossible de joindre le serveur');
    }
  }

  static Future<dynamic> _send(String method, String p, [Object? body]) async {
    final req = http.Request(method, _u(p));
    req.headers.addAll(_headers);
    if (body != null) req.body = jsonEncode(body);
    try {
      final res = await http.Response.fromStream(await req.send());
      return _decode(res);
    } on http.ClientException {
      throw Exception('Impossible de joindre le serveur');
    }
  }

  // ---------- Authentification (Sprint 1)
  static Future<Map<String, dynamic>> login(String email, String password) async =>
      Map<String, dynamic>.from(await _send('POST', '/auth/login', {'email': email, 'password': password}));

  static Future<Map<String, dynamic>> register(
          String nom, String prenom, String email, String password) async =>
      Map<String, dynamic>.from(await _send('POST', '/utilisateurs',
          {'nom': nom, 'prenom': prenom, 'email': email, 'motDePass': password}));

  // ---------- US3 Profil
  static Future<Map<String, dynamic>> getProfile() async =>
      Map<String, dynamic>.from(await _get('/utilisateurs/$uid'));

  static Future<void> updateProfile(Map<String, dynamic> data) => _send('PUT', '/utilisateurs/$uid/profil', data);

  // ---------- Menu
  static Future<List<dynamic>> produits() async => await _get('/produits/disponibles');
  static Future<List<dynamic>> tailles() async => await _get('/tailles');
  static Future<List<dynamic>> garnitures() async => await _get('/garnitures');

  // ---------- US9 Panier
  static Future<Map<String, dynamic>> panier() async =>
      Map<String, dynamic>.from(await _get('/paniers/utilisateur/$uid'));

  static Future<void> ajouterLigne(int panierId, int produitId, int tailleId, int quantite, List<int> garnitureIds) =>
      _send('POST', '/paniers/$panierId/lignes', {
        'produitId': produitId,
        'tailleId': tailleId,
        'quantite': quantite,
        'garnitureIds': garnitureIds,
      });

  static Future<void> modifierQuantite(int panierId, int ligneId, int quantite) =>
      _send('PUT', '/paniers/$panierId/lignes/$ligneId?quantite=$quantite');

  static Future<void> supprimerLigne(int panierId, int ligneId) =>
      _send('DELETE', '/paniers/$panierId/lignes/$ligneId');

  // ---------- US7 Validation avec livraison / retrait
  static Future<Map<String, dynamic>> valider(int panierId, String mode, String? adresse) async =>
      Map<String, dynamic>.from(await _send(
          'POST', '/paniers/$panierId/valider', {'modeReception': mode, 'adresseLivraison': adresse}));

  // ---------- US13 Historique / US12 Suivi
  static Future<List<dynamic>> commandes() async => await _get('/commandes/utilisateur/$uid');

  static Future<Map<String, dynamic>> commande(int id) async =>
      Map<String, dynamic>.from(await _get('/commandes/$id'));

  // ---------- US14 Favoris
  static Future<List<dynamic>> favoris() async => await _get('/favoris/utilisateur/$uid');

  static Future<void> ajouterFavori(int commandeId, [String? nom]) =>
      _send('POST', '/favoris', {'utilisateurId': uid, 'commandeId': commandeId, 'nom': nom});

  static Future<void> supprimerFavori(int id) => _send('DELETE', '/favoris/$id');

  // ---------- US15 Recommander (cree une nouvelle commande identique)
  static Future<Map<String, dynamic>> recommanderCommande(int commandeId, String mode, String? adresse) async =>
      Map<String, dynamic>.from(await _send('POST', '/commandes/$commandeId/recommander',
          {'modeReception': mode, 'adresseLivraison': adresse}));

  static Future<Map<String, dynamic>> recommanderFavori(int favoriId, String mode, String? adresse) async =>
      Map<String, dynamic>.from(await _send('POST', '/favoris/$favoriId/recommander',
          {'modeReception': mode, 'adresseLivraison': adresse}));
}
