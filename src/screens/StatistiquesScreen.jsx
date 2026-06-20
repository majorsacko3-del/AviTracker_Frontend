import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../context/ThemeContext";

export default function StatistiquesScreen({
  navigation,
}) {
  const { colors } = useTheme();

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
      contentContainerStyle={{
        padding: 20,
        paddingTop: 70,
        paddingBottom: 120,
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

      {/* Header */}
      <Text
        style={{
          color: colors.text,
          fontSize: 34,
          fontWeight: "bold",
        }}
      >
        Statistiques
      </Text>

      <Text
        style={{
          color: colors.muted,
          marginTop: 5,
          marginBottom: 25,
        }}
      >
        Analyse des performances
      </Text>

      {/* Résumé */}
      <View
        style={{
          backgroundColor: colors.primary,
          borderRadius: 30,
          padding: 25,
          marginBottom: 25,
          shadowColor: colors.primary,
          shadowOffset: {
            width: 0,
            height: 6,
          },
          shadowOpacity: 0.2,
          shadowRadius: 10,
          elevation: 5,
        }}
      >
        <Text
          style={{
            color: "#FFF",
            fontSize: 15,
          }}
        >
          Bénéfice net
        </Text>

        <Text
          style={{
            color: "#FFF",
            fontSize: 38,
            fontWeight: "bold",
            marginTop: 10,
          }}
        >
          255 000 FCFA
        </Text>
      </View>

      {/* Cartes */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          flexWrap: "wrap",
        }}
      >
        {/* Ventes */}
        <TouchableOpacity
          onPress={() =>
            navigation.navigate("Main", {
              screen: "Ventes",
            })
          }
          style={cardStyle(colors)}
        >
          <Ionicons
            name="cart"
            size={28}
            color={colors.success}
          />

          <Text style={labelStyle(colors)}>
            Ventes
          </Text>

          <Text
            style={{
              color: colors.success,
              fontSize: 24,
              fontWeight: "bold",
            }}
          >
            370K
          </Text>
        </TouchableOpacity>

        {/* Dépenses */}
        <TouchableOpacity
          onPress={() =>
            navigation.navigate("Main", {
              screen: "Dépenses",
            })
          }
          style={cardStyle(colors)}
        >
          <Ionicons
            name="wallet"
            size={28}
            color={colors.warning}
          />

          <Text style={labelStyle(colors)}>
            Dépenses
          </Text>

          <Text
            style={{
              color: colors.warning,
              fontSize: 24,
              fontWeight: "bold",
            }}
          >
            115K
          </Text>
        </TouchableOpacity>

        {/* Profit */}
        <TouchableOpacity
          onPress={() =>
            navigation.navigate("Main", {
              screen: "Dashboard",
            })
          }
          style={cardStyle(colors)}
        >
          <Ionicons
            name="cash"
            size={28}
            color={colors.primary}
          />

          <Text style={labelStyle(colors)}>
            Profit
          </Text>

          <Text
            style={{
              color: colors.primary,
              fontSize: 24,
              fontWeight: "bold",
            }}
          >
            255K
          </Text>
        </TouchableOpacity>

        {/* Pertes */}
        <TouchableOpacity
          onPress={() =>
            navigation.navigate("Main", {
              screen: "Pertes",
            })
          }
          style={cardStyle(colors)}
        >
          <Ionicons
            name="warning"
            size={28}
            color={colors.danger}
          />

          <Text style={labelStyle(colors)}>
            Pertes
          </Text>

          <Text
            style={{
              color: colors.danger,
              fontSize: 24,
              fontWeight: "bold",
            }}
          >
            7
          </Text>
        </TouchableOpacity>
      </View>

      {/* Graphique simplifié */}
      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 30,
          padding: 24,
          marginTop: 25,
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: 0.08,
          shadowRadius: 10,
          elevation: 3,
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
          Répartition
        </Text>

        <Text style={labelStyle(colors)}>
          Ventes
        </Text>

        <View
          style={{
            height: 12,
            backgroundColor: "#E5E7EB",
            borderRadius: 20,
            marginTop: 8,
            marginBottom: 15,
          }}
        >
          <View
            style={{
              width: "90%",
              height: 12,
              borderRadius: 20,
              backgroundColor: colors.success,
            }}
          />
        </View>

        <Text style={labelStyle(colors)}>
          Dépenses
        </Text>

        <View
          style={{
            height: 12,
            backgroundColor: "#E5E7EB",
            borderRadius: 20,
            marginTop: 8,
            marginBottom: 15,
          }}
        >
          <View
            style={{
              width: "45%",
              height: 12,
              borderRadius: 20,
              backgroundColor: colors.warning,
            }}
          />
        </View>

        <Text style={labelStyle(colors)}>
          Pertes
        </Text>

        <View
          style={{
            height: 12,
            backgroundColor: "#E5E7EB",
            borderRadius: 20,
            marginTop: 8,
          }}
        >
          <View
            style={{
              width: "12%",
              height: 12,
              borderRadius: 20,
              backgroundColor: colors.danger,
            }}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const cardStyle = (colors) => ({
  backgroundColor: colors.card,
  width: "48%",
  borderRadius: 25,
  padding: 20,
  marginBottom: 15,
  shadowColor: "#000",
  shadowOffset: {
    width: 0,
    height: 4,
  },
  shadowOpacity: 0.08,
  shadowRadius: 10,
  elevation: 3,
});

const labelStyle = (colors) => ({
  color: colors.muted,
  marginTop: 10,
  marginBottom: 5,
});