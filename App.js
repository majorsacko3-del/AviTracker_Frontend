import "react-native-gesture-handler";

import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { StatusBar } from "expo-status-bar";

// Theme
import {
  ThemeProvider,
  useTheme,
} from "./src/context/ThemeContext";

// Auth Screens
import LoginScreen from "./src/screens/LoginScreen.jsx";
import RegisterScreen from "./src/screens/RegisterScreen.jsx";

// Main App Navigator
import AppNavigator from "./src/navigation/AppNavigator.jsx";

// Add Screens
import AddLotScreen from "./src/screens/AddLotScreen.jsx";
import AddDepenseScreen from "./src/screens/AddDepenseScreen.jsx";
import AddVenteScreen from "./src/screens/AddVenteScreen.jsx";
import AddPerteScreen from "./src/screens/AddPerteScreen.jsx";

// Profile
import ProfileScreen from "./src/screens/ProfileScreen.jsx";

// Statistiques
import StatistiquesScreen from "./src/screens/StatistiquesScreen";

// Historique
import HistoriqueScreen from "./src/screens/HistoriqueScreen";

const Stack = createNativeStackNavigator();

function AppContent() {
  const { darkMode } = useTheme();

  return (
    <>
      <StatusBar
        style={darkMode ? "light" : "dark"}
        translucent={false}
      />

      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Login"
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
          }}
        >
          {/* Login */}
          <Stack.Screen
            name="Login"
            component={LoginScreen}
          />

          {/* Register */}
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
          />

          {/* Main */}
          <Stack.Screen
            name="Main"
            component={AppNavigator}
          />

          {/* Add Lot */}
          <Stack.Screen
            name="AddLot"
            component={AddLotScreen}
          />

          {/* Add Depense */}
          <Stack.Screen
            name="AddDepense"
            component={AddDepenseScreen}
          />

          {/* Add Vente */}
          <Stack.Screen
            name="AddVente"
            component={AddVenteScreen}
          />

          {/* Add Perte */}
          <Stack.Screen
            name="AddPerte"
            component={AddPerteScreen}
          />

          {/* Profile */}
          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
          />

          {/* Statistiques */}
          <Stack.Screen
            name="Statistiques"
            component={StatistiquesScreen}
          />

          {/* Historique */}
          <Stack.Screen
            name="Historique"
            component={HistoriqueScreen}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}