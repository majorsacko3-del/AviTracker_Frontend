import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";
import { Picker } from "@react-native-picker/picker";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import API from "../services/api";
import { getCachedData } from "../services/offlineManager";

const getLotId = (lot) => lot?.id ?? lot?._id ?? lot?.lot_id;
const getLotName = (lot) => lot?.nom_lot || lot?.nom || lot?.code_lot;
const getLotLabel = (lot) => {
  const nom = getLotName(lot) || "Lot";
  const espece = lot?.espece?.nom_espece || lot?.Espece?.nom_espece;
  const quantite = lot?.quantite_initiale ?? lot?.quantite;

  return [nom, espece, quantite ? `${quantite} volailles` : null]
    .filter(Boolean)
    .join(" - ");
};

export default function AddDepenseScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const lot = route?.params?.lot;
  const depense = route?.params?.depense;
  const isEditing = !!depense?.id;
  const initialLotId = route?.params?.lotId ?? depense?.lot_id ?? getLotId(lot) ?? "";

  const [lotId, setLotId] = useState(String(initialLotId));
  const [lots, setLots] = useState(lot ? [lot] : []);
  const [loadingLots, setLoadingLots] = useState(true);
  const [typeDepense, setTypeDepense] = useState(depense?.type_depense || "");
  const [montant, setMontant] = useState(String(depense?.montant ?? ""));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const chargerLots = async () => {
      try {
        setLoadingLots(true);
        const cachedLots = await getCachedData("/lots");
        if (Array.isArray(cachedLots) && cachedLots.length > 0) {
          const lotsUtilisateurCache = cachedLots.filter((item) => item.user_id === user?.id);
          setLots(lot ? [lot, ...lotsUtilisateurCache] : lotsUtilisateurCache);
          setLoadingLots(false);
        }

        const res = await API.get("/lots");
        const data = Array.isArray(res.data) ? res.data : [];
        const lotsUtilisateur = data.filter((item) => item.user_id === user?.id);
        const initialLotExiste = lotsUtilisateur.some(
          (item) => String(getLotId(item)) === String(initialLotId)
        );

        setLots(
          lot && !initialLotExiste ? [lot, ...lotsUtilisateur] : lotsUtilisateur
        );
      } catch (error) {
        console.log("Erreur chargement lots :", error.response?.data || error);
        Alert.alert("Erreur", "Impossible de charger les lots.");
      } finally {
        setLoadingLots(false);
      }
    };

    chargerLots();
  }, [initialLotId, lot, user]);

  const shadowStyle = {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  };

  const inputStyle = {
    backgroundColor: colors.card,
    color: colors.text,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    fontSize: 15,
    marginBottom: 12,
    ...shadowStyle,
  };

  const handleSaveDepense = async () => {
    if (!lotId.trim() || !montant.trim() || !typeDepense.trim()) {
      Alert.alert("Erreur", "Veuillez choisir le lot, le montant et le type de dépense.");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        lot_id: lotId.trim(),
        type_depense: typeDepense.trim(),
        montant: Number(montant),
        date_depense: depense?.date_depense || new Date().toISOString(),
      };

      if (isEditing) {
        await API.put(`/depenses/${depense.id}`, payload);
      } else {
        await API.post("/depenses", payload);
      }

      Alert.alert(
        "Succès",
        isEditing ? "Dépense modifiée avec succès." : "Dépense ajoutée avec succès.",
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.log("Erreur sauvegarde depense :", error.response?.data || error);
      Alert.alert(
        "Erreur",
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Impossible d'enregistrer la dépense."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{
            position: "absolute",
            top: 55,
            left: 25,
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: colors.card,
            justifyContent: "center",
            alignItems: "center",
            zIndex: 999,
            ...shadowStyle,
          }}
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>

        <View
          style={{
            flex: 1,
            paddingHorizontal: 25,
            paddingTop: 115,
            paddingBottom: 120,
          }}
        >
          <Text
            style={{
              fontSize: 26,
              fontWeight: "bold",
              color: colors.text,
              marginBottom: 8,
            }}
          >
            {isEditing ? "Modifier la dépense" : "Ajouter une dépense"}
          </Text>

          <Text style={{ color: colors.muted, fontSize: 14, marginBottom: 22 }}>
            Choisissez le lot concerné, puis ajoutez la dépense.
          </Text>

          <View
            style={{
              ...inputStyle,
              paddingVertical: 0,
              paddingHorizontal: 0,
              justifyContent: "center",
              opacity: loadingLots ? 0.7 : 1,
            }}
          >
            {loadingLots ? (
              <View
                style={{
                  minHeight: 52,
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 16,
                }}
              >
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={{ color: colors.muted, marginLeft: 10 }}>
                  Chargement des lots...
                </Text>
              </View>
            ) : (
              <Picker
                selectedValue={lotId}
                onValueChange={(value) => setLotId(value)}
                style={{ color: colors.text }}
              >
                <Picker.Item label="Sélectionner un lot" value="" />
                {lots.map((item) => {
                  const id = String(getLotId(item));
                  return <Picker.Item key={id} label={getLotLabel(item)} value={id} />;
                })}
              </Picker>
            )}
          </View>

          <TextInput
            placeholder="Type de dépense (Aliments, Vaccins, Transport...)"
            value={typeDepense}
            onChangeText={setTypeDepense}
            placeholderTextColor={colors.muted}
            style={inputStyle}
          />

          <TextInput
            placeholder="Montant (FCFA)"
            value={montant}
            onChangeText={setMontant}
            keyboardType="numeric"
            placeholderTextColor={colors.muted}
            style={inputStyle}
          />

          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 18,
              padding: 18,
              marginTop: 4,
              borderWidth: 1,
              borderColor: colors.border || "rgba(0,0,0,0.05)",
              ...shadowStyle,
            }}
          >
            <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 8 }}>
              Résumé
            </Text>
            <Text style={{ color: colors.warning, fontSize: 26, fontWeight: "bold" }}>
              {montant || 0} FCFA
            </Text>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: "600", marginTop: 6 }}>
              {typeDepense || "Type de dépense"}
            </Text>
            <Text style={{ color: colors.muted, fontSize: 14, marginTop: 8 }}>
              {getLotLabel(lots.find((item) => String(getLotId(item)) === lotId)) ||
                "Aucun lot sélectionné"}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleSaveDepense}
          disabled={loading}
          style={{
            position: "absolute",
            left: 25,
            right: 25,
            bottom: 30,
            backgroundColor: colors.primary,
            paddingVertical: 16,
            borderRadius: 16,
            alignItems: "center",
            justifyContent: "center",
            zIndex: 999,
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.25,
            shadowRadius: 10,
            elevation: 6,
            opacity: loading ? 0.6 : 1,
          }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "bold", fontSize: 16 }}>
            {loading ? "Enregistrement..." : isEditing ? "Modifier la dépense" : "Ajouter la dépense"}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  );
}
