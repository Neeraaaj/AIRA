import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { CallCard } from "@/component/CallCard";
import { useCalls } from "@/lib/queries";

export default function CallsScreen() {
  const router = useRouter();
  const { data: calls, isLoading, error, refetch, isRefetching } = useCalls();

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas p-6 gap-2">
        <Text className="text-ink font-semibold">Couldn't load calls</Text>
        <Text className="text-ink-muted text-center">{String(error.message)}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-canvas"
      contentContainerClassName="p-4 gap-3"
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} />}
    >
      {calls?.length === 0 && (
        <Text className="text-ink-muted text-center mt-12">No calls yet. Aira will list them here.</Text>
      )}
      {calls?.map((call) => (
        <CallCard
          key={call.id}
          summary={call.summary}
          onPress={() => router.push({ pathname: "/calls/[id]", params: { id: call.id } })}
        />
      ))}
    </ScrollView>
  );
}