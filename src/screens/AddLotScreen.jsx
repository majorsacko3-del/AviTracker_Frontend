import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Keyboard,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { Picker } from "@react-native-picker/picker";

import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import Ionicons from "@expo/vector-icons/Ionicons";

import { useTheme } from "../context/ThemeContext";
import API from "../services/api";
import { getCachedData } from "../services/offlineManager";

const ADD_NEW_ESPECE_VALUE = "__add_new_espece__";

const getLotId = (lot) => lot?.id ?? lot?._id ?? lot?.lot_id;
const getEspeceId = (lot) => lot?.espece_id ?? lot?.espece?.id ?? lot?.Espece?.id;
const getLotCode = (lot) => lot?.code_lot || "Code généré automatiquement";

const formatDate = (date) => date.toISOString().split("T")[0];

export default function AddLotScreen({ navigation, route }) {
  const { colors, darkMode } = useTheme();
  const lot = route?.params?.lot;
  const lotId = getLotId(lot);
  const isEditing = !!lotId;

  const [especes, setEspeces] = useState([]);
  const [especeId, setEspeceId] = useState("");
  const [quantite, setQuantite] = useState("");
  const [dateArrivee, setDateArrivee] = useState(new Date());
  const [prixAchatUnitaire, setPrixAchatUnitaire] = useState("");
  const [dateSortiePrevue, setDateSortiePrevue] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDateSortiePicker, setShowDateSortiePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const chargerEspeces = useCallback(async (selectedId) => {
    try {
      const cached = await getCachedData("/especes");
      if (Array.isArray(cached) && cached.length > 0) {
        setEspeces(cached);
      }

      const res = await API.get("/especes");
      setEspeces(Array.isArray(res.data) ? res.data : []);

      if (selectedId) {
        setEspeceId(String(selectedId));
      }
    } catch (err) {
      console.log(err);
    }
  }, []);

  useEffect(() => {
    chargerEspeces(route?.params?.selectedEspeceId);
  }, [chargerEspeces, route?.params?.refreshEspeces, route?.params?.selectedEspeceId]);

  useEffect(() => {
    if (!lot) {
      return;
    }

    setEspeceId(String(getEspeceId(lot) || ""));
    setQuantite(String(lot.quantite_initiale ?? lot.quantite ?? ""));
    setPrixAchatUnitaire(String(lot.prix_achat_unitaire ?? ""));
    setDateArrivee(lot.date_arrivee ? new Date(lot.date_arrivee) : new Date());
    setDateSortiePrevue(
      lot.date_sortie_prevue ? new Date(lot.date_sortie_prevue) : new Date()
    );
  }, [lot]);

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

  const onChangeDate = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) setDateArrivee(selectedDate);
  };

  const onChangeDateSortie = (event, selectedDate) => {
    setShowDateSortiePicker(false);
    if (selectedDate) setDateSortiePrevue(selectedDate);
  };

  const handleEspeceChange = (value) => {
    if (value === ADD_NEW_ESPECE_VALUE) {
      navigation.navigate("AddEspece", { returnToAddLot: true });
      return;
    }

    setEspeceId(String(value));
  };

  const handleSaveLot = async () => {
    if (
      !especeId.trim() ||
      !quantite.trim() ||
      !prixAchatUnitaire.trim() ||
      !dateArrivee ||
      !dateSortiePrevue
    ) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }

    const payload = {
      espece_id: especeId.trim(),
      quantite_initiale: Number(quantite),
      prix_achat_unitaire: Number(prixAchatUnitaire),
      date_arrivee: formatDate(dateArrivee),
      date_sortie_prevue: formatDate(dateSortiePrevue),
    };

    try {
      setLoading(true);

      if (isEditing) {
        await API.put(`/lots/${lotId}`, payload);
      } else {
        const user = JSON.parse(await AsyncStorage.getItem("user"));
        await API.post("/lots", { ...payload, user_id: user?.id });
      }

      Alert.alert(
        "Succès",
        isEditing ? "Lot modifié avec succès." : "Lot créé avec succès.",
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.log("Erreur sauvegarde lot :", error.response?.data || error);
      Alert.alert(
        "Erreur",
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Impossible d'enregistrer le lot."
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

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 25,
            paddingTop: 115,
            paddingBottom: 130,
          }}
          showsVerticalScrollIndicator={false}
        >
          <Text
            style={{
              fontSize: 26,
              fontWeight: "bold",
              color: colors.text,
              marginBottom: 8,
            }}
          >
            {isEditing ? "Modifier le lot" : "Ajouter un lot"}
          </Text>

          <Text style={{ color: colors.muted, fontSize: 14, marginBottom: 22 }}>
            {isEditing ? getLotCode(lot) : "Le code du lot sera généré par le serveur."}
          </Text>

          <View style={{ ...inputStyle, padding: 0, justifyContent: "center" }}>
            <Picker
              selectedValue={especeId}
              onValueChange={handleEspeceChange}
              dropdownIconColor={colors.text}
              style={{ color: colors.text }}
            >
              <Picker.Item label="Sélectionner une espèce" value="" />

              {especes.map((espece) => (
                <Picker.Item
                  key={espece.id}
                  label={espece.nom_espece}
                  value={String(espece.id)}
                />
              ))}

              <Picker.Item
                label="➕ Ajouter une nouvelle race"
                value={ADD_NEW_ESPECE_VALUE}
              />
            </Picker>
          </View>

          <TextInput
            placeholder="Quantité initiale"
            placeholderTextColor={colors.muted}
            keyboardType="numeric"
            value={quantite}
            onChangeText={setQuantite}
            style={inputStyle}
          />

          <TextInput
            placeholder="Prix d'achat unitaire"
            placeholderTextColor={colors.muted}
            keyboardType="numeric"
            value={prixAchatUnitaire}
            onChangeText={setPrixAchatUnitaire}
            style={inputStyle}
          />

          <TouchableOpacity onPress={() => setShowDatePicker(true)} style={inputStyle}>
            <Text style={{ color: colors.text, fontSize: 16 }}>
              {formatDate(dateArrivee)}
            </Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={dateArrivee}
              mode="date"
              display="default"
              themeVariant={darkMode ? "dark" : "light"}
              textColor={colors.text}
              onChange={onChangeDate}
            />
          )}

          <TouchableOpacity onPress={() => setShowDateSortiePicker(true)} style={inputStyle}>
            <Text style={{ color: colors.text, fontSize: 16 }}>
              Sortie prévue : {formatDate(dateSortiePrevue)}
            </Text>
          </TouchableOpacity>

          {showDateSortiePicker && (
            <DateTimePicker
              value={dateSortiePrevue}
              mode="date"
              display="default"
              themeVariant={darkMode ? "dark" : "light"}
              textColor={colors.text}
              onChange={onChangeDateSortie}
            />
          )}

          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 18,
              padding: 18,
              marginTop: 10,
              borderWidth: 1,
              borderColor: colors.border || "#eee",
              ...shadowStyle,
            }}
          >
            <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 8 }}>
              Résumé
            </Text>
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: "bold" }}>
              {isEditing ? getLotCode(lot) : "Code automatique"}
            </Text>
            <Text style={{ color: colors.primary, fontSize: 26, fontWeight: "bold", marginTop: 8 }}>
              {quantite || 0} volailles
            </Text>
            <Text style={{ color: colors.muted, marginTop: 10 }}>
              Espèce : {especes.find((item) => String(item.id) === especeId)?.nom_espece || "--"}
            </Text>
            <Text style={{ color: colors.muted, marginTop: 5 }}>
              Arrivée : {formatDate(dateArrivee)}
            </Text>
            <Text style={{ color: colors.muted, marginTop: 5 }}>
              Prix achat : {prixAchatUnitaire || 0} FCFA / volaille
            </Text>
            <Text style={{ color: colors.muted, marginTop: 5 }}>
              Sortie prévue : {formatDate(dateSortiePrevue)}
            </Text>
          </View>
        </ScrollView>

        <TouchableOpacity
          onPress={handleSaveLot}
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
            {loading ? "Enregistrement..." : isEditing ? "Modifier le lot" : "Ajouter le lot"}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  );
}
