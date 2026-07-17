import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Linking,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";

import { CommonActions } from "@react-navigation/native";

export default function ProfileScreen({ navigation }) {
  const { colors, darkMode, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  const [dateInscription, setDateInscription] = useState(null);

  // On récupère la date de création du compte via GET /api/users/:id
  // (pas renvoyée par la réponse de login, il faut la chercher séparément)
  useEffect(() => {
    const chargerDetailsUser = async () => {
      if (!user?.id) return;

      try {
        const res = await API.get(`/users/${user.id}`);
        if (res.data?.createdAt) {
          setDateInscription(new Date(res.data.createdAt));
        }
      } catch (err) {
        console.log("Erreur chargement profil :", err.response?.data || err);
      }
    };

    chargerDetailsUser();
  }, [user?.id]);

  const nomComplet =
    [user?.prenom, user?.nom].filter(Boolean).join(" ") ||
    user?.username ||
    "Utilisateur";

  const initiale = (user?.username || user?.prenom || user?.nom || "U")
    .charAt(0)
    .toUpperCase();

  const roleLabel =
    user?.role === "admin" ? "Administrateur AviTracker" : "Éleveur AviTracker";

  const handleDeconnexion = async () => {
    await logout();
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "Login" }],
      })
    );
  };

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: colors.background,
        padding: 20,
      }}
      contentContainerStyle={{
        paddingBottom: 120,
        paddingTop: 70,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Retour */}
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{
          width: 50,
          height: 50,

          borderRadius: 25,

          backgroundColor: colors.card,

          justifyContent: "center",
          alignItems: "center",

          marginBottom: 25,

          shadowColor: "#000",

          shadowOffset: {
            width: 0,
            height: 3,
          },

          shadowOpacity: 0.08,

          shadowRadius: 8,

          elevation: 4,
        }}
      >
        <Ionicons
          name="arrow-back"
          size={24}
          color={colors.text}
        />
      </TouchableOpacity>

      {/* Titre */}
      <Text
        style={{
          color: colors.text,
          fontSize: 34,
          fontWeight: "bold",
          marginBottom: 25,
        }}
      >
        Profil
      </Text>

      {/* Carte Profil */}
      <View
        style={{
          backgroundColor: colors.card,

          borderRadius: 30,

          padding: 30,

          alignItems: "center",

          shadowColor: "#000",

          shadowOffset: {
            width: 0,
            height: 4,
          },

          shadowOpacity: 0.08,

          shadowRadius: 12,

          elevation: 4,
        }}
      >
        <View
          style={{
            width: 100,
            height: 100,

            borderRadius: 50,

            backgroundColor: colors.primary,

            justifyContent: "center",
            alignItems: "center",

            marginBottom: 20,
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 36,
              fontWeight: "bold",
            }}
          >
            {initiale}
          </Text>
        </View>

        <Text
          style={{
            color: colors.text,
            fontSize: 26,
            fontWeight: "bold",
          }}
        >
          {nomComplet}
        </Text>

        <Text
          style={{
            color: colors.muted,
            marginTop: 8,
            fontSize: 15,
          }}
        >
          {roleLabel}
        </Text>

        {dateInscription && (
          <Text
            style={{
              color: colors.muted,
              marginTop: 5,
              fontSize: 13,
            }}
          >
            Membre depuis {dateInscription.getFullYear()}
          </Text>
        )}
      </View>

      {/* Paramètres */}
      <View
        style={{
          backgroundColor: colors.card,

          borderRadius: 30,

          padding: 22,

          marginTop: 22,

          shadowColor: "#000",

          shadowOffset: {
            width: 0,
            height: 4,
          },

          shadowOpacity: 0.08,

          shadowRadius: 12,

          elevation: 4,
        }}
      >
        {/* Notifications */}
        <TouchableOpacity
          style={{
            paddingVertical: 15,

            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: 16,
              fontWeight: "500",
            }}
          >
            Notifications
          </Text>

          <Ionicons
            name="notifications-outline"
            size={22}
            color={colors.primary}
          />
        </TouchableOpacity>

        {/* Mode sombre */}
        <View
          style={{
            paddingVertical: 15,

            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: 16,
              fontWeight: "500",
            }}
          >
            Mode sombre
          </Text>

          <Switch
            value={darkMode}
            onValueChange={toggleTheme}
            trackColor={{
              false: "#D1D5DB",
              true: colors.primary,
            }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Déconnexion */}
        <TouchableOpacity
          onPress={handleDeconnexion}
          style={{
            paddingVertical: 15,

            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: colors.danger,
              fontSize: 16,
              fontWeight: "bold",
            }}
          >
            Déconnexion
          </Text>

          <Ionicons
            name="log-out-outline"
            size={22}
            color={colors.danger}
          />
        </TouchableOpacity>
      </View>

      {/* Aide et Conseils */}
      <View
        style={{
          backgroundColor: colors.card,

          borderRadius: 30,

          padding: 22,

          marginTop: 22,

          shadowColor: "#000",

          shadowOffset: {
            width: 0,
            height: 4,
          },

          shadowOpacity: 0.08,

          shadowRadius: 12,

          elevation: 4,
        }}
      >
        <Text
          style={{
            color: colors.text,
            fontSize: 20,
            fontWeight: "bold",
            marginBottom: 10,
          }}
        >
          Aide & Conseils
        </Text>

        <Text
          style={{
            color: colors.muted,
            lineHeight: 22,
          }}
        >
          Consultez des ressources fiables sur
          l'alimentation, la vaccination,
          la prévention des maladies et la gestion
          moderne des élevages avicoles.
        </Text>

        <TouchableOpacity
          onPress={() =>
            Linking.openURL(
              "https://www.fao.org/poultry-production-products/fr/"
            )
          }
          style={{
            marginTop: 18,
          }}
        >
          <Text
            style={{
              color: colors.primary,
              fontWeight: "bold",
              fontSize: 15,
            }}
          >
            Consulter les conseils →
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}