import { useState } from "react";
import { KeyboardAvoidingView, Platform, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "@/lib/supabase";
import { Button } from "@/component/ui/Button";
import { Card } from "@/component/ui/Card";

// Accept "9326576727" or "+919326576727"; always send E.164.
function toE164(input: string): string {
  const digits = input.replace(/\D/g, "");
  return digits.length === 10 ? `+91${digits}` : `+${digits}`;
}

export default function SignInScreen() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendCode() {
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOtp({ phone: toE164(phone) });
    setBusy(false);
    if (error) return setError(error.message);
    setStep("code");
  }

  async function verifyCode() {
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.verifyOtp({ phone: toE164(phone), token: code, type: "sms" });
    setBusy(false);
    if (error) setError(error.message);
    // On success, onAuthStateChange fires → guard flips → router moves to the tabs automatically.
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 justify-center p-4">
        <Card className="gap-4 p-6">
          <Text className="text-[28px] font-bold text-ink">AIRA</Text>
          <Text className="text-[15px] text-ink-muted">
            {step === "phone" ? "Enter your mobile number to sign in." : `Enter the code sent to ${toE164(phone)}.`}
          </Text>

          {step === "phone" ? (
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="98765 43210"
              keyboardType="phone-pad"
              autoComplete="tel"
              className="border border-line rounded-button px-4 py-3 text-[17px] text-ink"
            />
          ) : (
            <TextInput
              value={code}
              onChangeText={setCode}
              placeholder="6-digit code"
              keyboardType="number-pad"
              autoComplete="sms-otp"
              textContentType="oneTimeCode"
              maxLength={6}
              className="border border-line rounded-button px-4 py-3 text-[17px] text-ink tracking-[8px]"
            />
          )}

          {error && <Text className="text-urgency-high text-sm">{error}</Text>}

          <Button
            label={busy ? "Please wait…" : step === "phone" ? "Send code" : "Verify"}
            onPress={step === "phone" ? sendCode : verifyCode}
            disabled={busy || (step === "phone" ? phone.length < 10 : code.length !== 6)}
          />

          {step === "code" && (
            <Button label="Change number" variant="secondary" onPress={() => { setStep("phone"); setCode(""); }} />
          )}
        </Card>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}