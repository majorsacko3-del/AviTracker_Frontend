import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";

import API from "../services/api";
import { useTheme } from "../context/ThemeContext";

export default function RegisterScreen({ navigation }) {
  const { colors } = useTheme();

  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [username, setUsername] = useState("");
  const [tel, setTel] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // sms ou email
  const [channel, setChannel] = useState("sms");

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

  const startRegistration = async () => {

    if (
      !nom ||
      !prenom ||
      !username ||
      !tel ||
      !password
    ) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs obligatoires.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Erreur", "Les mots de passe ne correspondent pas.");
      return;
    }

    try {

      setLoading(true);

      const response = await API.post(
        "/auth/startRegistration",
        {
          tel,
          email,
          username,
          channel,
        }
      );

      Alert.alert(
        "Code envoyé",
        response.data.message
      );

      navigation.navigate(
        "VerificationCode",
        {
          nom,
          prenom,
          username,
          tel,
          email,
          password,
          channel,
        }
      );

   } catch (error) {

  console.log("========== ERREUR ==========");
  console.log("Message :", error.message);
  console.log("Status :", error.response?.status);
  console.log("Data :", error.response?.data);
  console.log("Headers :", error.response?.headers);
  console.log("Config :", error.config);
  console.log("============================");

  Alert.alert(
    "Erreur",
    error.response?.data?.error ||
    error.response?.data?.message ||
    error.message ||
    "Impossible d'envoyer le code."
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
          Créez votre compte
        </Text>
      </View>

      <View>

        <TextInput
          placeholder="Nom"
          placeholderTextColor={colors.muted}
          value={nom}
          onChangeText={setNom}
          style={inputStyle}
        />

        <TextInput
          placeholder="Prénom"
          placeholderTextColor={colors.muted}
          value={prenom}
          onChangeText={setPrenom}
          style={inputStyle}
        />

        <TextInput
          placeholder="Nom d'utilisateur"
          placeholderTextColor={colors.muted}
          value={username}
          onChangeText={setUsername}
          style={inputStyle}
        />

        <TextInput
          placeholder="Téléphone"
          keyboardType="phone-pad"
          placeholderTextColor={colors.muted}
          value={tel}
          onChangeText={setTel}
          style={inputStyle}
        />

        <TextInput
          placeholder="Email (optionnel)"
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor={colors.muted}
          value={email}
          onChangeText={setEmail}
          style={inputStyle}
        />

        <TextInput
          placeholder="Mot de passe"
          secureTextEntry
          placeholderTextColor={colors.muted}
          value={password}
          onChangeText={setPassword}
          style={inputStyle}
        />

        <TextInput
          placeholder="Confirmer le mot de passe"
          secureTextEntry
          placeholderTextColor={colors.muted}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          style={inputStyle}
        />

        <Text
          style={{
            color: colors.text,
            marginBottom: 10,
            fontWeight: "600",
          }}
        >
          Recevoir le code par
        </Text>

        <View
          style={{
            flexDirection: "row",
            marginBottom: 20,
          }}
        >
          <TouchableOpacity
            onPress={() => setChannel("sms")}
            style={{
              flex: 1,
              backgroundColor:
                channel === "sms"
                  ? colors.primary
                  : colors.card,
              padding: 15,
              borderRadius: 10,
              marginRight: 10,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color:
                  channel === "sms"
                    ? "#fff"
                    : colors.text,
              }}
            >
              SMS
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setChannel("email")}
            style={{
              flex: 1,
              backgroundColor:
                channel === "email"
                  ? colors.primary
                  : colors.card,
              padding: 15,
              borderRadius: 10,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color:
                  channel === "email"
                    ? "#fff"
                    : colors.text,
              }}
            >
              Email
            </Text>
          </TouchableOpacity>
        </View>
                <TouchableOpacity
          onPress={startRegistration}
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
            {loading ? "Envoi du code..." : "Continuer"}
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