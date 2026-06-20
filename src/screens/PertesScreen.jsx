import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import { useTheme } from "../context/ThemeContext";

export default function PertesScreen({ navigation }) {
  const { colors } = useTheme();

  const pertes = [
    {
      lot: "Lot Chair A",
      nombre: "5 pertes",
      cause: "Maladie",
      date: "Aujourd'hui",
    },
    {
      lot: "Lot Ponte B",
      nombre: "2 pertes",
      cause: "Accident",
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
          paddingTop: 55,
          paddingBottom: 140,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View
          style={{
            marginBottom: 30,
          }}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: 38,
              fontWeight: "bold",
            }}
          >
            Pertes
          </Text>

          <Text
            style={{
              color: colors.muted,
              marginTop: 5,
              fontSize: 15,
            }}
          >
            Gestion des pertes avicoles
          </Text>
        </View>

        {/* Cards */}
        {pertes.map((item, index) => (
          <TouchableOpacity
            key={index}
            activeOpacity={0.9}
            style={{
              backgroundColor: colors.card,

              borderRadius: 28,

              padding: 24,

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
                    color: colors.danger,
                    marginTop: 12,
                    fontSize: 28,
                    fontWeight: "bold",
                  }}
                >
                  {item.nombre}
                </Text>
              </View>

              {/* Cause */}
              <View
                style={{
                  backgroundColor: `${colors.danger}15`,

                  paddingHorizontal: 14,

                  paddingVertical: 8,

                  borderRadius: 14,
                }}
              >
                <Text
                  style={{
                    color: colors.danger,
                    fontWeight: "bold",
                    fontSize: 14,
                  }}
                >
                  {item.cause}
                </Text>
              </View>
            </View>

            {/* Date */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 20,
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
                  fontSize: 14,
                }}
              >
                {item.date}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Floating Add Button */}
      <TouchableOpacity
        onPress={() => navigation.navigate("AddPerte")}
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