import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import Ionicons from "@expo/vector-icons/Ionicons";

import RecordCard from "../components/RecordCard";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { getCachedData } from "../services/offlineManager";
import { formatFCFA } from "../utils/helpers";

const formatDate = (dateString) => {
  if (!dateString) return "Non renseignée";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function DepensesScreen({ navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();

  const [depenses, setDepenses] = useState([]);
  const [lotsById, setLotsById] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [menuId, setMenuId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const chargerDepenses = async () => {
    try {
      setLoading(true);
      setError(null);

      const [cachedLots, cachedDepenses] = await Promise.all([
        getCachedData("/lots"),
        getCachedData("/depenses"),
      ]);

      if (Array.isArray(cachedLots) && Array.isArray(cachedDepenses)) {
        const lotsUtilisateurCache = cachedLots.filter((lot) => lot.user_id === user?.id);
        const lotIdsCache = lotsUtilisateurCache.map((lot) => lot.id);
        const lotsMapCache = {};
        lotsUtilisateurCache.forEach((lot) => {
          lotsMapCache[lot.id] = lot.nom_lot || lot.nom || lot.code_lot;
        });

        setLotsById(lotsMapCache);
        setDepenses(
          cachedDepenses
            .filter((dep) => lotIdsCache.includes(dep.lot_id))
            .sort((a, b) => new Date(b.date_depense) - new Date(a.date_depense))
        );
        setLoading(false);
      }

      const lotsRes = await API.get("/lots");
      const lotsUtilisateur = (Array.isArray(lotsRes.data) ? lotsRes.data : []).filter(
        (lot) => lot.user_id === user?.id
      );
      const lotIds = lotsUtilisateur.map((lot) => lot.id);

      const lotsMap = {};
      lotsUtilisateur.forEach((lot) => {
        lotsMap[lot.id] = lot.nom_lot || lot.nom || lot.code_lot;
      });
      setLotsById(lotsMap);

      const depensesRes = await API.get("/depenses");
      const depensesUtilisateur = (Array.isArray(depensesRes.data) ? depensesRes.data : [])
        .filter((dep) => lotIds.includes(dep.lot_id))
        .sort((a, b) => new Date(b.date_depense) - new Date(a.date_depense));

      setDepenses(depensesUtilisateur);
    } catch (err) {
      console.error("Erreur chargement dépenses :", err);
      setError("Impossible de charger les dépenses.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      chargerDepenses();
    }, [user])
  );

  const confirmerSuppression = (depense) => {
    setMenuId(null);
    Alert.alert("Supprimer la dépense", "Voulez-vous vraiment supprimer cette dépense ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: async () => {
          try {
            setDeletingId(depense.id);
            await API.delete(`/depenses/${depense.id}`);
            await chargerDepenses();
          } catch (err) {
            console.log("Erreur suppression dépense :", err.response?.data || err);
            Alert.alert("Erreur", "Impossible de supprimer cette dépense.");
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  const totalDepenses = depenses.reduce(
    (sum, dep) => sum + Number(dep.montant || 0),
    0
  );
  

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1, paddingHorizontal: 20 }}
        contentContainerStyle={{ paddingTop: 30, paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={{
            color: colors.text,
            fontSize: 36,
            fontWeight: "bold",
            marginTop: 25,
          }}
        >
          Dépenses
        </Text>

        <Text style={{ color: colors.muted, marginTop: 5, marginBottom: 20 }}>
          Gestion financière de l'élevage
        </Text>

        <View
          style={{
            backgroundColor: colors.warning,
            borderRadius: 15,
            padding: 24,
            marginBottom: 25,
            overflow: "hidden",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            shadowColor: colors.warning,
            shadowOffset: { width: 0, height: 5 },
            shadowOpacity: 0.25,
            shadowRadius: 10,
            elevation: 6,
          }}
        >
          <View style={{ flex: 1, zIndex: 2, alignItems: "flex-start" }}>
            <Text style={{ color: "#FFFFFF", fontSize: 15 }}>Dépenses totales</Text>
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 34,
                fontWeight: "bold",
                marginTop: 10,
              }}
            >
              {formatFCFA(totalDepenses)}
            </Text>
          </View>

          <Image
            source={require("../../assets/piece.png")}
            resizeMode="contain"
            style={{ width: 100, height: 100, marginRight: -15, marginBottom: -41, opacity: 0.7 }}
          />
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate("Statistiques")}
          style={{
            backgroundColor: colors.card,
            borderRadius: 14,
            padding: 18,
            marginBottom: 25,
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.08,
            shadowRadius: 10,
            elevation: 3,
          }}
        >
          <Ionicons name="bar-chart" size={22} color={colors.text} />
          <Text style={{ color: colors.text, fontWeight: "bold", marginLeft: 10, fontSize: 16 }}>
            Voir les statistiques
          </Text>
        </TouchableOpacity>

        {loading && <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 30 }} />}

        {!loading && error && (
          <Text style={{ color: colors.warning, textAlign: "center", marginTop: 20 }}>
            {error}
          </Text>
        )}

        {!loading && !error && depenses.length === 0 && (
          <Text style={{ color: colors.muted, textAlign: "center", marginTop: 20 }}>
            Aucune dépense enregistrée pour le moment.
          </Text>
        )}

        {!loading &&
          !error &&
          depenses.map((item) => (
            <RecordCard
              key={item.id}
              colors={colors}
              title={item.type_depense || "Dépense"}
              subtitle="Catégorie"
              accentColor={colors.warning}
              amount={formatFCFA(item.montant)}
              date={formatDate(item.date_depense)}
              detailRows={[
                { label: "Lot concerné", value: lotsById[item.lot_id] || "Lot" },
                { label: "Description", value: item.description || item.type_depense },
                ]}
              expanded={expandedId === item.id}
              menuOpen={menuId === item.id}
              deleting={deletingId === item.id}
              onToggleDetails={() => setExpandedId(expandedId === item.id ? null : item.id)}
              onToggleMenu={() => setMenuId(menuId === item.id ? null : item.id)}
              onEdit={() => {
                setMenuId(null);
                navigation.navigate("AddDepense", { depense: item });
              }}
              onDelete={() => confirmerSuppression(item)}
            />
          ))}
      </ScrollView>

      <TouchableOpacity
        onPress={() => navigation.navigate("AddDepense")}
        style={{
          position: "absolute",
          bottom: 95,
          right: 25,
          width: 72,
          height: 72,
          borderRadius: 15,
          backgroundColor: colors.primary,
          justifyContent: "center",
          alignItems: "center",
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 5 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <Ionicons name="add" size={40} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}
