import { Pressable, Text, View } from "react-native";
import type { CallSummary } from "@call/shared";
import { Card } from "@/component/ui/Card";
import { UrgencyBadge } from "@/component/ui/Badge";

type Props = { summary: CallSummary; onPress: () => void };

export function CallCard({ summary, onPress }: Props) {
  return (
    <Pressable onPress={onPress} className="active:opacity-70">
      <Card>
        <View className="flex-row justify-between items-center">
          <Text className="text-[17px] font-semibold text-ink">{summary.caller_name ?? "Unknown caller"}</Text>
          <UrgencyBadge urgency={summary.urgency} />
        </View>
        <Text className="text-[15px] text-ink-muted">{summary.notification_text}</Text>
      </Card>
    </Pressable>
  );
}