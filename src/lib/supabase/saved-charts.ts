// Typed client-side data access helpers for profiles and saved Bazi charts.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { BaziChartResult, BaziInput } from "@/lib/bazi/engine";
import {
  baziInputToSavedChartInsert,
  type Database,
  type ProfileRow,
  type ProfileUpdate,
  type SavedChartRow,
} from "./types";

type Client = SupabaseClient<Database>;

export async function getCurrentProfile(
  supabase: Client,
  userId: string,
): Promise<ProfileRow | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function updateCurrentProfile(
  supabase: Client,
  userId: string,
  patch: ProfileUpdate,
): Promise<ProfileRow> {
  const payload: ProfileUpdate = {};
  if (patch.display_name !== undefined) {
    payload.display_name = patch.display_name.trim().slice(0, 80);
  }
  if (patch.avatar_url !== undefined) {
    payload.avatar_url = patch.avatar_url
      ? patch.avatar_url.trim().slice(0, 500)
      : null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .update(payload)
    .eq("id", userId)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function listSavedCharts(
  supabase: Client,
): Promise<SavedChartRow[]> {
  const { data, error } = await supabase
    .from("saved_charts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function createSavedChart(
  supabase: Client,
  input: BaziInput,
  options: {
    label?: string;
    notes?: string;
    chart?: BaziChartResult;
  } = {},
): Promise<SavedChartRow> {
  const payload = baziInputToSavedChartInsert(input, options);
  const { data, error } = await supabase
    .from("saved_charts")
    .insert(payload)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteSavedChart(
  supabase: Client,
  chartId: string,
): Promise<void> {
  const { error } = await supabase
    .from("saved_charts")
    .delete()
    .eq("id", chartId);

  if (error) throw error;
}
