import {
  View,
  Text,
  TouchableOpacity,
} from "react-native";

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import DashboardScreen from "../screens/DashboardScreen";
import LotsScreen from "../screens/LotsScreen";
import DepensesScreen from "../screens/DepensesScreen";
import VentesScreen from "../screens/VentesScreen";
import PertesScreen from "../screens/PertesScreen";

import Ionicons from "@expo/vector-icons/Ionicons";

import { useTheme } from "../context/ThemeContext";
import { Dimensions } from "react-native";

const { width } = Dimensions.get("window");

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route, navigation }) => ({
        headerShown: true,

        headerTitle: "",

        headerShadowVisible: true,

        headerStyle: {
          backgroundColor: colors.background,

          height: 140,

          shadowColor: "#000",

          shadowOffset: {
            width: 0,
            height: 6,
          },

          shadowOpacity: 0.08,

          shadowRadius: 12,

          elevation: 4,
        },

        headerLeftContainerStyle: {
          paddingTop: 10,
        },

        headerRightContainerStyle: {
          paddingTop: 10,
        },

        /* Logo permanent */
        headerLeft: () => (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginLeft: 20,
            }}
          >
            <View
              style={{
                width: 52,
                height: 52,

                borderRadius: 18,

                backgroundColor: colors.primary,

                justifyContent: "center",
                alignItems: "center",

                shadowColor: colors.primary,

                shadowOffset: {
                  width: 0,
                  height: 6,
                },

                shadowOpacity: 0.5,

                shadowRadius: 12,

                elevation: 8,
              }}
            >
              <Ionicons
                name="leaf"
                size={26}
                color="#FFFFFF"
              />
            </View>

            <Text
              style={{
                color: colors.text,
                fontSize: 24,
                fontWeight: "800",
                marginLeft: 12,
              }}
            >
              AviTracker
            </Text>
          </View>
        ),

        /* Profil */
        headerRight: () => (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("Profile")
            }
            style={{
              width: 56,
              height: 56,

              borderRadius: 28,

              backgroundColor: colors.card,

              justifyContent: "center",
              alignItems: "center",

              marginRight: 20,

              shadowColor: "#000",

              shadowOffset: {
                width: 0,
                height: 4,
              },

              shadowOpacity: 0.08,

              shadowRadius: 10,

              elevation: 5,
            }}
          >
            <Ionicons
              name="person"
              size={26}
              color={colors.primary}
            />
          </TouchableOpacity>
        ),

        /* Navbar */
        tabBarShowLabel: true,

        tabBarStyle: {
          position: "absolute",
          width: width - 30,
          alignSelf: "center",
          marginLeft: 15,
          bottom: 25,

          height: 60,

          borderRadius: 30,

          backgroundColor: colors.card,

          borderTopWidth: 0,

          shadowColor: "#000",

          shadowOffset: {
            width: 0,
            height: 4,
          },

          shadowOpacity: 0.05,

          shadowRadius: 8,

          elevation: 3,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "500",
          marginBottom: 1,
          marginTop: 1,
        },

        tabBarActiveTintColor: colors.primary,

        tabBarInactiveTintColor: colors.muted,

        tabBarIcon: ({
          color,
          focused,
        }) => {
          let iconName;

          if (route.name === "Dashboard") {
            iconName = focused
              ? "home"
              : "home-outline";
          } else if (route.name === "Lots") {
            iconName = focused
              ? "layers"
              : "layers-outline";
          } else if (route.name === "Dépenses") {
            iconName = focused
              ? "wallet"
              : "wallet-outline";
          } else if (route.name === "Ventes") {
            iconName = focused
              ? "cart"
              : "cart-outline";
          } else if (route.name === "Pertes") {
            iconName = focused
              ? "warning"
              : "warning-outline";
          }

          return (
            <View
              style={{
                alignItems: "center",
                justifyContent: "center",

                width: 40,
                height: 40,

                borderRadius: 20,

                backgroundColor: focused
                  ? `${colors.primary}15`
                  : "transparent",
              }}
            >
              <Ionicons
                name={iconName}
                size={22}
                color={color}
              />
            </View>
          );
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
      />

      <Tab.Screen
        name="Lots"
        component={LotsScreen}
      />

      <Tab.Screen
        name="Dépenses"
        component={DepensesScreen}
      />

      <Tab.Screen
        name="Ventes"
        component={VentesScreen}
      />

      <Tab.Screen
        name="Pertes"
        component={PertesScreen}
      />
    </Tab.Navigator>
  );
}