import { StyleSheet, Text, View } from "react-native";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { Button } from "@/component/ui/Button";
import { queryClient } from "@/app/_layout";


export default function SettingsScreen() {
    const { session } = useAuth();
  return (
    <View style={styles.container}>
        <Text className="text-[15px] text-ink-muted">Signed in as {session?.user.phone}</Text>
        <Button label="Sign out" variant="secondary" onPress={
          async () => {
            await supabase.auth.signOut();
            queryClient.clear();
          }
        }
        />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  text: { fontSize: 15, color: "#4B5563" },
});