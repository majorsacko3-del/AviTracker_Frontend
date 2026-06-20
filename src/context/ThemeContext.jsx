import {
  createContext,
  useContext,
  useState,
} from "react";

import {
  lightColors,
  darkColors,
} from "../theme/colors";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(false);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  const colors = darkMode
    ? darkColors
    : lightColors;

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