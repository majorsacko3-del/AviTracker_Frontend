import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../context/ThemeContext";

export default function HistoriqueScreen({
  navigation,
}) {
  const { colors } = useTheme();

  const historique = [
    {
      titre: "Achat d'aliments",
      montant: "-75 000 FCFA",
      couleur: colors.warning,
      date: "Aujourd'hui",
    },
    {
      titre: "Vaccination",
      montant: "-25 000 FCFA",
      couleur: colors.warning,
      date: "Aujourd'hui",
    },
    {
      titre: "Vente Lot Chair A",
      montant: "+250 000 FCFA",
      couleur: colors.success,
      date: "Hier",
    },
    {
      titre: "Transport",
      montant: "-15 000 FCFA",
      couleur: colors.warning,
      date: "Hier",
    },
    {
      titre: "Perte Lot Ponte B",
      montant: "-2 volailles",
      couleur: colors.danger,
      date: "Il y a 2 jours",
    },
  ];

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
    >
      {/* Bouton retour fixe */}
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{
          position: "absolute",

          top: 70,
          left: 20,

          width: 50,
          height: 50,

          borderRadius: 25,

          backgroundColor: colors.card,

          justifyContent: "center",
          alignItems: "center",

          zIndex: 100,

          shadowColor: "#000",

          shadowOffset: {
            width: 0,
            height: 3,
          },

          shadowOpacity: 0.08,

          shadowRadius: 8,

          elevation: 6,
        }}
      >
        <Ionicons
          name="arrow-back"
          size={24}
          color={colors.text}
        />
      </TouchableOpacity>

      <ScrollView
        style={{
          flex: 1,
        }}
        contentContainerStyle={{
          padding: 20,
          paddingTop: 140,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text
          style={{
            color: colors.text,
            fontSize: 34,
            fontWeight: "bold",
          }}
        >
          Historique
        </Text>

        <Text
          style={{
            color: colors.muted,
            marginTop: 5,
            marginBottom: 25,
          }}
        >
          Toutes les opérations
        </Text>

        {/* Historique */}
        {historique.map((item, index) => (
          <View
            key={index}
            style={{
              backgroundColor: colors.card,

              borderRadius: 20,

              padding: 20,

              marginBottom: 15,

              shadowColor: "#000",

              shadowOffset: {
                width: 0,
                height: 3,
              },

              shadowOpacity: 0.05,

              shadowRadius: 8,

              elevation: 2,
            }}
          >
            <Text
              style={{
                color: colors.text,
                fontSize: 18,
                fontWeight: "bold",
              }}
            >
              {item.titre}
            </Text>

            <Text
              style={{
                color: item.couleur,
                fontSize: 22,
                fontWeight: "bold",
                marginTop: 8,
              }}
            >
              {item.montant}
            </Text>

            <Text
              style={{
                color: colors.muted,
                marginTop: 10,
              }}
            >
              {item.date}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}