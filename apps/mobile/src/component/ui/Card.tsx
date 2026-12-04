import { View, type ViewProps } from "react-native";
import { cn } from "@/lib/cn";

export function Card({ className, ...props }: ViewProps & { className?: string }) {
  return <View className={cn("bg-surface rounded-card p-4 gap-1.5 shadow-sm", className)} {...props} />;
}