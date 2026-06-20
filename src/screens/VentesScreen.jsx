import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import { useTheme } from "../context/ThemeContext";

export default function VentesScreen({ navigation }) {
  const { colors } = useTheme();

  const ventes = [
    {
      lot: "Lot Chair A",
      quantite: "50 vendus",
      montant: "250 000 FCFA",
      date: "Aujourd'hui",
    },
    {
      lot: "Lot Ponte B",
      quantite: "20 vendus",
      montant: "120 000 FCFA",
      date: "Hier",
    },
  ];

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
    >
      <ScrollView
        style={{
          flex: 1,
          paddingHorizontal: 20,
        }}
        contentContainerStyle={{
          paddingTop: 30,
          paddingBottom: 140,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text
          style={{
            color: colors.text,
            fontSize: 36,
            fontWeight: "bold",
            marginTop: 25,
          }}
        >
          Ventes
        </Text>

        <Text
          style={{
            color: colors.muted,
            marginTop: 5,
            marginBottom: 20,
          }}
        >
          Gestion des ventes avicoles
        </Text>

        {/* Carte CA */}
        <View
          style={{
            backgroundColor: colors.success,
            borderRadius: 15,
            padding: 24,
            marginBottom: 25,

            shadowColor: colors.success,
            shadowOffset: {
              width: 0,
              height: 5,
            },
            shadowOpacity: 0.25,
            shadowRadius: 10,
            elevation: 6,
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 15,
            }}
          >
            Chiffre d'affaires
          </Text>

          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 34,
              fontWeight: "bold",
              marginTop: 10,
            }}
          >
            370 000 FCFA
          </Text>
        </View>

        {/* Bouton statistiques */}
        <TouchableOpacity
          onPress={() =>
            navigation.navigate("Statistiques")
          }
          style={{
            backgroundColor: colors.card,
            borderRadius: 20,
            padding: 18,
            marginBottom: 25,

            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",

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
          <Ionicons
            name="bar-chart"
            size={22}
            color= {colors.text}
          />

          <Text
           style={{
              color: colors.text,
              fontWeight: "bold",
              marginLeft: 10,
              fontSize: 16,
            }}
          >
           Voir les statistiques
          </Text>
        </TouchableOpacity>

        {/* Cartes ventes */}
        {ventes.map((item, index) => (
          <TouchableOpacity
            key={index}
            activeOpacity={0.9}
            style={{
              backgroundColor: colors.card,
              borderRadius: 20,
              padding: 22,
              marginBottom: 18,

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
            {/* Haut */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <View>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 22,
                    fontWeight: "bold",
                  }}
                >
                  {item.lot}
                </Text>

                <Text
                  style={{
                    color: colors.success,
                    fontSize: 26,
                    fontWeight: "bold",
                    marginTop: 12,
                  }}
                >
                  {item.montant}
                </Text>
              </View>

              <View
                style={{
                  backgroundColor: `${colors.success}15`,
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 14,
                }}
              >
                <Text
                  style={{
                    color: colors.success,
                    fontWeight: "bold",
                    fontSize: 14,
                  }}
                >
                  {item.quantite}
                </Text>
              </View>
            </View>

            {/* Date */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 18,
              }}
            >
              <Ionicons
                name="time-outline"
                size={18}
                color={colors.muted}
              />

              <Text
                style={{
                  color: colors.muted,
                  marginLeft: 8,
                }}
              >
                {item.date}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Bouton Ajouter */}
      <TouchableOpacity
        onPress={() =>
          navigation.navigate("AddVente")
        }
        style={{
          position: "absolute",

          bottom: 95,
          right: 25,

          width: 72,
          height: 72,

          borderRadius: 15,

          backgroundColor: colors.primary,

          justifyContent: "center",
          alignItems: "center",

          shadowColor: colors.primary,

          shadowOffset: {
            width: 0,
            height: 5,
          },

          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <Ionicons
          name="add"
          size={40}
          color="#FFFFFF"
        />
      </TouchableOpacity>
    </View>
  );
}