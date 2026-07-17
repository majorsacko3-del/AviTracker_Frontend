import { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { formatFCFA, formatDateRelative } from "../utils/helpers";
import {
  asArray,
  belongsToLots,
  buildLotMap,
  getLotIds,
  getLotMapValue,
  getPerteQuantity,
  getUserLots,
  getVenteTotal,
} from "../utils/data";

export default function HistoriqueScreen({ navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();

  const [historique, setHistorique] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const chargerHistorique = async () => {
    try {
      setLoading(true);
      setError(null);

      // ------------------------------------------------------------
      // Comme sur le dashboard : le back ne filtre pas encore par
      // utilisateur, donc on récupère les lots de l'utilisateur pour
      // connaître leurs IDs, puis on filtre dépenses/ventes/pertes.
      // ------------------------------------------------------------
      const [lotsRes, depensesRes, ventesRes, pertesRes] = await Promise.all([
        API.get("/lots"),
        API.get("/depenses"),
        API.get("/ventes"),
        API.get("/pertes"),
      ]);

      const lotsUtilisateur = getUserLots(lotsRes.data, user);
      const lotIds = getLotIds(lotsUtilisateur);
      const lotsMap = buildLotMap(lotsUtilisateur);

      const depenses = asArray(depensesRes.data).filter((d) => belongsToLots(d, lotIds));
      const ventes = asArray(ventesRes.data).filter((v) => belongsToLots(v, lotIds));
      const pertes = asArray(pertesRes.data).filter((p) => belongsToLots(p, lotIds));

      // Fusion de toutes les opérations en un format d'affichage commun
      const evenements = [
        ...depenses.map((d) => ({
          id: `depense-${d.id}`,
          titre: d.type_depense,
          montant: `-${formatFCFA(d.montant)}`,
          couleur: colors.warning,
          date: d.date_depense,
        })),
        ...ventes.map((v) => ({
          id: `vente-${v.id}`,
          titre: `Vente ${getLotMapValue(lotsMap, v.lot_id, "")}`.trim(),
          montant: `+${formatFCFA(getVenteTotal(v))}`,
          couleur: colors.success,
          date: v.date_vente,
        })),
        ...pertes.map((p) => ({
          id: `perte-${p.id}`,
          titre: `Perte ${getLotMapValue(lotsMap, p.lot_id, "")}`.trim(),
          montant: `-${getPerteQuantity(p)} volailles`,
          couleur: colors.danger,
          date: p.date_perte,
        })),
      ]
        .filter((e) => e.date)
        .sort((a, b) => new Date(b.date) - new Date(a.date));

      setHistorique(evenements);
    } catch (err) {
      console.error("Erreur chargement historique :", err);
      setError("Impossible de charger l'historique.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      chargerHistorique();
    }, [user])
  );

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
    >
      {/* Bouton retour fixe */}
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{
          position: "absolute",

          top: 70,
          left: 20,

          width: 50,
          height: 50,

          borderRadius: 25,

          backgroundColor: colors.card,

          justifyContent: "center",
          alignItems: "center",

          zIndex: 100,

          shadowColor: "#000",

          shadowOffset: {
            width: 0,
            height: 3,
          },

          shadowOpacity: 0.08,

          shadowRadius: 8,

          elevation: 6,
        }}
      >
        <Ionicons
          name="arrow-back"
          size={24}
          color={colors.text}
        />
      </TouchableOpacity>

      <ScrollView
        style={{
          flex: 1,
        }}
        contentContainerStyle={{
          padding: 20,
          paddingTop: 140,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text
          style={{
            color: colors.text,
            fontSize: 34,
            fontWeight: "bold",
          }}
        >
          Historique
        </Text>

        <Text
          style={{
            color: colors.muted,
            marginTop: 5,
            marginBottom: 25,
          }}
        >
          Toutes les opérations
        </Text>

        {/* État chargement */}
        {loading && (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginTop: 30 }}
          />
        )}

        {/* État erreur */}
        {!loading && error && (
          <Text
            style={{
              color: colors.danger,
              textAlign: "center",
              marginTop: 20,
            }}
          >
            {error}
          </Text>
        )}

        {/* État vide */}
        {!loading && !error && historique.length === 0 && (
          <Text
            style={{
              color: colors.muted,
              textAlign: "center",
              marginTop: 20,
            }}
          >
            Aucune opération enregistrée pour le moment.
          </Text>
        )}

        {/* Historique (données réelles) */}
        {!loading &&
          !error &&
          historique.map((item) => (
            <View
              key={item.id}
              style={{
                backgroundColor: colors.card,

                borderRadius: 20,

                padding: 20,

                marginBottom: 15,

                shadowColor: "#000",

                shadowOffset: {
                  width: 0,
                  height: 3,
                },

                shadowOpacity: 0.05,

                shadowRadius: 8,

                elevation: 2,
              }}
            >
              <Text
                style={{
                  color: colors.text,
                  fontSize: 18,
                  fontWeight: "bold",
                }}
              >
                {item.titre}
              </Text>

              <Text
                style={{
                  color: item.couleur,
                  fontSize: 22,
                  fontWeight: "bold",
                  marginTop: 8,
                }}
              >
                {item.montant}
              </Text>

              <Text
                style={{
                  color: colors.muted,
                  marginTop: 10,
                }}
              >
                {formatDateRelative(item.date)}
              </Text>
            </View>
          ))}
      </ScrollView>
    </View>
  );
}
