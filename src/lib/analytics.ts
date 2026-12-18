import { logger } from "../utils/logger";
import { queryClient } from "./react-query";
import { getSupabaseClient } from "./supabase/client";

const USER_ID_KEY = "vimgym-user-id";
let memoryUserId: string | null = null;

export function getUserId(): string {
  try {
    const stored = localStorage.getItem(USER_ID_KEY);
    if (stored) {
      memoryUserId = stored;
      return stored;
    }
  } catch {
    // Fallback to in-memory ID when localStorage is unavailable
  }

  if (!memoryUserId) {
    memoryUserId = crypto.randomUUID();
  }

  try {
    localStorage.setItem(USER_ID_KEY, memoryUserId);
  } catch {
    // Ignore storage write errors
  }

  return memoryUserId;
}

// Submit level completion analytics (fire and forget)
// Uses database function for atomic user creation + completion insert (1 request!)
export async function submitCompletionAnalytics(
  level: string,
  score: number,
  keystrokes: string[],
): Promise<void> {
  try {
    const client = getSupabaseClient();
    if (!client) {
      logger.warn("⚠️ Supabase not configured");
      return;
    }

    const userId = getUserId();

    logger.log("🚀 Submitting completion analytics:", {
      userId,
      level,
      score,
      keystrokes,
    });

    // Call database function - atomic operation (1 request!)
    const { data, error } = await client.rpc("submit_level_completion", {
      p_user_id: userId,
      p_level_id: level,
      p_keystrokes_count: score,
      p_keystrokes: keystrokes,
    });

    if (error) {
      logger.error("❌ Analytics submission failed:", error);
      return;
    }

    logger.log("✅ Successfully submitted to Supabase! Completion ID:", data);

    // Invalidate React Query cache so UI updates
    queryClient.invalidateQueries({ queryKey: ["playerDashboard", userId] });
    queryClient.invalidateQueries({ queryKey: ["level-distribution", level] });
  } catch (error) {
    // Silently fail - don't block the user experience
    logger.error("❌ Analytics submission error:", error);
  }
}
