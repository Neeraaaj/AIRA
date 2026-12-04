import { Text, View } from "react-native";
import type { CallSummary } from "@call/shared";
import { cn } from "@/lib/cn";

const URGENCY_BG: Record<CallSummary["urgency"], string> = {
  high: "bg-urgency-high",
  medium: "bg-urgency-medium",
  low: "bg-urgency-low",
};

export function UrgencyBadge({ urgency }: { urgency: CallSummary["urgency"] }) {
  return (
    <View className={cn("px-2 py-0.5 rounded-full", URGENCY_BG[urgency])}>
      <Text className="text-white text-xs font-semibold uppercase">{urgency}</Text>
    </View>
  );
}