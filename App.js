import "react-native-gesture-handler";

import EspecesScreen from "./src/screens/EspecesScreen";
import AddEspeceScreen from "./src/screens/AddEspeceScreen";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AuthProvider } from "./src/context/AuthContext";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

// Theme
import {
  ThemeProvider,
  useTheme,
} from "./src/context/ThemeContext";

// Auth Screens
import LoginScreen from "./src/screens/LoginScreen.jsx";
import RegisterScreen from "./src/screens/RegisterScreen.jsx";
import VerificationCodeScreen from "./src/screens/VerificationCodeScreen.jsx";
import ForgotPasswordScreen from "./src/screens/ForgotPasswordScreen.jsx";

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
import OfflineBanner from "./src/components/OfflineBanner";
import API from "./src/services/api";
import { startAutoSync } from "./src/services/offlineManager";

const Stack = createNativeStackNavigator();

function AppContent() {
  const { darkMode } = useTheme();

  useEffect(() => startAutoSync(API), []);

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

          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
          />

          {/* Register */}
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
          />

          {/* Vérification OTP */}
          <Stack.Screen
            name="VerificationCode"
            component={VerificationCodeScreen}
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

          <Stack.Screen
          name="Especes"
          component={EspecesScreen}
          />

          <Stack.Screen
          name="AddEspece"
          component={AddEspeceScreen}
          />
        </Stack.Navigator>
      </NavigationContainer>

      <OfflineBanner />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>

    </AuthProvider>
  );
}
