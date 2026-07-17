import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { formatCompactFCFA, formatFCFA } from "../utils/helpers";
import {
  asArray,
  belongsToLots,
  getLotIds,
  getPerteAmount,
  getPerteQuantity,
  getUserLots,
  getVenteTotal,
} from "../utils/data";

export default function StatistiquesScreen({ navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalVentes: 0,
    totalDepenses: 0,
    totalPertesMontant: 0,
    totalPertesQuantite: 0,
    benefice: 0,
  });

  const chargerStatistiques = async () => {
    try {
      setLoading(true);
      setError(null);

      const [lotsRes, depensesRes, ventesRes, pertesRes] = await Promise.all([
        API.get("/lots"),
        API.get("/depenses"),
        API.get("/ventes"),
        API.get("/pertes"),
      ]);

      const lotsUtilisateur = getUserLots(lotsRes.data, user);
      const lotIds = getLotIds(lotsUtilisateur);

      const depenses = asArray(depensesRes.data).filter((d) => belongsToLots(d, lotIds));
      const ventes = asArray(ventesRes.data).filter((v) => belongsToLots(v, lotIds));
      const pertes = asArray(pertesRes.data).filter((p) => belongsToLots(p, lotIds));

      const totalDepenses = depenses.reduce(
        (sum, depense) => sum + Number(depense.montant || 0),
        0
      );
      const totalVentes = ventes.reduce(
        (sum, vente) => sum + getVenteTotal(vente),
        0
      );
      const totalPertesMontant = pertes.reduce(
        (sum, perte) => sum + getPerteAmount(perte),
        0
      );
      const totalPertesQuantite = pertes.reduce(
        (sum, perte) => sum + getPerteQuantity(perte),
        0
      );

      setStats({
        totalVentes,
        totalDepenses,
        totalPertesMontant,
        totalPertesQuantite,
        benefice: totalVentes - totalDepenses - totalPertesMontant,
      });
    } catch (err) {
      console.log("Erreur chargement statistiques :", err.response?.data || err);
      setError("Impossible de charger les statistiques.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      chargerStatistiques();
    }, [user])
  );

  const maxMontant = Math.max(
    stats.totalVentes,
    stats.totalDepenses,
    stats.totalPertesMontant,
    1
  );

  const largeurBarre = (montant) =>
    `${Math.max(4, Math.round((Number(montant || 0) / maxMontant) * 100))}%`;

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
      contentContainerStyle={{
        padding: 20,
        paddingTop: 70,
        paddingBottom: 120,
      }}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{
          width: 50,
          height: 50,
          borderRadius: 25,
          backgroundColor: colors.card,
          justifyContent: "center",
          alignItems: "center",
          marginBottom: 25,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
          elevation: 4,
        }}
      >
        <Ionicons name="arrow-back" size={24} color={colors.text} />
      </TouchableOpacity>

      <Text
        style={{
          color: colors.text,
          fontSize: 34,
          fontWeight: "bold",
        }}
      >
        Statistiques
      </Text>

      <Text
        style={{
          color: colors.muted,
          marginTop: 5,
          marginBottom: 25,
        }}
      >
        Analyse des performances
      </Text>

      {loading && (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={{ marginVertical: 25 }}
        />
      )}

      {!loading && error && (
        <Text
          style={{
            color: colors.danger,
            textAlign: "center",
            marginBottom: 20,
          }}
        >
          {error}
        </Text>
      )}

      <View
        style={{
          backgroundColor: colors.primary,
          borderRadius: 30,
          padding: 25,
          marginBottom: 25,
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.2,
          shadowRadius: 10,
          elevation: 5,
        }}
      >
        <Text style={{ color: "#FFF", fontSize: 15 }}>Benefice net</Text>

        <Text
          style={{
            color: "#FFF",
            fontSize: 38,
            fontWeight: "bold",
            marginTop: 10,
          }}
        >
          {formatFCFA(stats.benefice)}
        </Text>
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          flexWrap: "wrap",
        }}
      >
        <StatCard
          colors={colors}
          icon="cart"
          label="Ventes"
          value={formatCompactFCFA(stats.totalVentes)}
          color={colors.success}
          onPress={() => navigation.navigate("Main", { screen: "Ventes" })}
        />

        <StatCard
          colors={colors}
          icon="wallet"
          label="Depenses"
          value={formatCompactFCFA(stats.totalDepenses)}
          color={colors.warning}
          onPress={() => navigation.navigate("Main", { screen: "Dépenses" })}
        />

        <StatCard
          colors={colors}
          icon="cash"
          label="Profit"
          value={formatCompactFCFA(stats.benefice)}
          color={colors.primary}
          onPress={() => navigation.navigate("Main", { screen: "Dashboard" })}
        />

        <StatCard
          colors={colors}
          icon="warning"
          label="Pertes"
          value={stats.totalPertesQuantite}
          color={colors.danger}
          onPress={() => navigation.navigate("Main", { screen: "Pertes" })}
        />
      </View>

      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 30,
          padding: 24,
          marginTop: 25,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 10,
          elevation: 3,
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
          Repartition
        </Text>

        <StatBar
          colors={colors}
          label="Ventes"
          width={largeurBarre(stats.totalVentes)}
          color={colors.success}
        />

        <StatBar
          colors={colors}
          label="Depenses"
          width={largeurBarre(stats.totalDepenses)}
          color={colors.warning}
        />

        <StatBar
          colors={colors}
          label="Pertes"
          width={largeurBarre(stats.totalPertesMontant)}
          color={colors.danger}
        />
      </View>
    </ScrollView>
  );
}

function StatCard({ colors, icon, label, value, color, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={cardStyle(colors)}>
      <Ionicons name={icon} size={28} color={color} />
      <Text style={labelStyle(colors)}>{label}</Text>
      <Text
        style={{
          color,
          fontSize: 24,
          fontWeight: "bold",
        }}
      >
        {value}
      </Text>
    </TouchableOpacity>
  );
}

function StatBar({ colors, label, width, color }) {
  return (
    <View style={{ marginBottom: 15 }}>
      <Text style={labelStyle(colors)}>{label}</Text>
      <View
        style={{
          height: 12,
          backgroundColor: "#E5E7EB",
          borderRadius: 20,
          marginTop: 8,
        }}
      >
        <View
          style={{
            width,
            height: 12,
            borderRadius: 20,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

const cardStyle = (colors) => ({
  backgroundColor: colors.card,
  width: "48%",
  borderRadius: 25,
  padding: 20,
  marginBottom: 15,
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.08,
  shadowRadius: 10,
  elevation: 3,
});

const labelStyle = (colors) => ({
  color: colors.muted,
  marginTop: 10,
  marginBottom: 5,
});
