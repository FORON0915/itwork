import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * RLS를 전부 무시하는 관리자용. 결제 승인(confirm_payment) 외에는 사용 금지.
 * 다른 곳에서 필요하면 팀에 먼저 공유하세요.
 */
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
