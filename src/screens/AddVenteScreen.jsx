import { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";

import { useTheme } from "../context/ThemeContext";
import Ionicons from "@expo/vector-icons/Ionicons";

export default function AddVenteScreen({ navigation }) {
  const { colors } = useTheme();

  const [lotId, setLotId] = useState("");
  const [prix, setPrix] = useState("");
  const [quantite, setQuantite] = useState("");

  const montant =
    Number(prix || 0) * Number(quantite || 0);

  const shadowStyle = {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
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

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
        }}
      >
        {/* Back Button */}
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
          <Ionicons
            name="arrow-back"
            size={22}
            color={colors.text}
          />
        </TouchableOpacity>

        <View
          style={{
            flex: 1,
            paddingHorizontal: 25,
            paddingTop: 115,
            paddingBottom: 120,
          }}
        >
          {/* Header */}
          <Text
            style={{
              fontSize: 26,
              fontWeight: "bold",
              color: colors.text,
              marginBottom: 22,
            }}
          >
            Ajouter une vente
          </Text>

          {/* Lot */}
          <TextInput
            placeholder="Lot (Ex : 12)"
            placeholderTextColor={colors.muted}
            value={lotId}
            onChangeText={setLotId}
            keyboardType="numeric"
            style={inputStyle}
          />

          {/* Prix */}
          <TextInput
            placeholder="Prix unitaire (FCFA)"
            placeholderTextColor={colors.muted}
            value={prix}
            onChangeText={setPrix}
            keyboardType="numeric"
            style={inputStyle}
          />

          {/* Quantité */}
          <TextInput
            placeholder="Quantité vendue"
            placeholderTextColor={colors.muted}
            value={quantite}
            onChangeText={setQuantite}
            keyboardType="numeric"
            style={inputStyle}
          />

          {/* Résumé */}
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 18,
              padding: 18,
              marginTop: 4,
              borderWidth: 1,
              borderColor:
                colors.border || "rgba(0,0,0,0.05)",
              ...shadowStyle,
            }}
          >
            <Text
              style={{
                color: colors.muted,
                fontSize: 13,
                marginBottom: 8,
              }}
            >
              Résumé
            </Text>

            <Text
              style={{
                color: colors.success,
                fontSize: 28,
                fontWeight: "bold",
              }}
            >
              {montant.toLocaleString()} FCFA
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 12,
              }}
            >
              <View
                style={{
                  backgroundColor: `${colors.primary}20`,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 999,
                  marginRight: 8,
                }}
              >
                <Text
                  style={{
                    color: colors.primary,
                    fontSize: 12,
                    fontWeight: "600",
                  }}
                >
                  Lot #{lotId || "--"}
                </Text>
              </View>

              <View
                style={{
                  backgroundColor: `${colors.success}20`,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 999,
                }}
              >
                <Text
                  style={{
                    color: colors.success,
                    fontSize: 12,
                    fontWeight: "600",
                  }}
                >
                  {quantite || 0} vendues
                </Text>
              </View>
            </View>

            <Text
              style={{
                color: colors.muted,
                fontSize: 12,
                marginTop: 12,
              }}
            >
              Prix unitaire : {prix || 0} FCFA
            </Text>
          </View>
        </View>

        {/* Button */}
        <TouchableOpacity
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
            shadowOffset: {
              width: 0,
              height: 6,
            },
            shadowOpacity: 0.25,
            shadowRadius: 10,
            elevation: 6,
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontWeight: "bold",
              fontSize: 16,
            }}
          >
            Ajouter la vente
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  );
}