import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../services/api";
import { syncAllData } from "../services/offlineManager";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  // true tant qu'on n'a pas fini de relire AsyncStorage au démarrage de l'app
  // (permet d'afficher un écran de chargement le temps de savoir si l'utilisateur
  // est déjà connecté, plutôt que de flasher l'écran de login puis "Main")
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const chargerSession = async () => {
      try {
        const storedToken = await AsyncStorage.getItem("token");
        const storedUser = await AsyncStorage.getItem("user");

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch (err) {
        console.error("Erreur lecture session :", err);
      } finally {
        setLoading(false);
      }
    };

    chargerSession();
  }, []);

  // À appeler juste après une réponse réussie de /auth/login/verify
  // ou /auth/register/verify : data = { token, user, ... }
  const login = async (dataOrToken, maybeUser) => {
    const session =
      typeof dataOrToken === "string"
        ? { token: dataOrToken, user: maybeUser }
        : dataOrToken;

    if (!session?.token || !session?.user) {
      throw new Error("Session invalide : token ou utilisateur manquant.");
    }

    await AsyncStorage.setItem("token", session.token);
    await AsyncStorage.setItem("user", JSON.stringify(session.user));
    setToken(session.token);
    setUser(session.user);

    syncAllData(API).catch((error) => {
      console.log("Synchronisation initiale impossible :", error.response?.data || error);
    });
  };

  const logout = async () => {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth doit être utilisé à l'intérieur d'un <AuthProvider>"
    );
  }

  return context;
}
