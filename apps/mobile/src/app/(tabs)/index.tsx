import { ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { CallCard } from "@/component/CallCard";
import { MOCK_CALLS } from "../../../lib/mock-calls";

export default function CallsScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.list}>
      {MOCK_CALLS.map((call) => (
        <CallCard
          key={call.id}
          summary={call.summary}
          onPress={() => router.push(`/calls/${call.id}` as never)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F3F4F6" },
  list: { padding: 16, gap: 12 },
});