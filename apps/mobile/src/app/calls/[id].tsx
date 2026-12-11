import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { useCall } from "@/lib/queries";


export default function CallDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: call, isLoading, error } = useCall(id);

  if (isLoading) return <View className="flex-1 items-center justify-center"><ActivityIndicator /></View>;
  if (error || !call) return <View className="flex-1 items-center justify-center"><Text>Call not found.</Text></View>;

  const s = call.summary;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: s.caller_name ?? "Unknown caller" }} />

      <Field label="Purpose" value={s.purpose} />
      <Field label="Category" value={s.category} />
      <Field label="Urgency" value={s.urgency} />
      {s.company && <Field label="Company" value={s.company} />}
      <Field label="Received" value={new Date(call.createdAt).toLocaleString("en-IN")} />

      {s.callback_number && (
        <Pressable style={styles.button} onPress={() => Linking.openURL(`tel:${s.callback_number}`)}>
          <Text style={styles.buttonText}>Call back {s.callback_number}</Text>
        </Pressable>
      )}

      <View className="gap-2 mt-2">
        <Text className="text-[13px] uppercase text-ink-subtle">Transcript</Text>
        {call.transcript.filter((t) => t.message).map((t, i) => (
          <View key={i} className={t.role === "agent" ? "self-start bg-surface rounded-card p-3 max-w-[85%]" : "self-end bg-primary rounded-card p-3 max-w-[85%]"}>
            <Text className={t.role === "agent" ? "text-ink" : "text-white"}>{t.message}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { padding: 16, gap: 16 },
  field: { gap: 2 },
  label: { fontSize: 13, color: "#6B7280", textTransform: "uppercase" },
  value: { fontSize: 17, color: "#111827" },
  button: { backgroundColor: "#2563EB", padding: 14, borderRadius: 10, alignItems: "center", marginTop: 8 },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
});