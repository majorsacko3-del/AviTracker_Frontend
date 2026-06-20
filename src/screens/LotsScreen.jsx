import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";

import { useTheme } from "../context/ThemeContext";
import Ionicons from "@expo/vector-icons/Ionicons";

export default function LotsScreen({ navigation }) {
  const { colors } = useTheme();

  const lots = [
    {
      nom: "Lot Chair A",
      poules: "250 poules",
      statut: "Actif",
      couleur: colors.success,
    },
    {
      nom: "Lot Ponte B",
      poules: "180 poules",
      statut: "Surveillance",
      couleur: colors.warning,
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
          paddingTop: 55,
          paddingBottom: 140,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 30,
          }}
        >
          <View>
            <Text
              style={{
                color: colors.text,
                fontSize: 38,
                fontWeight: "bold",
              }}
            >
              Lots
            </Text>

            <Text
              style={{
                color: colors.muted,
                fontSize: 15,
                marginTop: 5,
              }}
            >
              Gestion des lots avicoles
            </Text>
          </View>
        </View>

        {/* Cards */}
        {lots.map((lot, index) => (
          <TouchableOpacity
            key={index}
            activeOpacity={0.9}
            style={{
              backgroundColor: colors.card,

              borderRadius: 15,

              padding: 25,

              marginBottom: 20,

              shadowColor: "#000",

              shadowOffset: {
                width: 0,
                height: 4,
              },

              shadowOpacity: 0.05,

              shadowRadius: 10,

              elevation: 3,
            }}
          >
            {/* Top */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              {/* Left */}
              <View>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 26,
                    fontWeight: "bold",
                  }}
                >
                  {lot.nom}
                </Text>

                <Text
                  style={{
                    color: colors.muted,
                    marginTop: 10,
                    fontSize: 18,
                  }}
                >
                  {lot.poules}
                </Text>
              </View>

              {/* Badge */}
              <View
                style={{
                  backgroundColor: `${lot.couleur}20`,

                  paddingHorizontal: 12,

                  paddingVertical: 6,

                  borderRadius: 15, 
                }}
              >
                <Text
                  style={{
                    color: lot.couleur,
                    fontWeight: "bold",
                    fontSize: 14,
                  }}
                >
                  {lot.statut}
                </Text>
              </View>
            </View>

            {/* Bottom */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 22,
              }}
            >
              <Ionicons
                name="calendar-outline"
                size={18}
                color={colors.muted}
              />

              <Text
                style={{
                  color: colors.muted,
                  marginLeft: 8,
                  fontSize: 14,
                }}
              >
                Créé récemment
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Floating Add Button */}
      <TouchableOpacity
        onPress={() => navigation.navigate("AddLot")}
        activeOpacity={0.85}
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

          shadowColor: "#000",

          shadowOffset: {
            width: 0,
            height: 5,
          },

          shadowOpacity: 0.15,

          shadowRadius: 8,

          elevation: 6,
        }}
      >
        <Ionicons
          name="add"
          size={42}
          color="#FFFFFF"
        />
      </TouchableOpacity>
    </View>
  );
}