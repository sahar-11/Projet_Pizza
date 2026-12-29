// ignore_for_file: deprecated_member_use
import 'package:flutter/material.dart';

/// US7 : choix livraison / retrait. Renvoie {'mode': ..., 'adresse': ...} ou null si annule.
Future<Map<String, String?>?> askReception(BuildContext context, {String modeInitial = 'LIVRAISON'}) {
  return showModalBottomSheet<Map<String, String?>>(
    context: context,
    isScrollControlled: true,
    builder: (_) => _ReceptionSheet(modeInitial: modeInitial),
  );
}

class _ReceptionSheet extends StatefulWidget {
  final String modeInitial;
  const _ReceptionSheet({required this.modeInitial});
  @override
  State<_ReceptionSheet> createState() => _ReceptionSheetState();
}

class _ReceptionSheetState extends State<_ReceptionSheet> {
  late String _mode = widget.modeInitial;
  final _adresse = TextEditingController();

  @override
  void dispose() {
    _adresse.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.fromLTRB(16, 16, 16, MediaQuery.of(context).viewInsets.bottom + 16),
      child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('Mode de rÃ©ception', style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: 12),
        SegmentedButton<String>(
          segments: const [
            ButtonSegment(value: 'LIVRAISON', label: Text('Livraison'), icon: Icon(Icons.delivery_dining)),
            ButtonSegment(value: 'RETRAIT', label: Text('Retrait'), icon: Icon(Icons.storefront)),
          ],
          selected: {_mode},
          onSelectionChanged: (s) => setState(() => _mode = s.first),
        ),
        if (_mode == 'LIVRAISON') ...[
          const SizedBox(height: 12),
          TextField(
            controller: _adresse,
            decoration: const InputDecoration(
              labelText: 'Adresse de livraison',
              helperText: 'Vide = adresse de votre profil',
              border: OutlineInputBorder(),
            ),
          ),
        ],
        const SizedBox(height: 16),
        SizedBox(
          width: double.infinity,
          child: FilledButton(
            onPressed: () => Navigator.pop(context, {
              'mode': _mode,
              'adresse': _mode == 'LIVRAISON' ? _adresse.text.trim() : null,
            }),
            child: const Text('Confirmer'),
          ),
        ),
      ]),
    );
  }
}
