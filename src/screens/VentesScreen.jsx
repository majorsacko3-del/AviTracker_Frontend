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
import { formatFCFA, formatDateRelative } from "../utils/helpers";
import {
  asArray,
  belongsToLots,
  buildLotMap,
  getLotIds,
  getLotMapValue,
  getUserLots,
  getVenteTotal,
} from "../utils/data";

const formatDate = (value) => {
  if (!value) return "Non renseignée";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("fr-FR");
};

export default function VentesScreen({ navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();

  const [ventes, setVentes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [menuId, setMenuId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const chargerVentes = async () => {
    try {
      setLoading(true);
      setError(null);

      const [cachedLots, cachedVentes] = await Promise.all([
        getCachedData("/lots"),
        getCachedData("/ventes"),
      ]);

      if (Array.isArray(cachedLots) && Array.isArray(cachedVentes)) {
        const lotsUtilisateurCache = getUserLots(cachedLots, user);
        const lotIdsCache = getLotIds(lotsUtilisateurCache);
        const lotsMapCache = buildLotMap(lotsUtilisateurCache);
        setVentes(
          cachedVentes
            .filter((v) => belongsToLots(v, lotIdsCache))
            .map((v) => ({ ...v, codeLot: getLotMapValue(lotsMapCache, v.lot_id) }))
        );
        setLoading(false);
      }

      const lotsRes = await API.get("/lots");
      const lotsUtilisateur = getUserLots(lotsRes.data, user);
      const lotIds = getLotIds(lotsUtilisateur);
      const lotsMap = buildLotMap(lotsUtilisateur);

      const ventesRes = await API.get("/ventes");
      const ventesUtilisateur = asArray(ventesRes.data)
        .filter((v) => belongsToLots(v, lotIds))
        .sort((a, b) => new Date(b.date_vente) - new Date(a.date_vente))
        .map((v) => ({
          ...v,
          codeLot: getLotMapValue(lotsMap, v.lot_id),
        }));

      setVentes(ventesUtilisateur);
    } catch (err) {
      console.error("Erreur chargement ventes :", err);
      setError("Impossible de charger les ventes.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      chargerVentes();
    }, [user])
  );

  const confirmerSuppression = (vente) => {
    setMenuId(null);
    Alert.alert("Supprimer la vente", "Voulez-vous vraiment supprimer cette vente ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: async () => {
          try {
            setDeletingId(vente.id);
            await API.delete(`/ventes/${vente.id}`);
            await chargerVentes();
          } catch (err) {
            console.log("Erreur suppression vente :", err.response?.data || err);
            Alert.alert("Erreur", "Impossible de supprimer cette vente.");
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  const chiffreAffaires = ventes.reduce(
    (sum, v) => sum + getVenteTotal(v),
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
          Ventes
        </Text>

        <Text style={{ color: colors.muted, marginTop: 5, marginBottom: 20 }}>
          Gestion des ventes avicoles
        </Text>

        <View
          style={{
            backgroundColor: colors.success,
            borderRadius: 15,
            padding: 24,
            marginBottom: 25,
            overflow: "hidden",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            shadowColor: colors.success,
            shadowOffset: { width: 0, height: 5 },
            shadowOpacity: 0.25,
            shadowRadius: 10,
            elevation: 6,
          }}
        >
          <View style={{ flex: 1, zIndex: 2, alignItems: "flex-start" }}>
            <Text style={{ color: "#FFFFFF", fontSize: 15 }}>Chiffre d'affaires</Text>
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 34,
                fontWeight: "bold",
                marginTop: 10,
              }}
            >
              {formatFCFA(chiffreAffaires)}
            </Text>
          </View>

          <Image
            source={require("../../assets/billet.png")}
            resizeMode="contain"
            style={{ width: 115, height: 115, marginRight: -15, marginBottom: -45, opacity: 0.7 }}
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
          <Text style={{ color: colors.danger, textAlign: "center", marginTop: 20 }}>
            {error}
          </Text>
        )}

        {!loading && !error && ventes.length === 0 && (
          <Text style={{ color: colors.muted, textAlign: "center", marginTop: 20 }}>
            Aucune vente enregistrée pour le moment.
          </Text>
        )}

        {!loading &&
          !error &&
          ventes.map((item) => {
            const prixUnitaire = item.prix_unitaire ?? item.prix_vente_unitaire ?? 0;
            const prixTotal = getVenteTotal(item);

            return (
              <RecordCard
                key={item.id}
                colors={colors}
                title={item.codeLot}
                subtitle="Lot concerné"
                accentColor={colors.success}
                amount={formatFCFA(prixTotal)}
                date={formatDateRelative(item.date_vente)}
                rows={[{ label: "Date", value: formatDate(item.date_vente) }]}
                detailRows={[
                  { label: "Quantité vendue", value: item.quantite_vendue },
                  { label: "Prix unitaire", value: formatFCFA(prixUnitaire) },
                  { label: "Prix total", value: formatFCFA(prixTotal), color: colors.success },
                ]}
                expanded={expandedId === item.id}
                menuOpen={menuId === item.id}
                deleting={deletingId === item.id}
                onToggleDetails={() => setExpandedId(expandedId === item.id ? null : item.id)}
                onToggleMenu={() => setMenuId(menuId === item.id ? null : item.id)}
                onEdit={() => {
                  setMenuId(null);
                  navigation.navigate("AddVente", { vente: item });
                }}
                onDelete={() => confirmerSuppression(item)}
              />
            );
          })}
      </ScrollView>

      <TouchableOpacity
        onPress={() => navigation.navigate("AddVente")}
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
