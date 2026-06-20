import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../context/ThemeContext";

export default function DashboardScreen({
  navigation,
}) {
  const { colors } = useTheme();

  const activites = [
    "Achat d'aliments — 75 000 FCFA",
    "Vaccination — 25 000 FCFA",
    "Transport — 15 000 FCFA",
    "Vente Lot Chair A — 250 000 FCFA",
    "Perte Lot Ponte B — 2 volailles",
  ];

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
      contentContainerStyle={{
        padding: 20,
        paddingTop: 30,
        paddingBottom: 120,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Welcome */}
      <Text
        style={{
          color: colors.text,
          fontSize: 32,
          fontWeight: "bold",
          marginTop: 30,
        }}
      >
        Bonjour Major !
      </Text>

      <Text
        style={{
          color: colors.muted,
          marginTop: 5,
          marginBottom: 25,
          fontSize: 15,
        }}
      >
        Bienvenue sur AviTracker
      </Text>

      {/* Carte principale */}
      <View
        style={{
          backgroundColor: colors.primary,
          borderRadius: 20,
          padding: 28,
          marginBottom: 25,

          shadowColor: colors.primary,
          shadowOffset: {
            width: 0,
            height: 8,
          },
          shadowOpacity: 0.25,
          shadowRadius: 15,
          elevation: 8,
        }}
      >
        <Text
          style={{
            color: "#FFF",
            fontSize: 15,
            opacity: 0.9,
          }}
        >
          Revenus Totaux
        </Text>

        <Text
          style={{
            color: "#FFF",
            fontSize: 38,
            fontWeight: "bold",
            marginTop: 10,
          }}
        >
          450 000 FCFA
        </Text>

        <View
          style={{
            marginTop: 20,
            alignSelf: "flex-start",
            backgroundColor: "rgba(255,255,255,0.2)",
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 20,
          }}
        >
          <Text
            style={{
              color: "#FFF",
              fontWeight: "600",
            }}
          >
            +12% ce mois
          </Text>
        </View>
      </View>

      {/* Statistiques */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          flexWrap: "wrap",
        }}
      >
        {/* Lots */}
        <TouchableOpacity
          onPress={() => navigation.navigate("Lots")}
          style={cardStyle(colors)}
        >
          <Ionicons
            name="layers"
            size={28}
            color={colors.primary}
          />

          <Text style={titleStyle(colors)}>
            Lots actifs
          </Text>

          <Text style={valueStyle(colors)}>
            12
          </Text>
        </TouchableOpacity>

        {/* Pertes */}
        <TouchableOpacity
          onPress={() => navigation.navigate("Pertes")}
          style={cardStyle(colors)}
        >
          <Ionicons
            name="warning"
            size={28}
            color={colors.danger}
          />

          <Text style={titleStyle(colors)}>
            Pertes
          </Text>

          <Text
            style={{
              color: colors.danger,
              fontSize: 30,
              fontWeight: "bold",
              marginTop: 8,
            }}
          >
            7
          </Text>
        </TouchableOpacity>

        {/* Dépenses */}
        <TouchableOpacity
          onPress={() => navigation.navigate("Dépenses")}
          style={cardStyle(colors)}
        >
          <Ionicons
            name="wallet"
            size={28}
            color={colors.warning}
          />

          <Text style={titleStyle(colors)}>
            Dépenses
          </Text>

          <Text
            style={{
              color: colors.warning,
              fontSize: 26,
              fontWeight: "bold",
              marginTop: 8,
            }}
          >
            100K
          </Text>
        </TouchableOpacity>

        {/* Bénéfices */}
        <TouchableOpacity
          onPress={() =>
            navigation.navigate("Statistiques")
          }
          style={cardStyle(colors)}
        >
          <Ionicons
            name="cash"
            size={28}
            color={colors.success}
          />

          <Text style={titleStyle(colors)}>
            Bénéfices
          </Text>

          <Text
            style={{
              color: colors.success,
              fontSize: 26,
              fontWeight: "bold",
              marginTop: 8,
            }}
          >
            350K
          </Text>
        </TouchableOpacity>
      </View>

      {/* Activité récente */}
      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 20,
          padding: 22,
          marginTop: 25,

          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: 0.08,
          shadowRadius: 10,
          elevation: 4,
        }}
      >
        <Text
          style={{
            color: colors.text,
            fontSize: 20,
            fontWeight: "bold",
            marginBottom: 20,
          }}
        >
          Activité récente
        </Text>

        {activites.map((item, index) => (
          <Text
            key={index}
            style={{
              color: colors.muted,
              marginBottom: 12,
            }}
          >
            • {item}
          </Text>
        ))}

        <TouchableOpacity
          onPress={() =>
            navigation.navigate("Historique")
          }
          style={{
            marginTop: 10,
            alignSelf: "flex-end",
          }}
        >
          <Text
            style={{
              color: colors.primary,
              fontWeight: "bold",
            }}
          >
            Voir l'historique →
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const cardStyle = (colors) => ({
  backgroundColor: colors.card,

  width: "48%",

  borderRadius: 22,

  padding: 20,

  marginBottom: 18,

  shadowColor: "#000",

  shadowOffset: {
    width: 0,
    height: 4,
  },

  shadowOpacity: 0.08,

  shadowRadius: 12,

  elevation: 4,
});

const titleStyle = (colors) => ({
  color: colors.muted,
  marginTop: 12,
});

const valueStyle = (colors) => ({
  color: colors.text,
  fontSize: 30,
  fontWeight: "bold",
  marginTop: 8,
});