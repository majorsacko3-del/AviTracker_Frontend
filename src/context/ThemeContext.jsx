import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  lightColors,
  darkColors,
} from "../theme/colors";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(false);
  const [themeLoaded, setThemeLoaded] = useState(false);

  // Charger le thème sauvegardé
  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(
        "appTheme"
      );

      if (savedTheme !== null) {
        setDarkMode(savedTheme === "dark");
      }
    } catch (error) {
      console.log(
        "Erreur lors du chargement du thème :",
        error
      );
    } finally {
      setThemeLoaded(true);
    }
  };

  // Changer et sauvegarder le thème
  const toggleTheme = async () => {
    try {
      const newDarkMode = !darkMode;

      setDarkMode(newDarkMode);

      await AsyncStorage.setItem(
        "appTheme",
        newDarkMode ? "dark" : "light"
      );
    } catch (error) {
      console.log(
        "Erreur lors de la sauvegarde du thème :",
        error
      );
    }
  };

  const colors = darkMode
    ? darkColors
    : lightColors;

  // Attendre le chargement du thème sauvegardé
  if (!themeLoaded) {
    return null;
  }

  return (
    <ThemeContext.Provider
      value={{
        darkMode,
        toggleTheme,
        colors,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () =>
  useContext(ThemeContext);