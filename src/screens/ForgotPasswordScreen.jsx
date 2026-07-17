import { useState } from "react";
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

import API from "../services/api";
import { useTheme } from "../context/ThemeContext";

export default function ForgotPasswordScreen({ navigation, route }) {
  const { colors } = useTheme();

  const step = route?.params?.resetToken ? 3 : 1;
  const [channel, setChannel] = useState(route?.params?.channel || "email");
  const [identifier, setIdentifier] = useState(route?.params?.identifier || "");
  const resetToken = route?.params?.resetToken || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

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

  const sendCode = async () => {
    if (!identifier.trim()) {
      Alert.alert("Erreur", "Veuillez saisir votre email ou numero.");
      return;
    }

    try {
      setLoading(true);
      await API.post("/auth/forgot-password", {
        identifier: identifier.trim(),
        channel,
      });

      Alert.alert("Succes", "Code envoye.");
      navigation.navigate("VerificationCode", {
        mode: "resetPassword",
        identifier: identifier.trim(),
        channel,
      });
    } catch (error) {
      Alert.alert(
        "Erreur",
        error.response?.data?.error || "Impossible d'envoyer le code."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!password || !confirmPassword) {
      Alert.alert("Erreur", "Veuillez remplir les deux champs.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Erreur", "Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      setLoading(true);
      await API.post("/auth/reset-password", {
        resetToken,
        password,
      });

      Alert.alert("Succes", "Mot de passe modifie.", [
        {
          text: "OK",
          onPress: () => navigation.replace("Login"),
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Erreur",
        error.response?.data?.error || "Impossible de modifier le mot de passe."
      );
    } finally {
      setLoading(false);
    }
  };

  const action = step === 1 ? sendCode : resetPassword;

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
            flexGrow: 1,
            justifyContent: "center",
            paddingHorizontal: 28,
            paddingVertical: 90,
          }}
          showsVerticalScrollIndicator={false}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: 30,
              fontWeight: "bold",
              marginBottom: 8,
            }}
          >
            Mot de passe oublie
          </Text>

          <Text
            style={{
              color: colors.muted,
              fontSize: 14,
              marginBottom: 25,
            }}
          >
            {step === 1
              ? "Recevez un code de verification."
              : "Choisissez un nouveau mot de passe."}
          </Text>

          {step === 1 && (
            <>
              <View
                style={{
                  flexDirection: "row",
                  backgroundColor: colors.card,
                  borderRadius: 14,
                  padding: 4,
                  marginBottom: 12,
                  ...shadowStyle,
                }}
              >
                {["email", "sms"].map((value) => (
                  <TouchableOpacity
                    key={value}
                    onPress={() => setChannel(value)}
                    style={{
                      flex: 1,
                      paddingVertical: 12,
                      borderRadius: 10,
                      alignItems: "center",
                      backgroundColor:
                        channel === value ? colors.primary : "transparent",
                    }}
                  >
                    <Text
                      style={{
                        color: channel === value ? "#FFFFFF" : colors.text,
                        fontWeight: "700",
                      }}
                    >
                      {value === "email" ? "Email" : "SMS"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TextInput
                placeholder={channel === "email" ? "Email" : "Telephone"}
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                keyboardType={channel === "email" ? "email-address" : "phone-pad"}
                value={identifier}
                onChangeText={setIdentifier}
                style={inputStyle}
              />
            </>
          )}

          {step === 3 && (
            <>
              <TextInput
                placeholder="Nouveau mot de passe"
                placeholderTextColor={colors.muted}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                style={inputStyle}
              />

              <TextInput
                placeholder="Confirmer le mot de passe"
                placeholderTextColor={colors.muted}
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                style={inputStyle}
              />
            </>
          )}

          <TouchableOpacity
            onPress={action}
            disabled={loading}
            style={{
              backgroundColor: colors.primary,
              paddingVertical: 16,
              borderRadius: 14,
              alignItems: "center",
              marginTop: 8,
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
              {loading
                ? "Veuillez patienter..."
                : step === 1
                ? "Envoyer le code"
                : "Modifier le mot de passe"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </TouchableWithoutFeedback>
  );
}
