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
import { formatFCFA } from "../utils/helpers";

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

export default function AddPerteScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const lot = route?.params?.lot;
  const perte = route?.params?.perte;
  const isEditing = !!perte?.id;
  const initialLotId = route?.params?.lotId ?? perte?.lot_id ?? getLotId(lot) ?? "";

  const [lotId, setLotId] = useState(String(initialLotId));
  const [lots, setLots] = useState(lot ? [lot] : []);
  const [loadingLots, setLoadingLots] = useState(true);
  const [quantite, setQuantite] = useState(String(perte?.quantite ?? ""));
  const [cause, setCause] = useState(perte?.cause || "");
  const [loading, setLoading] = useState(false);
  const [resume, setResume] = useState(null);
  const [chargementResume, setChargementResume] = useState(false);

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
      } catch (err) {
        console.log("Erreur chargement lots :", err.response?.data || err);
        Alert.alert("Erreur", "Impossible de charger les lots.");
      } finally {
        setLoadingLots(false);
      }
    };

    chargerLots();
  }, [initialLotId, lot, user]);

  useEffect(() => {
    const chargerResume = async () => {
      if (!lotId.trim()) {
        setResume(null);
        return;
      }

      try {
        setChargementResume(true);
        const res = await API.get(`/lots/${lotId.trim()}/summary`);
        setResume(res.data);
      } catch (err) {
        console.log("Erreur chargement résumé lot :", err.response?.data || err);
        setResume(null);
      } finally {
        setChargementResume(false);
      }
    };

    chargerResume();
  }, [lotId]);

  const coutMoyen = resume?.cout_moyen_par_volaille || 0;
  const montantEstime = coutMoyen * Number(quantite || 0);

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

  const handleSavePerte = async () => {
    if (!lotId.trim() || !quantite.trim() || !cause.trim()) {
      Alert.alert("Erreur", "Veuillez choisir le lot, la quantité et la cause.");
      return;
    }

    if (!isEditing && resume && Number(quantite) > resume.quantite_restante) {
      Alert.alert(
        "Erreur",
        `Quantité trop élevée : il ne reste que ${resume.quantite_restante} volailles sur ce lot.`
      );
      return;
    }

    try {
      setLoading(true);
      const payload = {
        lot_id: lotId.trim(),
        quantite: Number(quantite),
        cause: cause.trim(),
        date_perte: perte?.date_perte || new Date().toISOString(),
      };

      if (isEditing) {
        await API.put(`/pertes/${perte.id}`, payload);
      } else {
        await API.post("/pertes", payload);
      }

      Alert.alert(
        "Succès",
        isEditing ? "Perte modifiée avec succès." : "Perte ajoutée avec succès.",
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.log("Erreur sauvegarde perte :", error.response?.data || error);
      Alert.alert(
        "Erreur",
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Impossible d'enregistrer la perte."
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
            {isEditing ? "Modifier la perte" : "Ajouter une perte"}
          </Text>

          <Text style={{ color: colors.muted, fontSize: 14, marginBottom: 22 }}>
            Choisissez le lot concerné, puis ajoutez la perte.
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
            placeholder="Quantité perdue"
            placeholderTextColor={colors.muted}
            value={quantite}
            onChangeText={setQuantite}
            keyboardType="numeric"
            style={inputStyle}
          />

          <TextInput
            placeholder="Cause (maladie, accident...)"
            placeholderTextColor={colors.muted}
            value={cause}
            onChangeText={setCause}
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

            {chargementResume && <ActivityIndicator size="small" color={colors.primary} />}

            {!chargementResume && resume && (
              <>
                <Text style={{ color: colors.danger, fontSize: 28, fontWeight: "bold" }}>
                  {quantite || 0} volailles
                </Text>
                <Text style={{ color: colors.muted, fontSize: 12, marginTop: 12 }}>
                  {cause || "Cause"}
                </Text>
                <Text style={{ color: colors.muted, fontSize: 12, marginTop: 6 }}>
                  Valeur estimée : {formatFCFA(montantEstime)}
                </Text>
                <Text style={{ color: colors.muted, fontSize: 12, marginTop: 6 }}>
                  Stock restant sur ce lot : {resume.quantite_restante} volailles
                </Text>
              </>
            )}

            {!chargementResume && !resume && (
              <Text style={{ color: colors.muted, fontSize: 13 }}>
                Sélectionne un lot pour voir le résumé.
              </Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          onPress={handleSavePerte}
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
            {loading ? "Enregistrement..." : isEditing ? "Modifier la perte" : "Ajouter la perte"}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  );
}
