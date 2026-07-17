import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

import API from "../services/api";
import { useTheme } from "../context/ThemeContext";

export default function LoginScreen({ navigation }) {
  const { colors } = useTheme();
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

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

  const handleLogin = async () => {
    if (!identifier.trim() || !password.trim()) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/auth/login/verify", {
        identifier: identifier.trim(),
        password,
      });

      console.log("REPONSE =", response.data);

      if (!response.data.token) {
        Alert.alert(
          "Erreur",
          "Le serveur n'a renvoyé aucun token."
        );
        return;
      }

      await login(response.data);
      const token = await AsyncStorage.getItem("token");
      console.log("TOKEN APRES LOGIN =", token);
      Alert.alert(
  "Succès",
  response.data.message,
  [
    {
      text: "OK",
      onPress: () => navigation.replace("Main"),
    },
  ]
);

    } catch (error) {

      console.log(error.response?.data);

      Alert.alert(
        "Erreur",
        error.response?.data?.error ||
        error.response?.data?.message ||
        "Impossible de se connecter."
      );

    } finally {

      setLoading(false);

    }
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
          Connectez-vous pour continuer
        </Text>
      </View>

      <View>
              <TextInput
          placeholder="Email ou numéro de téléphone"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          keyboardType="default"
          value={identifier}
          onChangeText={setIdentifier}
          style={inputStyle}
        />

        <TextInput
          placeholder="Mot de passe"
          placeholderTextColor={colors.muted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={inputStyle}
        />

        <TouchableOpacity
          onPress={() => navigation.navigate("ForgotPassword")}
          style={{
            alignSelf: "center",
            marginBottom: 18,
          }}
        >
          <Text
            style={{
              color: colors.primary,
              fontSize: 13,
              fontWeight: "500",
            }}
          >
            Mot de passe oublié ?
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleLogin}
          disabled={loading}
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
            opacity: loading ? 0.6 : 1,
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 16,
              fontWeight: "700",
            }}
          >
            {loading ? "Connexion..." : "Se connecter"}
          </Text>
        </TouchableOpacity>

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
          Vous n'avez pas de compte ?
        </Text>

        <TouchableOpacity
          onPress={() => navigation.replace("Register")}
        >
          <Text
            style={{
              color: colors.primary,
              fontSize: 14,
              fontWeight: "700",
              marginLeft: 5,
            }}
          >
            S'inscrire
          </Text>
        </TouchableOpacity>
      </View>
          </ScrollView>
  );
}
