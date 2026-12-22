import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase as client } from "./client";
import type { AppDatabase } from "./app-types";

// Reuse the configured client (including its preview auth storage) with the
// schema currently exposed by the connected project.
export const supabase = client as unknown as SupabaseClient<AppDatabase>;