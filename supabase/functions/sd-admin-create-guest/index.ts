import { createClient } from "npm:@supabase/supabase-js@2.119.0";

const GUEST_EMAIL = "guest@example.com";
const GUEST_NICKNAME = "訪客帳號";
const ALLOWED_ORIGIN = "https://edward11031709.github.io";

function corsHeaders(origin: string | null) {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Vary": "Origin",
    "Cache-Control": "no-store"
  };
  if (origin === ALLOWED_ORIGIN) headers["Access-Control-Allow-Origin"] = ALLOWED_ORIGIN;
  return headers;
}

function jsonResponse(status: number, payload: Record<string, unknown>, origin: string | null) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders(origin), "Content-Type": "application/json; charset=utf-8" }
  });
}

function getEnvironmentKey(primary: string, fallback: string, mapName: string): string | undefined {
  let value = Deno.env.get(primary) ?? Deno.env.get(fallback);
  if (value) return value;
  try {
    const configured = JSON.parse(Deno.env.get(mapName) ?? "{}");
    value = configured.default ?? Object.values(configured)[0];
  } catch {
    value = undefined;
  }
  return typeof value === "string" ? value : undefined;
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin);

  if (origin && origin !== ALLOWED_ORIGIN) {
    return jsonResponse(403, { error: "此來源不可建立評分訪客帳號。" }, origin);
  }
  if (request.method === "OPTIONS") return new Response("ok", { headers });
  if (request.method !== "POST") return jsonResponse(405, { error: "只允許 POST 請求。" }, origin);

  const authorization = request.headers.get("authorization") ?? "";
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) return jsonResponse(401, { error: "請先登入管理員帳號。" }, origin);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse(400, { error: "請求內容格式錯誤。" }, origin);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonResponse(400, { error: "請求內容必須是 JSON 物件。" }, origin);
  }
  const password = (body as Record<string, unknown>).password;
  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    return jsonResponse(400, { error: "密碼長度必須為 8 至 72 個字元。" }, origin);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publishableKey = getEnvironmentKey(
    "SUPABASE_ANON_KEY", "SUPABASE_PUBLISHABLE_KEY", "SUPABASE_PUBLISHABLE_KEYS"
  );
  const secretKey = getEnvironmentKey(
    "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY", "SUPABASE_SECRET_KEYS"
  );
  if (!supabaseUrl || !publishableKey || !secretKey) {
    return jsonResponse(503, { error: "帳號建立服務尚未完成伺服器設定。" }, origin);
  }

  try {
    const userClient = createClient(supabaseUrl, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${tokenMatch[1]}` } }
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(tokenMatch[1]);
    if (userError || !userData.user) {
      return jsonResponse(401, { error: "管理員登入工作階段已失效，請重新登入。" }, origin);
    }

    const { data: isAdmin, error: adminError } = await userClient.rpc("sd_is_admin");
    if (adminError) {
      return jsonResponse(503, { error: "目前無法確認管理員權限，未建立帳號。" }, origin);
    }
    if (isAdmin !== true) {
      return jsonResponse(403, { error: "只有已驗證的管理員可以建立評分訪客帳號。" }, origin);
    }

    const adminClient = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data, error } = await adminClient.auth.admin.createUser({
      email: GUEST_EMAIL,
      password,
      email_confirm: true,
      user_metadata: { nickname: GUEST_NICKNAME, display_name: GUEST_NICKNAME }
    });

    if (error || !data.user) {
      const message = error?.message ?? "Supabase Auth 未回傳新帳號。";
      if (/already registered|already exists|email.*exists|user.*exists/i.test(message)) {
        return jsonResponse(409, {
          error: "guest@example.com 已存在。為避免覆寫既有帳號，系統沒有重設密碼或修改資料。"
        }, origin);
      }
      return jsonResponse(400, { error: "Supabase Auth 建立失敗：" + message }, origin);
    }

    const { error: profileError } = await adminClient.from("sd_profiles").upsert({
      user_id: data.user.id,
      nickname: GUEST_NICKNAME
    }, { onConflict: "user_id" });

    return jsonResponse(201, {
      ok: true,
      email: GUEST_EMAIL,
      nickname: GUEST_NICKNAME,
      profileReady: !profileError,
      message: "評分訪客帳號已建立。"
    }, origin);
  } catch {
    return jsonResponse(500, { error: "建立評分訪客帳號時發生伺服器錯誤；請檢查 Edge Function logs。" }, origin);
  }
});
