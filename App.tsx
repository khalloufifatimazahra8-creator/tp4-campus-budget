
import { useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

type Filtre = 'Toutes' | 'En attente';

const BUDGET = 200;

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>([
    { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
    { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
    { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
    { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
  ]);

  const nextId = useRef(5);

  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [message, setMessage] = useState('');
  const [editionId, setEditionId] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<Filtre>('Toutes');

  const total = depenses.reduce((s, d) => s + d.montant, 0);
  const totalValide = depenses
    .filter((d) => d.validee)
    .reduce((s, d) => s + d.montant, 0);

  const totalAttente = total - totalValide;
  const reste = BUDGET - total;

  const depensesVisibles =
    filtre === 'Toutes'
      ? depenses
      : depenses.filter((d) => !d.validee);

  function reinitialiser() {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setEditionId(null);
  }

  function enregistrer() {
    const nom = libelle.trim();
    const valeurTexte = montant.trim().replace(',', '.');

    if (nom.length === 0) {
      setMessage('Erreur : le libellé est obligatoire.');
      return;
    }

    if (
      valeurTexte.length === 0 ||
      !/^\d+(\.\d{1,2})?$/.test(valeurTexte)
    ) {
      setMessage('Erreur : montant invalide (maximum 2 décimales).');
      return;
    }

    const valeur = Number(valeurTexte);

    if (!Number.isFinite(valeur) || valeur <= 0) {
      setMessage('Erreur : le montant doit être supérieur à zéro.');
      return;
    }

    if (editionId !== null) {
      setDepenses((avant) =>
        avant.map((d) =>
          d.id === editionId
            ? { ...d, libelle: nom, montant: valeur, categorie }
            : d
        )
      );
      setMessage('Dépense modifiée avec succès.');
    } else {
      const nouvelle: Depense = {
        id: nextId.current++,
        libelle: nom,
        montant: valeur,
        categorie,
        validee: false,
      };

      setDepenses((avant) => [...avant, nouvelle]);
      setMessage('Dépense ajoutée avec succès.');
    }

    reinitialiser();
  }

  function modifier(d: Depense) {
    setLibelle(d.libelle);
    setMontant(String(d.montant));
    setCategorie(d.categorie);
    setEditionId(d.id);
    setMessage('Mode modification activé.');
  }

  function annuler() {
    reinitialiser();
    setMessage('Modification annulée.');
  }

  function changerStatut(id: number) {
    setDepenses((avant) =>
      avant.map((d) =>
        d.id === id ? { ...d, validee: !d.validee } : d
      )
    );
    setMessage('Statut mis à jour.');
  }

  function supprimer(id: number) {
    setDepenses((avant) => avant.filter((d) => d.id !== id));

    if (editionId === id) {
      reinitialiser();
    }

    setMessage('Dépense supprimée.');
  }

  function Carte({ item }: { item: Depense }) {
    return (
      <View style={styles.carte}>
        <View style={styles.ligne}>
          <Text style={styles.nom}>{item.libelle}</Text>
          <Text style={styles.prix}>
            {item.montant.toFixed(2)} MAD
          </Text>
        </View>

        <Text style={styles.info}>
          {item.categorie} | {item.validee ? 'Validée' : 'En attente'}
        </Text>

        <View style={styles.actions}>
          <Pressable
            style={styles.boutonClair}
            onPress={() => changerStatut(item.id)}
          >
            <Text style={styles.texteClair}>
              {item.validee ? 'En attente' : 'Valider'}
            </Text>
          </Pressable>

          <Pressable
            style={styles.boutonClair}
            onPress={() => modifier(item)}
          >
            <Text style={styles.texteClair}>Modifier</Text>
          </Pressable>

          <Pressable
            style={styles.boutonSupprimer}
            onPress={() => supprimer(item.id)}
          >
            <Text style={styles.texteSupprimer}>Supprimer</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <FlatList
        data={depensesVisibles}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <Carte item={item} />}
        ListHeaderComponent={
          <View>
            <Text style={styles.titre}>CampusBudget</Text>
            <Text style={styles.sousTitre}>
              Mes dépenses étudiantes
            </Text>

            <View style={styles.stats}>
              <Text style={styles.statTexte}>
                Nombre de dépenses : {depenses.length}
              </Text>
              <Text style={styles.statTexte}>
                Total : {total.toFixed(2)} MAD
              </Text>
              <Text style={styles.statTexte}>
                Validé : {totalValide.toFixed(2)} MAD
              </Text>
              <Text style={styles.statTexte}>
                En attente : {totalAttente.toFixed(2)} MAD
              </Text>
              <Text style={styles.statTexte}>
                {reste >= 0
                  ? `Budget restant : ${reste.toFixed(2)} MAD`
                  : `Budget dépassé de ${Math.abs(reste).toFixed(2)} MAD`}
              </Text>
            </View>

            <Text style={styles.section}>
              {editionId === null ? 'Nouvelle dépense' : 'Modifier la dépense'}
            </Text>

            <TextInput
              style={styles.champ}
              placeholder="Libellé"
              value={libelle}
              onChangeText={setLibelle}
            />

            <TextInput
              style={styles.champ}
              placeholder="Montant en MAD"
              value={montant}
              onChangeText={setMontant}
              keyboardType="decimal-pad"
            />

            <Text style={styles.label}>Catégorie :</Text>

            <View style={styles.actions}>
              {(['Cours', 'Transport', 'Vie'] as Categorie[]).map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setCategorie(c)}
                  style={[
                    styles.choix,
                    categorie === c && styles.choixActif,
                  ]}
                >
                  <Text
                    style={[
                      styles.texteChoix,
                      categorie === c && styles.texteActif,
                    ]}
                  >
                    {c}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable style={styles.bouton} onPress={enregistrer}>
              <Text style={styles.texteBouton}>
                {editionId === null ? 'Ajouter' : 'Enregistrer'}
              </Text>
            </Pressable>

            {editionId !== null && (
              <Pressable style={styles.annuler} onPress={annuler}>
                <Text style={styles.texteClair}>Annuler</Text>
              </Pressable>
            )}

            {message !== '' && (
              <Text style={styles.message}>{message}</Text>
            )}

            <Text style={styles.section}>Filtrer les dépenses</Text>

            <View style={styles.actions}>
              {(['Toutes', 'En attente'] as Filtre[]).map((f) => (
                <Pressable
                  key={f}
                  onPress={() => setFiltre(f)}
                  style={[
                    styles.choix,
                    filtre === f && styles.choixActif,
                  ]}
                >
                  <Text
                    style={[
                      styles.texteChoix,
                      filtre === f && styles.texteActif,
                    ]}
                  >
                    {f}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.section}>Liste des dépenses</Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.vide}>
            Aucune dépense à afficher.
          </Text>
        }
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#F2F7FD',
    paddingTop: 45,
  },
  contenu: {
    paddingHorizontal: 18,
    paddingBottom: 35,
  },
  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00235C',
  },
  sousTitre: {
    fontSize: 15,
    color: '#566278',
    marginBottom: 15,
  },
  stats: {
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 10,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#DAE6F5',
  },
  statTexte: {
    fontSize: 15,
    fontWeight: '600',
    color: '#003796',
    marginVertical: 4,
  },
  section: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00235C',
    marginBottom: 10,
    marginTop: 10,
  },
  champ: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#B8CEE8',
    borderRadius: 9,
    padding: 12,
    fontSize: 16,
    marginBottom: 10,
  },
  label: {
    color: '#00235C',
    fontWeight: '600',
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
    gap: 7,
  },
  choix: {
    padding: 10,
    backgroundColor: '#E7F0FF',
    borderRadius: 8,
  },
  choixActif: {
    backgroundColor: '#003796',
  },
  texteChoix: {
    color: '#003796',
    fontWeight: '600',
  },
  texteActif: {
    color: 'white',
  },
  bouton: {
    backgroundColor: '#003796',
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 5,
  },
  texteBouton: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  annuler: {
    backgroundColor: '#E7F0FF',
    padding: 11,
    alignItems: 'center',
    borderRadius: 8,
    marginTop: 8,
  },
  message: {
    color: '#8C4D00',
    marginTop: 10,
    fontSize: 14,
  },
  carte: {
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#DAE6F5',
  },
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  nom: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#00235C',
  },
  prix: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#003796',
  },
  info: {
    color: '#566278',
    marginVertical: 8,
  },
  boutonClair: {
    backgroundColor: '#E7F0FF',
    padding: 9,
    borderRadius: 7,
  },
  texteClair: {
    color: '#003796',
    fontWeight: '600',
  },
  boutonSupprimer: {
    backgroundColor: '#FCE8E8',
    padding: 9,
    borderRadius: 7,
  },
  texteSupprimer: {
    color: '#B42318',
    fontWeight: '600',
  },
  vide: {
    textAlign: 'center',
    color: '#566278',
    marginTop: 20,
  },
});
