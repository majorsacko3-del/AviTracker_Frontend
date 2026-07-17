import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

import { useTheme } from "../context/ThemeContext";
import { subscribeOfflineStatus } from "../services/offlineManager";

export default function OfflineBanner() {
  const { colors } = useTheme();
  const [status, setStatus] = useState(null);

  useEffect(() => subscribeOfflineStatus(setStatus), []);

  if (!status?.fromCache && !status?.pendingCount) {
    return null;
  }

  const isBackendDown = status.mode === "backend_unavailable";
  const title = isBackendDown ? "Serveur indisponible" : "Mode hors connexion";
  const detail = status.pendingCount
    ? `${status.pendingCount} opération(s) en attente de synchronisation.`
    : "Affichage des dernières données synchronisées.";

  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: 16,
        right: 16,
        top: 48,
        zIndex: 9999,
        backgroundColor: colors.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border || "rgba(0,0,0,0.08)",
        paddingHorizontal: 14,
        paddingVertical: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 10,
        elevation: 8,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Ionicons name="cloud-offline-outline" size={18} color={colors.warning} />
        <Text
          style={{
            color: colors.text,
            fontWeight: "800",
            marginLeft: 8,
            fontSize: 13,
          }}
        >
          {title}
        </Text>
      </View>
      <Text style={{ color: colors.muted, marginTop: 4, fontSize: 12 }}>
        {detail} Certaines informations peuvent ne pas être à jour.
      </Text>
    </View>
  );
}
