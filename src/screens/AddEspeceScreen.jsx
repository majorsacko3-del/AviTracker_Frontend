
// AddEspeceScreen.jsx
import { useEffect, useState } from "react";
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
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../context/ThemeContext";
import API from "../services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
export default function AddEspeceScreen({ navigation, route }) {
  const { colors } = useTheme();

  const espece = route?.params?.espece;
  const isEditing = !!espece?.id;

  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (espece) {
      setNom(espece.nom_espece || "");
      setDescription(espece.Description || "");
    }
  }, [espece]);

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

  const save = async () => {
    if (!nom.trim()) {
      Alert.alert("Erreur", "Veuillez saisir le nom de l'espèce.");
      return;
    }

    const payload = {
      nom_espece: nom.trim(),
      Description: description.trim(),
    };

    try {
      setLoading(true);

      let savedEspece = espece;

      if (isEditing) {
        const response = await API.put(`/especes/${espece.id}`, payload);
        savedEspece = response.data || espece;
      } else {
        const token = await AsyncStorage.getItem("token");
        console.log("TOKEN =", token);
        const response = await API.post("/especes", payload);
        savedEspece = response.data;
      }

      Alert.alert(
        "Succès",
        isEditing
          ? "Espèce modifiée avec succès."
          : "Espèce créée avec succès.",
        [
          {
            text: "OK",
            onPress: () => {
              const newId =
                savedEspece?.id ??
                savedEspece?._id ??
                savedEspece?.espece?.id ??
                savedEspece?.data?.id;

              if (!isEditing && route?.params?.returnToAddLot) {
                navigation.navigate("AddLot", {
                  selectedEspeceId: newId,
                  refreshEspeces: Date.now(),
                });
                return;
              }

              navigation.goBack();
            },
          },
        ]
      );
    } catch (e) {
      console.log(e.response?.data || e);
      Alert.alert(
        "Erreur",
        e.response?.data?.message || "Impossible d'enregistrer l'espèce."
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
            zIndex: 99,
            ...shadowStyle,
          }}
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>

        <ScrollView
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
            {isEditing ? "Modifier l'espèce" : "Ajouter une espèce"}
          </Text>

          <Text
            style={{
              color: colors.muted,
              marginBottom: 22,
            }}
          >
            Le code est généré automatiquement.
          </Text>

          <TextInput
            value={nom}
            onChangeText={setNom}
            placeholder="Nom de l'espèce"
            placeholderTextColor={colors.muted}
            style={inputStyle}
          />

          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Description"
            placeholderTextColor={colors.muted}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            style={[inputStyle, { height: 120 }]}
          />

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
            <Text style={{ color: colors.muted }}>Résumé</Text>

            <Text
              style={{
                marginTop: 10,
                fontSize: 22,
                color: colors.text,
                fontWeight: "bold",
              }}
            >
              {nom || "Nom de l'espèce"}
            </Text>

            <Text
              style={{
                marginTop: 8,
                color: colors.primary,
                fontWeight: "600",
              }}
            >
              Code automatique
            </Text>

            <Text style={{ marginTop: 10, color: colors.muted }}>
              {description || "Aucune description"}
            </Text>
          </View>
        </ScrollView>

        <TouchableOpacity
          disabled={loading}
          onPress={save}
          style={{
            position: "absolute",
            left: 25,
            right: 25,
            bottom: 30,
            backgroundColor: colors.primary,
            paddingVertical: 16,
            borderRadius: 16,
            alignItems: "center",
            opacity: loading ? 0.6 : 1,
          }}
        >
          <Text
            style={{
              color: "#fff",
              fontWeight: "bold",
              fontSize: 16,
            }}
          >
            {loading
              ? "Enregistrement..."
              : isEditing
              ? "Modifier l'espèce"
              : "Ajouter l'espèce"}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  );
}
