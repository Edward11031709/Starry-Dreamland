# 星夢樂園｜Supabase 全球帳號與雲端排行榜設定

## 目前連線狀態

Supabase 專案已建立，資料庫遷移已成功套用，並已接入網站程式。

- 專案名稱：`Starry-Dreamland`
- 區域：Tokyo（`ap-northeast-1`）
- 專案目前狀態：`ACTIVE_HEALTHY`
- 資料表：`public.sd_profiles`、`public.sd_game_records`
- 兩張資料表都已啟用 RLS。
- 內部 `SECURITY DEFINER` 函式放在不對外公開的 `private` schema；前端呼叫的 `public` RPC wrapper 為 `SECURITY INVOKER`。
- Supabase Security Advisor 與 Health Advisor 目前沒有警告。
- 網站使用固定版本 `@supabase/supabase-js@2.119.0`，並透過 CDN ESM 載入。

## 0. 已完成：3D 中央廣場第一階段

- 首頁加入 Three.js r187 即時 3D 場景，固定斜上方相機。
- 場景含浮空主島、城堡、觀測塔、遠方星球、雲海及三座可點擊挑戰星門。
- 目前場景是程序生成幾何體的空間原型，尚未替換成最終授權 GLB/glTF 模型。
- 訪客可先預覽廣場；訪客成績不會寫入雲端。
- WebGL／CDN 載入失敗時，仍保留 HTML 遊戲卡片作為備援。

## 1. 已完成：雲端資料庫

已建立以下內容：
- `sd_profiles`：Supabase Auth 使用者 ID、旅人暱稱、建立時間。
- `sd_game_records`：遊戲 ID、成人／星芽分類、分數、結果狀態、獎勵及時間。
- RLS 政策：使用者只能讀取／更新自己的個人資料，只能新增自己的遊戲紀錄。
- 個人紀錄 RPC：`sd_my_game_records()`。
- 全球最佳成績 RPC：`sd_global_best_scores()`，只回傳玩家暱稱及各遊戲最佳成績。
- 高權限函式存放在未公開的 `private` schema，且檢查登入使用者身分。

完整 SQL 位於 [supabase/schema.sql](../supabase/schema.sql)。

## 2. 已完成：網站程式連線

- `config.js` 已設定 Project URL 及公開 Publishable key。
- `js/supabase-client.js` 透過固定版本 CDN 載入 Supabase JavaScript SDK。
- 登入頁面支援電子郵件註冊、登入、登出及密碼重設。
- 登入後會載入雲端暱稱及個人遊玩紀錄。
- 每次遊戲結束會把成績寫入 `sd_game_records`。
- 全球排行榜讀取 `sd_global_best_scores()`。
- 成人星塵與星芽星塵分開計算。

Publishable key 是設計給瀏覽器使用的公開金鑰；RLS 才是資料保護邊界。不要把 Secret key、`service_role`、資料庫密碼或 JWT 私密金鑰放進公開 Repository。

## 3. 仍須由專案擁有者設定一次：登入返回網址

開啟 Supabase Dashboard → Authentication → URL Configuration：

- **Site URL** 設為：
  `https://edward11031709.github.io/Starry-Dreamland/`
- **Redirect URLs** 加入同一個完整網址：
  `https://edward11031709.github.io/Starry-Dreamland/`

儲存後，電子郵件驗證及密碼重設連結才會返回正式網站。此專案管理連線目前未提供 Auth URL Configuration 的寫入操作，因此這一步需要你在 Dashboard 手動完成。

## 4. 電子郵件寄送

Email provider 可用於註冊及登入。建議保留 Email confirmation。Supabase 內建測試郵件服務有寄送限制，適合初期測試；公開營運前建議設定自有 SMTP，並按需要設定 CAPTCHA 及 Auth rate limits。

## 5. 實際測試順序

完成第 3 節後：

1. 開啟正式網站並按 Ctrl + F5。
2. 使用自己的電子郵件及至少 8 個字元的密碼註冊，填入遊戲暱稱。
3. 到信箱開啟 Supabase 驗證郵件，返回正式網站。
4. 登入後完成一局成人挑戰，查看成人星塵與遊玩紀錄是否更新。
5. 再完成一局星芽遊戲，確認只增加星芽星塵。
6. 在另一個瀏覽器／裝置使用同一帳號登入，確認紀錄同步。
7. 開啟排行榜，確認成人與星芽榜分開。

## 6. 舊本機資料

舊版展示帳號與紀錄仍保存在原本的瀏覽器 localStorage；它們不會自動寫入新雲端帳號。請先確認登入及雲端同步正常，再決定是否需要另外製作本機資料匯入功能。

## 7. 重要安全限制

- RLS 能限制誰讀寫資料，但前端仍可被修改。現階段遊戲分數由瀏覽器計算，玩家有機會偽造分數。
- 正式競技排行榜需再加入伺服器端驗證／計分函式。
- 星芽區不需要兒童真實姓名、生日、住址或學校。建議使用家長管理的帳號與遊戲暱稱；排行榜只公開暱稱和分數。
- 免費 Supabase 專案在低活動時可能暫停；請保留定期備份，並留意 Dashboard 通知。


## 2026-12-15：遊戲紀錄資料表相容性更新

已在正式 Supabase 專案套用 `20261215070246_add_shooting_range_and_mirror_house_game_ids`，使 `sd_game_records` 接受新版主要遊戲 `shooting-range`、`mirror-house`，並將兩者限定為 `adult` 分類。既有 13 筆紀錄全部通過新 constraint，沒有修改既有帳號、成績或星塵。相同 SQL 已保存於 `supabase/migrations/20261215070246_add_shooting_range_and_mirror_house_game_ids.sql`。

前端 Auth 成功後的旅人資料載入錯誤提示也正在更新，尚未合併發布前，正式網站仍可能使用舊版提示文案。


## 2026-12-15：正式登入診斷與成績相容性已發布

- PR #72 已合併至 main，Pages release SHA：`112ff876f36a35f7f7c108cd1034517276743f0a`。
- Auth 成功但 profile／遊戲紀錄／角色／管理員／探索資料載入失敗時，網站現在會顯示實際失敗模組，不會再將所有問題統一顯示成帳密錯誤；會保留登入 session 並提供重新連線入口。
- 正式 DB migration `20261215070246_add_shooting_range_and_mirror_house_game_ids` 已套用，讓新遊戲 `shooting-range` 與 `mirror-house` 可存入成績。原有 13 筆紀錄未修改。
- Email confirmation／Site URL／Redirect URLs、SMTP 及 Leaked Password Protection 尚未由工具寫入；請以 Supabase Dashboard 設定並以真實帳號測試確認信回跳與重設密碼流程。


## 2026-12-17：評分用訪客帳號

- 指定登入信箱：`guest@example.com`；旅人暱稱：`訪客帳號`；此帳號是一般玩家，不加入 `private.sd_admins`，也不授予管理員權限。
- 由管理中心中的「評分用訪客帳號」操作建立。前端只傳送管理員當次輸入的密碼，不保存密碼、不寫入程式碼；Edge Function `sd-admin-create-guest` 要求有效登入 JWT，並再次呼叫資料庫 `sd_is_admin()` 驗證操作者。
- Edge Function 使用伺服器環境中的 Supabase Secret／service-role key 呼叫 Auth Admin `createUser()`，設定 `email_confirm=true`，再建立 `sd_profiles.nickname=訪客帳號`。Secret 不會下發至瀏覽器。
- 只能建立固定指定的評分帳號；若信箱已存在，回傳衝突且不會重設密碼或覆寫帳號。不得將實際密碼提交至 GitHub 或文件。
- 教師與同學可在正式網站登入頁使用這個帳號。評分使用期間建議避免共用同時登入同一瀏覽器工作階段；遊戲紀錄會記在同一個訪客玩家名下。

