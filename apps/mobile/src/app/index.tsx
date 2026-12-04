import { ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { CallSummary } from "@call/shared";
import { CallCard } from "../../component/CallCard";

const MOCK_CALLS: CallSummary[] = [
  {
    caller_name: "Shubham",
    company: "debacle.ai",
    purpose: "Job opportunity, wants a callback.",
    category: "job",
    urgency: "medium",
    callback_needed: true,
    callback_number: "9326576727",
    notification_text: "Recruiter from debacle.ai wants a callback",
  },
  {
    caller_name: null,
    company: null,
    purpose: "Amazon delivery at the gate.",
    category: "delivery",
    urgency: "low",
    callback_needed: false,
    callback_number: null,
    notification_text: "Courier: parcel at the gate",
  },
];

export default function Home() {
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>Recent calls</Text>
      <ScrollView contentContainerStyle={styles.list}>
        {MOCK_CALLS.map((call, i) => (
          <CallCard key={i} summary={call} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F3F4F6" },
  title: { fontSize: 28, fontWeight: "700", paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  list: { paddingHorizontal: 16, gap: 12, paddingBottom: 24 },
});