import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { attachOfflineInterceptors } from "./offlineManager";

const API = axios.create({
  baseURL: "http://192.168.1.12:5000/api",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Ajouter automatiquement le JWT
API.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Gestion des erreurs
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      console.log("Requête non autorisée :", error.config?.url);
    }

    return Promise.reject(error);
  }
);

attachOfflineInterceptors(API);

// Lot API
export const LotAPI = {
  getAll: () => API.get("/lots"),
  getById: (id) => API.get(`/lots/${id}`),
  create: (data) => API.post("/lots", data),
  update: (id, data) => API.put(`/lots/${id}`, data),
  delete: (id) => API.delete(`/lots/${id}`),
  summary: (id) => API.get(`/lots/${id}/summary`),
};

// ⚠️ Un seul "export default" par fichier — l'ancien fichier en avait deux,
// ce qui provoque une erreur de bundler ("Duplicate export 'default'").
export default API;
