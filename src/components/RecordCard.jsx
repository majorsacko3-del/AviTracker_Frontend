import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

const EMPTY_VALUE = "Non renseigné";

export const displayValue = (value) => {
  if (value === 0) {
    return "0";
  }

  return value || EMPTY_VALUE;
};

export default function RecordCard({
  colors,
  title,
  subtitle,
  accentColor,
  amount,
  date,
  badge,
  rows = [],
  detailRows = [],
  expanded,
  menuOpen,
  deleting,
  onToggleDetails,
  onToggleMenu,
  onEdit,
  onDelete,
}) {
  const cardShadow = {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  };

  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 14,
        padding: 18,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: colors.border || "rgba(0,0,0,0.05)",
        ...cardShadow,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
        <View style={{ flex: 1 }}>
          {!!subtitle && (
            <Text
              numberOfLines={1}
              style={{
                color: accentColor,
                fontSize: 12,
                fontWeight: "700",
                marginBottom: 6,
                textTransform: "uppercase",
              }}
            >
              {subtitle}
            </Text>
          )}

          <Text
            numberOfLines={2}
            style={{
              color: colors.text,
              fontSize: 20,
              fontWeight: "800",
            }}
          >
            {title}
          </Text>
        </View>

        <TouchableOpacity
          onPress={onToggleMenu}
          activeOpacity={0.75}
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            backgroundColor: `${colors.muted}14`,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="ellipsis-vertical" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      {menuOpen && (
        <View
          style={{
            position: "absolute",
            top: 58,
            right: 18,
            zIndex: 10,
            minWidth: 150,
            backgroundColor: colors.card,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border || "rgba(0,0,0,0.08)",
            ...cardShadow,
          }}
        >
          <TouchableOpacity
            onPress={onEdit}
            activeOpacity={0.75}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 14,
              paddingVertical: 12,
            }}
          >
            <Ionicons name="create-outline" size={18} color={colors.primary} />
            <Text style={{ color: colors.text, marginLeft: 10, fontWeight: "600" }}>
              Modifier
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onDelete}
            disabled={deleting}
            activeOpacity={0.75}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 14,
              paddingVertical: 12,
              borderTopWidth: 1,
              borderTopColor: colors.border || "rgba(0,0,0,0.06)",
              opacity: deleting ? 0.6 : 1,
            }}
          >
            {deleting ? (
              <ActivityIndicator size="small" color={colors.danger} />
            ) : (
              <Ionicons name="trash-outline" size={18} color={colors.danger} />
            )}
            <Text style={{ color: colors.danger, marginLeft: 10, fontWeight: "600" }}>
              Supprimer
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 10,
          marginTop: 16,
        }}
      >
        {!!amount && (
          <View
            style={{
              backgroundColor: `${accentColor}14`,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 10,
            }}
          >
            <Text style={{ color: accentColor, fontSize: 16, fontWeight: "800" }}>
              {amount}
            </Text>
          </View>
        )}

        {!!badge && (
          <View
            style={{
              backgroundColor: `${badge.color || accentColor}14`,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 10,
            }}
          >
            <Text
              style={{
                color: badge.color || accentColor,
                fontSize: 13,
                fontWeight: "700",
              }}
            >
              {badge.label}
            </Text>
          </View>
        )}
      </View>

      <View style={{ marginTop: 14, gap: 8 }}>
        {rows.map((row) => (
          <InfoRow
            key={row.label}
            colors={colors}
            label={row.label}
            value={row.value}
            color={row.color}
          />
        ))}

        {!!date && (
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 2 }}>
            <Ionicons name="time-outline" size={17} color={colors.muted} />
            <Text style={{ color: colors.muted, marginLeft: 7, fontSize: 13 }}>
              {date}
            </Text>
          </View>
        )}
      </View>

      {expanded && detailRows.length > 0 && (
        <View
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTopWidth: 1,
            borderTopColor: colors.border || "rgba(0,0,0,0.06)",
            gap: 9,
          }}
        >
          {detailRows.map((row) => (
            <InfoRow
              key={row.label}
              colors={colors}
              label={row.label}
              value={row.value}
              color={row.color}
            />
          ))}
        </View>
      )}

      <TouchableOpacity
        onPress={onToggleDetails}
        activeOpacity={0.75}
        style={{
          marginTop: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: 12,
          borderRadius: 12,
          backgroundColor: `${colors.primary}12`,
        }}
      >
        <Text style={{ color: colors.primary, fontWeight: "800" }}>
          {expanded ? "Masquer les détails" : "Voir les détails"}
        </Text>
        <Ionicons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={18}
          color={colors.primary}
          style={{ marginLeft: 6 }}
        />
      </TouchableOpacity>
    </View>
  );
}

function InfoRow({ colors, label, value, color }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
      <Text style={{ color: colors.muted, fontSize: 13, flex: 1 }}>{label}</Text>
      <Text
        numberOfLines={2}
        style={{
          color: color || colors.text,
          fontSize: 13,
          fontWeight: "700",
          flex: 1.25,
          textAlign: "right",
        }}
      >
        {displayValue(value)}
      </Text>
    </View>
  );
}
