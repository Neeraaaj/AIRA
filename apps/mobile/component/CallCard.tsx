import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { CallSummary } from "@call/shared";

const URGENCY_COLORS: Record<CallSummary["urgency"], string> = {
  high: "#DC2626",
  medium: "#D97706",
  low: "#6B7280",
};

type Props = { summary: CallSummary };

export function CallCard({ summary }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Pressable
      onPress={() => setExpanded((e) => !e)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.row}>
        <Text style={styles.name}>{summary.caller_name ?? "Unknown caller"}</Text>
        <View style={[styles.badge, { backgroundColor: URGENCY_COLORS[summary.urgency] }]}>
          <Text style={styles.badgeText}>{summary.urgency}</Text>
        </View>
      </View>

      <Text style={styles.notification}>{summary.notification_text}</Text>

      {expanded && (
        <View style={styles.details}>
          <Text style={styles.detail}>Purpose: {summary.purpose}</Text>
          <Text style={styles.detail}>Category: {summary.category}</Text>
          {summary.callback_number && (
            <Text style={styles.detail}>Call back: {summary.callback_number}</Text>
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    gap: 6,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  cardPressed: { opacity: 0.7 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  name: { fontSize: 17, fontWeight: "600" },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  badgeText: { color: "#FFFFFF", fontSize: 12, fontWeight: "600", textTransform: "uppercase" },
  notification: { fontSize: 15, color: "#374151" },
  details: { marginTop: 6, gap: 4, borderTopWidth: 1, borderTopColor: "#E5E7EB", paddingTop: 8 },
  detail: { fontSize: 14, color: "#4B5563" },
});