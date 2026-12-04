import { Pressable, Text, type PressableProps } from "react-native";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary";

const CONTAINER: Record<Variant, string> = {
  primary: "bg-primary",
  secondary: "bg-surface border border-line",
};
const LABEL: Record<Variant, string> = {
  primary: "text-white",
  secondary: "text-ink",
};

type Props = PressableProps & { label: string; variant?: Variant; className?: string };

export function Button({ label, variant = "primary", className, ...props }: Props) {
  return (
    <Pressable
      className={cn("rounded-button py-3.5 items-center active:opacity-70", CONTAINER[variant], className)}
      {...props}
    >
      <Text className={cn("text-base font-semibold", LABEL[variant])}>{label}</Text>
    </Pressable>
  );
}