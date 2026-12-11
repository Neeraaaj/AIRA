import type { z } from "zod";
import { supabase } from "./supabase";

const API_URL = process.env.EXPO_PUBLIC_API_URL;
if (!API_URL?.startsWith("https://")) throw new Error("EXPO_PUBLIC_API_URL must be an https:// URL");

export async function apiGet<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Not signed in");

  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "ngrok-skip-browser-warning": "true",
    },
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);

  return schema.parse(await res.json());
}