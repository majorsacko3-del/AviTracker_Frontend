import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";

import { useTheme } from "../context/ThemeContext";
import Ionicons from "@expo/vector-icons/Ionicons";

export default function DepensesScreen({ navigation }) {
  const { colors } = useTheme();

  const depenses = [
    {
      titre: "Aliments",
      montant: "75 000 FCFA",
      type: "Nourriture",
      couleur: colors.warning,
      icon: "restaurant",
    },
    {
      titre: "Vaccins",
      montant: "25 000 FCFA",
      type: "Santé",
      couleur: colors.success,
      icon: "medkit",
    },
    {
      titre: "Transport",
      montant: "15 000 FCFA",
      type: "Logistique",
      couleur: colors.primary,
      icon: "car",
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
          Dépenses
        </Text>

        <Text
          style={{
            color: colors.muted,
            marginTop: 5,
            marginBottom: 20,
          }}
        >
          Gestion financière de l'élevage
        </Text>

        {/* Carte Résumé */}
        <View
          style={{
            backgroundColor: colors.warning,
            borderRadius: 15,
            padding: 24,
            marginBottom: 25,

            shadowColor: colors.warning,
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
            Dépenses totales
          </Text>

          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 34,
              fontWeight: "bold",
              marginTop: 10,
            }}
          >
            115 000 FCFA
          </Text>
        </View>

        {/* Bouton Statistiques */}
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
            color={colors.text}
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

        {/* Dépenses */}
        {depenses.map((item, index) => (
          <TouchableOpacity
            key={index}
            activeOpacity={0.9}
            style={{
              backgroundColor: colors.card,

              borderRadius: 20,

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
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <View>
                <Ionicons
                  name={item.icon}
                  size={24}
                  color={item.couleur}
                />

                <Text
                  style={{
                    color: colors.text,
                    fontSize: 22,
                    fontWeight: "bold",
                    marginTop: 10,
                  }}
                >
                  {item.titre}
                </Text>

                <Text
                  style={{
                    color: item.couleur,
                    fontSize: 24,
                    fontWeight: "bold",
                    marginTop: 10,
                  }}
                >
                  {item.montant}
                </Text>
              </View>

              <View
                style={{
                  backgroundColor: `${item.couleur}20`,

                  paddingHorizontal: 12,

                  paddingVertical: 6,

                  borderRadius: 20 ,
                }}
              >
                <Text
                  style={{
                    color: item.couleur,
                    fontWeight: "bold",
                  }}
                >
                  {item.type}
                </Text>
              </View>
            </View>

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
                Dépense récente
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Bouton Ajouter */}
      <TouchableOpacity
        onPress={() =>
          navigation.navigate("AddDepense")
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