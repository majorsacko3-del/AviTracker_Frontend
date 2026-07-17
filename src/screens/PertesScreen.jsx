import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import Ionicons from "@expo/vector-icons/Ionicons";
import AntDesign from "@expo/vector-icons/AntDesign";

import RecordCard from "../components/RecordCard";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { getCachedData } from "../services/offlineManager";
import { formatDateRelative } from "../utils/helpers";
import {
  asArray,
  belongsToLots,
  buildLotMap,
  getLotIds,
  getLotMapValue,
  getPerteQuantity,
  getUserLots,
} from "../utils/data";

const formatDate = (value) => {
  if (!value) return "Non renseignée";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("fr-FR");
};

export default function PertesScreen({ navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();

  const [pertes, setPertes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [menuId, setMenuId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const chargerPertes = async () => {
    try {
      setLoading(true);
      setError(null);

      const [cachedLots, cachedPertes] = await Promise.all([
        getCachedData("/lots"),
        getCachedData("/pertes"),
      ]);

      if (Array.isArray(cachedLots) && Array.isArray(cachedPertes)) {
        const lotsUtilisateurCache = getUserLots(cachedLots, user);
        const lotIdsCache = getLotIds(lotsUtilisateurCache);
        const lotsMapCache = buildLotMap(lotsUtilisateurCache);

        setPertes(
          cachedPertes
            .filter((p) => belongsToLots(p, lotIdsCache))
            .sort((a, b) => new Date(b.date_perte) - new Date(a.date_perte))
            .map((p) => ({ ...p, codeLot: getLotMapValue(lotsMapCache, p.lot_id) }))
        );
        setLoading(false);
      }

      const lotsRes = await API.get("/lots");
      const lotsUtilisateur = getUserLots(lotsRes.data, user);
      const lotIds = getLotIds(lotsUtilisateur);
      const lotsMap = buildLotMap(lotsUtilisateur);

      const pertesRes = await API.get("/pertes");
      const pertesUtilisateur = asArray(pertesRes.data)
        .filter((p) => belongsToLots(p, lotIds))
        .sort((a, b) => new Date(b.date_perte) - new Date(a.date_perte))
        .map((p) => ({
          ...p,
          codeLot: getLotMapValue(lotsMap, p.lot_id),
        }));

      setPertes(pertesUtilisateur);
    } catch (err) {
      console.error("Erreur chargement pertes :", err);
      setError("Impossible de charger les pertes.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      chargerPertes();
    }, [user])
  );

  const confirmerSuppression = (perte) => {
    setMenuId(null);
    Alert.alert("Supprimer la perte", "Voulez-vous vraiment supprimer cette perte ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: async () => {
          try {
            setDeletingId(perte.id);
            await API.delete(`/pertes/${perte.id}`);
            await chargerPertes();
          } catch (err) {
            console.log("Erreur suppression perte :", err.response?.data || err);
            Alert.alert("Erreur", "Impossible de supprimer cette perte.");
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1, paddingHorizontal: 20 }}
        contentContainerStyle={{ flexGrow: 1, paddingTop: 55, paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ marginBottom: 30 }}>
          <Text style={{ color: colors.text, fontSize: 38, fontWeight: "bold" }}>
            Pertes
          </Text>

          <Text style={{ color: colors.muted, marginTop: 5, fontSize: 15 }}>
            Gestion des pertes avicoles
          </Text>
        </View>

        {loading && <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 30 }} />}

        {!loading && error && (
          <Text style={{ color: colors.danger, textAlign: "center", marginTop: 20 }}>
            {error}
          </Text>
        )}

        {!loading && !error && pertes.length === 0 && (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 20,
              marginTop: -80,
            }}
          >
            <AntDesign name="closecircleo" size={70} color={colors.muted} />
            <Text
              style={{
                color: colors.muted,
                fontSize: 17,
                textAlign: "center",
                marginTop: 18,
              }}
            >
              Aucune perte enregistrée.
            </Text>
          </View>
        )}

        {!loading &&
          !error &&
          pertes.map((item) => (
            <RecordCard
              key={item.id}
              colors={colors}
              title={item.codeLot}
              subtitle="Lot concerné"
              accentColor={colors.danger}
              amount={`${getPerteQuantity(item)} pertes`}
              date={formatDateRelative(item.date_perte)}
              rows={[{ label: "Date", value: formatDate(item.date_perte) }]}
              detailRows={[
                { label: "Cause de la perte", value: item.cause },
                { label: "Animaux concernés", value: item.quantite },
                { label: "Observations", value: item.observations || item.observation },
              ]}
              expanded={expandedId === item.id}
              menuOpen={menuId === item.id}
              deleting={deletingId === item.id}
              onToggleDetails={() => setExpandedId(expandedId === item.id ? null : item.id)}
              onToggleMenu={() => setMenuId(menuId === item.id ? null : item.id)}
              onEdit={() => {
                setMenuId(null);
                navigation.navigate("AddPerte", { perte: item });
              }}
              onDelete={() => confirmerSuppression(item)}
            />
          ))}
      </ScrollView>

      <TouchableOpacity
        onPress={() => navigation.navigate("AddPerte")}
        activeOpacity={0.85}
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
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 5 },
          shadowOpacity: 0.15,
          shadowRadius: 8,
          elevation: 6,
        }}
      >
        <Ionicons name="add" size={42} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}
