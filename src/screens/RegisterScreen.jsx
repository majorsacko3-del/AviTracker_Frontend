import { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";

import { useTheme } from "../context/ThemeContext";

export default function RegisterScreen({ navigation }) {
  const [password, setPassword] = useState("");

  const { colors } = useTheme();

  const inputStyle = {
    backgroundColor: colors.card,

    borderRadius: 14,

    paddingVertical: 16,

    paddingHorizontal: 18,

    fontSize: 15,

    color: colors.text,

    marginBottom: 18,

    shadowColor: "#000",

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.08,

    shadowRadius: 6,

    elevation: 3,
  };

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 28,
        paddingVertical: 40,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        style={{
          alignItems: "center",
          marginBottom: 45,
        }}
      >
        <Text
          style={{
            color: colors.primary,
            fontSize: 42,
            fontWeight: "800",
            letterSpacing: 1,
          }}
        >
          AviTracker
        </Text>

        <Text
          style={{
            color: colors.muted,
            fontSize: 15,
            marginTop: 8,
          }}
        >
          Créez votre compte
        </Text>
      </View>

      {/* Formulaire */}
      <View>
        {/* Nom */}
        <TextInput
          placeholder="Nom"
          placeholderTextColor={colors.muted}
          style={inputStyle}
        />

        {/* Prénom */}
        <TextInput
          placeholder="Prénom"
          placeholderTextColor={colors.muted}
          style={inputStyle}
        />

        {/* Username */}
        <TextInput
          placeholder="Nom d'utilisateur"
          placeholderTextColor={colors.muted}
          style={inputStyle}
        />

        {/* Téléphone */}
        <TextInput
          placeholder="Téléphone"
          placeholderTextColor={colors.muted}
          keyboardType="phone-pad"
          style={inputStyle}
        />

        {/* Mot de passe */}
        <TextInput
          placeholder="Mot de passe"
          placeholderTextColor={colors.muted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={inputStyle}
        />

        {/* Confirmation dynamique */}
        {password.length > 0 && (
          <TextInput
            placeholder="Confirmer le mot de passe"
            placeholderTextColor={colors.muted}
            secureTextEntry
            style={inputStyle}
          />
        )}

        {/* Bouton inscription */}
        <TouchableOpacity
          onPress={() => navigation.replace("Main")}
          style={{
            backgroundColor: colors.primary,

            paddingVertical: 17,

            borderRadius: 14,

            alignItems: "center",

            marginTop: 5,

            shadowColor: colors.primary,

            shadowOffset: {
              width: 0,
              height: 5,
            },

            shadowOpacity: 0.25,

            shadowRadius: 8,

            elevation: 5,
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 16,
              fontWeight: "700",
            }}
          >
            S'inscrire
          </Text>
        </TouchableOpacity>

        {/* Divider */}
        <Text
          style={{
            color: colors.muted,
            textAlign: "center",
            marginVertical: 30,
            fontSize: 13,
          }}
        >
          - Ou continuez avec -
        </Text>

        {/* Bouton Google */}
        <TouchableOpacity
          style={{
            backgroundColor: colors.card,

            paddingVertical: 17,

            borderRadius: 14,

            alignItems: "center",

            justifyContent: "center",

            flexDirection: "row",

            shadowColor: "#000",

            shadowOffset: {
              width: 0,
              height: 2,
            },

            shadowOpacity: 0.15,

            shadowRadius: 6,

            elevation: 3,
          }}
        >
          {/* Logo Google complet */}
          <Text
            style={{
              fontSize: 24,
              fontWeight: "bold",
            }}
          >
            <Text style={{ color: "#4285F4" }}>G</Text>
            <Text style={{ color: "#EA4335" }}>o</Text>
            <Text style={{ color: "#FBBC05" }}>o</Text>
            <Text style={{ color: "#4285F4" }}>g</Text>
            <Text style={{ color: "#34A853" }}>l</Text>
            <Text style={{ color: "#EA4335" }}>e</Text>
          </Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          marginTop: 35,
        }}
      >
        <Text
          style={{
            color: colors.muted,
            fontSize: 14,
          }}
        >
          Vous avez déjà un compte ?
        </Text>

        <TouchableOpacity
          onPress={() => navigation.replace("Login")}
        >
          <Text
            style={{
              color: colors.primary,
              fontSize: 14,
              fontWeight: "700",
              marginLeft: 5,
            }}
          >
            Se connecter
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}