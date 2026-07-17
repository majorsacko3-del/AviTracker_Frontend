import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";
import { useFocusEffect } from "@react-navigation/native";

import RecordCard from "../components/RecordCard";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { getCachedData } from "../services/offlineManager";
import { formatFCFA } from "../utils/helpers";
import {
  asArray,
  belongsToLots,
  getLotInitialQuantity,
  getPerteAmount,
  getPerteQuantity,
  getUserLots,
  getVenteTotal,
} from "../utils/data";

const normalizeLots = (data) => {
  const normalized = asArray(data);
  if (normalized.length > 0) return normalized;
  if (Array.isArray(data?.lots)) return data.lots;
  return [];
};

const getLotId = (lot) => lot?.id ?? lot?._id ?? lot?.lot_id;
const getRaceName = (lot) =>
  lot?.Espece?.nom_espece || lot?.espece?.nom_espece || lot?.race || "Race non renseignée";
const getLotName = (lot, index) => lot?.nom_lot || lot?.nom || lot?.code_lot || `Lot ${index + 1}`;

const formatDate = (value) => {
  if (!value) return "Non renseignée";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("fr-FR");
};

const daysUntil = (value) => {
  if (!value) return "Non renseigné";
  const dueDate = new Date(value);
  if (Number.isNaN(dueDate.getTime())) return "Non renseigné";

  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const end = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
  const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

  if (diff > 1) return `${diff} jours restants`;
  if (diff === 1) return "1 jour restant";
  if (diff === 0) return "Échéance aujourd'hui";
  if (diff === -1) return "Échéance dépassée d'1 jour";
  return `Échéance dépassée de ${Math.abs(diff)} jours`;
};

const statusColor = (status, colors) => {
  const normalized = String(status || "").toLowerCase();
  if (normalized.includes("termin") || normalized.includes("clos")) return colors.muted;
  if (normalized.includes("pause") || normalized.includes("attente")) return colors.warning;
  if (normalized.includes("perte") || normalized.includes("annul")) return colors.danger;
  return colors.success;
};

const firstNumber = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== "") {
      return Number(value) || 0;
    }
  }

  return 0;
};

const buildLotMetrics = ({ lot, ventes = [], depenses = [], pertes = [] }) => {
  const lotId = getLotId(lot);
  const lotIds = [lotId];
  const lotVentes = ventes.filter((vente) => belongsToLots(vente, lotIds));
  const lotDepenses = depenses.filter((depense) => belongsToLots(depense, lotIds));
  const lotPertes = pertes.filter((perte) => belongsToLots(perte, lotIds));

  const totalVentes = lotVentes.reduce((sum, vente) => sum + getVenteTotal(vente), 0);
  const totalDepenses = lotDepenses.reduce(
    (sum, depense) => sum + Number(depense.montant || 0),
    0
  );
  const totalPertesQuantite = lotPertes.reduce(
    (sum, perte) => sum + getPerteQuantity(perte),
    0
  );
  const totalPertesMontant = lotPertes.reduce(
    (sum, perte) => sum + getPerteAmount(perte),
    0
  );
  const quantiteInitiale = getLotInitialQuantity(lot);

  return {
    total_ventes_calcule: totalVentes,
    total_depenses_calcule: totalDepenses,
    total_pertes_quantite_calcule: totalPertesQuantite,
    total_pertes_montant_calcule: totalPertesMontant,
    quantite_restante_calcule: Math.max(0, quantiteInitiale - totalPertesQuantite),
    hasCalculatedOperations:
      lotVentes.length > 0 || lotDepenses.length > 0 || lotPertes.length > 0,
  };
};

export default function LotsScreen({ navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();

  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [menuId, setMenuId] = useState(null);

  const chargerLots = useCallback(async ({ showLoader = false } = {}) => {
    try {
      if (showLoader) setLoading(true);

      const [cachedLots, cachedVentes, cachedDepenses, cachedPertes] = await Promise.all([
        getCachedData("/lots"),
        getCachedData("/ventes"),
        getCachedData("/depenses"),
        getCachedData("/pertes"),
      ]);

      if (Array.isArray(cachedLots) && cachedLots.length > 0) {
        const lotsUtilisateurCache = getUserLots(cachedLots, user);
        setLots(
          lotsUtilisateurCache.map((lot) => ({
            ...lot,
            metrics: buildLotMetrics({
              lot,
              ventes: asArray(cachedVentes),
              depenses: asArray(cachedDepenses),
              pertes: asArray(cachedPertes),
            }),
          }))
        );
        setLoading(false);
      }

      const [response, ventesRes, depensesRes, pertesRes] = await Promise.all([
        API.get("/lots"),
        API.get("/ventes").catch(() => ({ data: [] })),
        API.get("/depenses").catch(() => ({ data: [] })),
        API.get("/pertes").catch(() => ({ data: [] })),
      ]);
      const loadedLots = getUserLots(normalizeLots(response.data), user);
      const lotIds = loadedLots.map(getLotId);
      const ventes = asArray(ventesRes.data).filter((vente) => belongsToLots(vente, lotIds));
      const depenses = asArray(depensesRes.data).filter((depense) => belongsToLots(depense, lotIds));
      const pertes = asArray(pertesRes.data).filter((perte) => belongsToLots(perte, lotIds));

      const lotsWithSummary = await Promise.all(
        loadedLots.map(async (lot) => {
          const lotId = getLotId(lot);
          if (lotId == null) return lot;

          try {
            const summary = await API.get(`/lots/${lotId}/summary`);
            return {
              ...lot,
              summary: summary.data,
              metrics: buildLotMetrics({ lot, ventes, depenses, pertes }),
            };
          } catch (error) {
            return {
              ...lot,
              metrics: buildLotMetrics({ lot, ventes, depenses, pertes }),
            };
          }
        })
      );

      setLots(lotsWithSummary);
    } catch (error) {
      console.log("Erreur chargement lots :", error.response?.data || error);
      Alert.alert("Erreur", "Impossible de charger les lots.");
      setLots([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      chargerLots({ showLoader: true });
    }, [chargerLots])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await chargerLots();
    setRefreshing(false);
  }, [chargerLots]);

  const confirmerSuppression = (lot) => {
    const lotId = getLotId(lot);

    if (lotId == null) {
      Alert.alert("Erreur", "Identifiant du lot introuvable.");
      return;
    }

    setMenuId(null);
    Alert.alert(
      "Supprimer le lot",
      `Voulez-vous vraiment supprimer "${lot.nom_lot || lot.code_lot || "ce lot"}" ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              setDeletingId(lotId);
              await API.delete(`/lots/${lotId}`);
              await chargerLots();
            } catch (error) {
              console.log("Erreur suppression lot :", error.response?.data || error);
              Alert.alert("Erreur", "Impossible de supprimer ce lot.");
            } finally {
              setDeletingId(null);
            }
          },
        },
      ]
    );
  };

  const renderEmptyState = () => (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 20,
      }}
    >
      <Ionicons name="layers-outline" size={70} color={colors.muted} />
      <Text
        style={{
          color: colors.muted,
          marginTop: 20,
          fontSize: 17,
          textAlign: "center",
        }}
      >
        Aucun lot enregistré.
      </Text>
    </View>
  );

  const renderLot = (lot, index) => {
    const lotId = getLotId(lot) ?? `lot-${index}`;
    const summary = lot.summary || {};
    const metrics = lot.metrics || {};
    const hasCalculatedOperations = metrics.hasCalculatedOperations;
    const quantiteInitiale = getLotInitialQuantity(lot);
    const totalVentes = hasCalculatedOperations
      ? metrics.total_ventes_calcule
      : firstNumber(summary.total_ventes, summary.totalVentes, lot.total_ventes);
    const totalDepenses = hasCalculatedOperations
      ? metrics.total_depenses_calcule
      : firstNumber(summary.total_depenses, summary.totalDepenses, lot.total_depenses);
    const totalPertesMontant = hasCalculatedOperations
      ? metrics.total_pertes_montant_calcule
      : firstNumber(
          summary.total_pertes_montant,
          summary.totalPertesMontant,
          summary.montant_pertes,
          lot.total_pertes_montant
        );
    const nbPertes = hasCalculatedOperations
      ? metrics.total_pertes_quantite_calcule
      : firstNumber(
          summary.total_pertes_quantite,
          summary.totalPertesQuantite,
          summary.nombre_pertes,
          lot.nombre_pertes
        );
    const quantiteRestante = hasCalculatedOperations
      ? metrics.quantite_restante_calcule
      : firstNumber(
          summary.quantite_restante,
          summary.quantiteRestante,
          lot.quantite_restante,
          quantiteInitiale - nbPertes
        );
    const coutTotal = Number(
      summary.cout_total ??
        lot.cout_total ??
        quantiteInitiale * Number(lot.prix_achat_unitaire ?? 0)
    );
    const resultat = hasCalculatedOperations
      ? totalVentes - totalDepenses - totalPertesMontant - coutTotal
      : firstNumber(summary.benefice, totalVentes - totalDepenses - totalPertesMontant - coutTotal);
    const status = lot.statut || lot.status || lot.etat || "Actif";
    const color = statusColor(status, colors);

    return (
      <RecordCard
        key={lotId}
        colors={colors}
        title={getLotName(lot, index)}
        subtitle={getRaceName(lot)}
        accentColor={resultat >= 0 ? colors.success : colors.danger}
        amount={formatFCFA(resultat)}
        badge={{ label: status, color }}
        rows={[
          {
            label: "Animaux restants",
            value: `${quantiteRestante} / ${quantiteInitiale}`,
          },
          {
            label: "Échéance",
            value: daysUntil(lot.date_sortie_prevue || lot.date_echeance),
            color: colors.warning,
          },
        ]}
        detailRows={[
          { label: "Coût total du lot", value: formatFCFA(coutTotal) },
          { label: "Total des ventes", value: formatFCFA(totalVentes), color: colors.success },
          { label: "Total des dépenses", value: formatFCFA(totalDepenses), color: colors.warning },
          { label: "Pertes enregistrées", value: nbPertes },
          { label: "Date de création", value: formatDate(lot.created_at || lot.date_arrivee) },
          { label: "Date d'échéance", value: formatDate(lot.date_sortie_prevue || lot.date_echeance) },
        ]}
        expanded={expandedId === lotId}
        menuOpen={menuId === lotId}
        deleting={deletingId === lotId}
        onToggleDetails={() => setExpandedId(expandedId === lotId ? null : lotId)}
        onToggleMenu={() => setMenuId(menuId === lotId ? null : lotId)}
        onEdit={() => {
          setMenuId(null);
          navigation.navigate("AddLot", { lot });
        }}
        onDelete={() => confirmerSuppression(lot)}
      />
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1, paddingHorizontal: 20 }}
        contentContainerStyle={{ paddingTop: 55, paddingBottom: 140, flexGrow: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={{ marginBottom: 30 }}>
          <Text style={{ color: colors.text, fontSize: 38, fontWeight: "bold" }}>
            Lots
          </Text>
          <Text style={{ color: colors.muted, fontSize: 15, marginTop: 5 }}>
            Gestion des lots avicoles
          </Text>
        </View>

        {loading ? (
          <View style={{ alignItems: "center", justifyContent: "center", paddingTop: 60 }}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={{ color: colors.muted, marginTop: 14 }}>
              Chargement des lots...
            </Text>
          </View>
        ) : lots.length === 0 ? (
          renderEmptyState()
        ) : (
          lots.map(renderLot)
        )}
      </ScrollView>

      <TouchableOpacity
        onPress={() => navigation.navigate("AddLot")}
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
