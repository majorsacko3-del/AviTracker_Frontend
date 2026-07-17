import { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { formatFCFA, formatCompactFCFA } from "../utils/helpers";
import {
  asArray,
  belongsToLots,
  buildLotMap,
  getLotIds,
  getLotInitialQuantity,
  getPerteAmount,
  getPerteQuantity,
  getUserLots,
  getVenteTotal,
} from "../utils/data";

const estMemeMois = (dateStr, mois, annee) => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  return d.getMonth() === mois && d.getFullYear() === annee;
};

export default function DashboardScreen({ navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();

  const nomAffiche = user?.username || user?.prenom || "Utilisateur";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [stats, setStats] = useState({
    lotsActifs: 0,
    totalPertesQuantite: 0,
    totalDepenses: 0,
    totalVentes: 0,
    benefice: 0,
    variationPct: null,
    totalEspeces: 0,
    totalSujets: 0,
  });

  const [activites, setActivites] = useState([]);

  const chargerDashboard = async () => {
    try {
      setLoading(true);
      setError(null);

      // ------------------------------------------------------------
      // Le back ne filtre pas encore par utilisateur, donc on récupère
      // tout et on filtre côté app selon les lots de l'utilisateur connecté.
      // ------------------------------------------------------------
      const [lotsRes, depensesRes, ventesRes, pertesRes] = await Promise.all([
        API.get("/lots"),
        API.get("/depenses"),
        API.get("/ventes"),
        API.get("/pertes"),
      ]);

      const especesRes = await API.get("/especes").catch((err) => {
        console.log(
          "Impossible de charger les espèces :",
          err.response?.data || err
        );
        return { data: [] };
      });

      const lotsUtilisateur = getUserLots(lotsRes.data, user);
      const lotIds = getLotIds(lotsUtilisateur);
      const lotsMap = buildLotMap(lotsUtilisateur);

      const depenses = asArray(depensesRes.data).filter((d) => belongsToLots(d, lotIds));
      const ventes = asArray(ventesRes.data).filter((v) => belongsToLots(v, lotIds));
      const pertes = asArray(pertesRes.data).filter((p) => belongsToLots(p, lotIds));

      const totalDepenses = depenses.reduce(
        (sum, d) => sum + Number(d.montant || 0),
        0
      );
      const totalVentes = ventes.reduce(
        (sum, v) => sum + getVenteTotal(v),
        0
      );
      const totalPertesMontant = pertes.reduce(
        (sum, p) => sum + getPerteAmount(p),
        0
      );
      const totalPertesQuantite = pertes.reduce(
        (sum, p) => sum + getPerteQuantity(p),
        0
      );

      const benefice = totalVentes - totalDepenses - totalPertesMontant;

      const totalSujetsInitial = lotsUtilisateur.reduce(
        (sum, lot) => sum + getLotInitialQuantity(lot),
        0
      );
      const totalSujets = Math.max(0, totalSujetsInitial - totalPertesQuantite);
      // Variation des revenus vs le mois précédent (basé sur les ventes)
      const now = new Date();
      const moisActuel = now.getMonth();
      const anneeActuelle = now.getFullYear();

      let moisPrecedent = moisActuel - 1;
      let anneePrecedente = anneeActuelle;
      if (moisPrecedent < 0) {
        moisPrecedent = 11;
        anneePrecedente -= 1;
      }

      const revenusMoisActuel = ventes
        .filter((v) => estMemeMois(v.date_vente, moisActuel, anneeActuelle))
        .reduce((sum, v) => sum + getVenteTotal(v), 0);

      const revenusMoisPrecedent = ventes
        .filter((v) =>
          estMemeMois(v.date_vente, moisPrecedent, anneePrecedente)
        )
        .reduce((sum, v) => sum + getVenteTotal(v), 0);

      let variationPct = null;
      if (revenusMoisPrecedent > 0) {
        variationPct = Math.round(
          ((revenusMoisActuel - revenusMoisPrecedent) / revenusMoisPrecedent) *
            100
        );
      }

      setStats({
        lotsActifs: lotsUtilisateur.length,
        totalPertesQuantite,
        totalDepenses,
        totalVentes,
        benefice,
        variationPct,
        totalSujets,
        totalEspeces: asArray(especesRes.data).length,
      });

      // ------------------------------------------------------------
      // Activité récente : on fusionne dépenses / ventes / pertes,
      // triées par date décroissante, on garde les 5 plus récentes.
      // ------------------------------------------------------------
      const evenements = [
        ...depenses.map((d) => ({
          date: d.date_depense,
          texte: `${d.type_depense} — ${formatFCFA(d.montant)}`,
        })),
        ...ventes.map((v) => ({
          date: v.date_vente,
          texte: `Vente ${lotsMap[v.lot_id] || ""} — ${formatFCFA(
            v.montant_total
          )}`,
        })),
        ...pertes.map((p) => ({
          date: p.date_perte,
          texte: `Perte ${lotsMap[p.lot_id] || ""} — ${p.quantite} volailles`,
        })),
      ]
        .filter((e) => e.date)
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5)
        .map((e) => e.texte);

      setActivites(
        evenements.map((texte) =>
          texte
            .replace("undefined", "")
            .replace("null", "")
        )
      );
    } catch (err) {
      console.error("Erreur chargement dashboard :", err);
      setError("Impossible de charger le dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      chargerDashboard();
    }, [user])
  );

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
      contentContainerStyle={{
        padding: 20,
        paddingTop: 30,
        paddingBottom: 120,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Welcome */}
      <Text
        style={{
          color: colors.text,
          fontSize: 32,
          fontWeight: "bold",
          marginTop: 30,
        }}
      >
        Bonjour {nomAffiche} !
      </Text>

      <Text
        style={{
          color: colors.muted,
          marginTop: 5,
          marginBottom: 25,
          fontSize: 15,
        }}
      >
        Bienvenue sur AviTracker
      </Text>

      {error && (
        <Text
          style={{
            color: colors.danger,
            marginBottom: 15,
            textAlign: "center",
          }}
        >
          {error}
        </Text>
      )}

      {/* Carte principale avec Linear Gradient */}
      <LinearGradient
        colors={["#FF9A3C", "#FF6B00", "#F4511E"]}
        start={{ x: 1, y: 1 }}
        end={{ x: 0, y: 0 }}
        style={{
          borderRadius: 20,
          padding: 28,
          marginBottom: 25,
          overflow: "hidden",

          shadowColor: colors.primary,
          shadowOffset: {
            width: 0,
            height: 8,
          },
          shadowOpacity: 0.25,
          shadowRadius: 15,
          elevation: 8,
        }}
      >
        <Image
          source={require("../../assets/poussin.png")}
          resizeMode="contain"
          style={{
            position: "absolute",
            right: -10,
            bottom: -5,
            width: 100,
            height: 100,
            opacity: 0.7,
          }}
        />

        <View style={{ zIndex: 2 }}>
          <Text
            style={{
              color: "#FFF",
              fontSize: 15,
              opacity: 0.9,
            }}
          >
            Revenus Totaux
          </Text>

          <Text
            style={{
              color: "#FFF",
              fontSize: 38,
              fontWeight: "bold",
              marginTop: 10,
            }}
          >
            {formatFCFA(stats.totalVentes)}
          </Text>

          {stats.variationPct !== null && (
            <View
              style={{
                marginTop: 20,
                alignSelf: "flex-start",
                backgroundColor: "rgba(255,255,255,0.2)",
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 20,
              }}
            >
              <Text
                style={{
                  color: "#FFF",
                  fontWeight: "600",
                }}
              >
                {stats.variationPct >= 0 ? "+" : ""}
                {stats.variationPct}% ce mois
              </Text>
            </View>
          )}
        </View>
      </LinearGradient>

      {/* Statistiques */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          flexWrap: "wrap",
        }}
      >
        {/* Lots */}
        <TouchableOpacity
          onPress={() => navigation.navigate("Lots")}
          style={cardStyle(colors)}
        >
          <Ionicons name="layers" size={28} color={colors.primary} />
          <Text style={titleStyle(colors)}>Lots actifs</Text>
          <Text style={valueStyle(colors)}>{stats.lotsActifs}</Text>
        </TouchableOpacity>

        {/* Pertes */}
        <TouchableOpacity
          onPress={() => navigation.navigate("Pertes")}
          style={cardStyle(colors)}
        >
          <Ionicons name="warning" size={28} color={colors.danger} />
          <Text style={titleStyle(colors)}>Pertes</Text>
          <Text
            style={{
              color: colors.danger,
              fontSize: 30,
              fontWeight: "bold",
              marginTop: 8,
            }}
          >
            {stats.totalPertesQuantite}
          </Text>
        </TouchableOpacity>

        {/* Dépenses */}
        <TouchableOpacity
          onPress={() => navigation.navigate("Dépenses")}
          style={cardStyle(colors)}
        >
          <Ionicons name="wallet" size={28} color={colors.warning} />
          <Text style={titleStyle(colors)}>Dépenses</Text>
          <Text
            style={{
              color: colors.warning,
              fontSize: 26,
              fontWeight: "bold",
              marginTop: 8,
            }}
          >
            {formatCompactFCFA(stats.totalDepenses)}
          </Text>
        </TouchableOpacity>

        {/* Bénéfices */}
        <TouchableOpacity
          onPress={() => navigation.navigate("Statistiques")}
          style={cardStyle(colors)}
        >
          <Ionicons name="cash" size={28} color={colors.success} />
          <Text style={titleStyle(colors)}>Bénéfices</Text>
          <Text
            style={{
              color: colors.success,
              fontSize: 26,
              fontWeight: "bold",
              marginTop: 8,
            }}
          >
            {formatCompactFCFA(stats.benefice)}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Espèces + Sujets */}
<View style={{ flexDirection: "row", justifyContent: "space-between" }}>
  <TouchableOpacity
    onPress={() => navigation.navigate("Especes")}
    style={cardStyle(colors)}
  >
    <Ionicons name="leaf" size={28} color={colors.primary} />
    <Text style={titleStyle(colors)}>Espèces</Text>
    <Text
      style={{
        color: colors.primary,
        fontSize: 30,
        fontWeight: "bold",
        marginTop: 8,
      }}
    >
      {stats.totalEspeces}
    </Text>
  </TouchableOpacity>

  {/* ← ajouté */}
  <TouchableOpacity
    onPress={() => navigation.navigate("Lots")}
    style={cardStyle(colors)}
  >
    <Ionicons name="people" size={28} color={colors.primary} />
    <Text style={titleStyle(colors)}>Sujets</Text>
    <Text
      style={{
        color: colors.primary,
        fontSize: 30,
        fontWeight: "bold",
        marginTop: 8,
      }}
    >
      {stats.totalSujets}
    </Text>
  </TouchableOpacity>
</View>

      {/* Activité récente */}
      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 20,
          padding: 22,
          marginTop: 25,

          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: 0.08,
          shadowRadius: 10,
          elevation: 4,
        }}
      >
        <Text
          style={{
            color: colors.text,
            fontSize: 20,
            fontWeight: "bold",
            marginBottom: 20,
          }}
        >
          Activité récente
        </Text>

        {activites.length === 0 ? (
          <Text style={{ color: colors.muted }}>
            Aucune activité récente pour le moment.
          </Text>
        ) : (
          activites.map((item, index) => (
            <Text
              key={index}
              style={{
                color: colors.muted,
                marginBottom: 12,
              }}
            >
              • {item}
            </Text>
          ))
        )}

        <TouchableOpacity
          onPress={() => navigation.navigate("Historique")}
          style={{
            marginTop: 10,
            alignSelf: "flex-end",
          }}
        >
          <Text
            style={{
              color: colors.primary,
              fontWeight: "bold",
            }}
          >
            Voir l'historique →
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const cardStyle = (colors) => ({
  backgroundColor: colors.card,
  width: "48%",
  borderRadius: 22,
  padding: 20,
  marginBottom: 18,

  shadowColor: "#000",
  shadowOffset: {
    width: 0,
    height: 4,
  },
  shadowOpacity: 0.08,
  shadowRadius: 12,
  elevation: 4,
});

const titleStyle = (colors) => ({
  color: colors.muted,
  marginTop: 12,
});

const valueStyle = (colors) => ({
  color: colors.text,
  fontSize: 30,
  fontWeight: "bold",
  marginTop: 8,
});
