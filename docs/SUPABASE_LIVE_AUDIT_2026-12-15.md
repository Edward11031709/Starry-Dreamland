# 星夢樂園 Supabase 正式環境唯讀檢查紀錄

> 檢查日期：2026-12-15  
> 專案：Starry-Dreamland（既有正式專案）  
> 專案 ref：`idrzkrsizgyfmihhwlvg`  
> 範圍：服務狀態、登入所需資料表／欄位／RPC、RLS／權限、migrations、健康檢查及必要資料筆數。  
> **本次只做唯讀檢查及恢復既有暫停專案；沒有建立／刪除帳號、修改玩家資料、執行 SQL 寫入、DDL、migration 或 RLS 變更。**

## 1. 服務恢復

- 初次檢查時專案狀態為 `INACTIVE`，Supabase 工具明確回報服務未啟動，資料表、健康檢查與資料庫 API 無法正常使用。
- 已對原有專案執行 Restore；後續經歷 `COMING_UP`、`RESTORING`，最後回報 **`ACTIVE_HEALTHY`**。
- 恢復的是原有專案，不是新建專案；原有帳號、資料表與既有資料均保留。
- 恢復前的 Auth 日誌彙整僅看到服務根路徑 `/` 的啟動／索引訊息，沒有足夠資訊定位某一次使用者登入或註冊請求的 API 錯誤。因此，**服務暫停是已確認的首要故障原因，但仍未取得恢復後真實使用者登入／註冊成功的端到端證據**。

## 2. 登入流程依賴的資料庫物件

已確認以下資料表、欄位及 RPC 存在：

- `public.sd_profiles`：具備目前前端載入所需的 `user_id`、`nickname`、`avatar_id`、`owned_avatar_ids`、`avatar_spent_points`、`avatar_type`、`appearance` 等欄位。
- `public.sd_game_records`：玩家個人遊玩紀錄。
- 私有表：`private.sd_admins`、`private.sd_avatar_catalog`、`private.sd_park_discoveries`。
- `public.sd_chat_messages`：多人園區聊天。
- 前端登入後會使用的 `sd_my_game_records()`、`sd_avatar_state()`、`sd_is_admin()`、`sd_my_park_discoveries()` 均存在，公開 wrapper 為 invoker 函式；內部私有函式使用受限的 definer 權限與空 `search_path`。
- 查得上述 RPC 允許 `authenticated` 執行、拒絕 `anon` 執行。

這代表目前可以確認登入後的主要資料庫依賴已部署；但仍需真實登入 session 才能驗證 JWT、RLS、個人資料載入及完整頁面初始化。

## 3. 既有資料保留核對

唯讀 COUNT 結果：

| 資料來源 | 筆數 |
|---|---:|
| Supabase Auth 帳號 | 2 |
| `public.sd_profiles` | 2 |
| `public.sd_game_records` | 13 |
| `public.sd_chat_messages` | 0 |
| `private.sd_admins` | 1 |
| `private.sd_park_discoveries` | 1 |

只記錄筆數，不輸出電子郵件、玩家 ID、暱稱或任何帳號個資。這些資料都在既有正式專案內；不得因排查登入而重建或清空。

## 4. RLS 與權限檢查

- 6 張目前可見的 public／private 專案資料表都已啟用 RLS。
- `sd_profiles` 有建立／讀取／更新自己的資料政策。
- `sd_game_records` 有只允許玩家新增自己紀錄的政策。
- `sd_chat_messages` 有已登入非管理員玩家的讀取／新增政策。
- `private.sd_park_discoveries` 的直接資料表政策刻意拒絕所有直接存取，透過已授權 RPC 操作。
- `private.sd_admins` 與 `private.sd_avatar_catalog` 啟用 RLS 且沒有直接存取政策；目前這代表預設拒絕直接讀寫，並非應該為了消除 lint 提示而開放。
- 未發現允許 `anon` 執行上述玩家／管理員 RPC 的權限。

## 5. 已發現的待修正項目

### P0｜資料庫遊戲 ID 限制落後於目前網站

目前網站的主要遊戲清單包含：

- `moon`
- `cipher`
- `orbit`
- `shooting-range`
- `mirror-house`

但正式資料庫 `sd_game_records` 的 CHECK constraint 仍只允許舊主要遊戲 `moon`、`cipher`、`orbit`，加上四款星芽遊戲；category 對應的 constraint 也未納入 `shooting-range` 與 `mirror-house`。

**影響：** 新版霓虹神射手及幻影鏡屋結束時，前端將成績寫入 `sd_game_records` 可能遭 CHECK constraint 拒絕。這不會阻止 Auth 登入，但會使新遊戲成績同步失敗。

**建議處理：** 先保留既有紀錄，為正式 constraint 設計向後相容的 migration，於隔離環境驗證所有既有及新增 ID、分類、回復策略後，再提交正式變更審核。依 `AGENT.md`，未取得使用者明確批准前不可直接修改正式資料庫。

### P1｜密碼外洩防護尚未啟用

Supabase Security Advisor 回報 Leaked Password Protection Disabled。建議由專案擁有者在 Auth 密碼安全設定啟用，降低使用已知外洩密碼的風險。

參考：[Supabase 密碼安全與外洩密碼防護](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection)。

### P2｜索引提醒

- `public.sd_chat_messages.user_id` 外鍵缺少對應索引。
- Advisor 回報 4 個索引目前未被使用。

這些是效能提示，不等於登入故障。應先觀察實際查詢與流量，不宜為了清掉提示就刪除可能仍有用途的索引。參考：[Supabase Database Linter](https://supabase.com/docs/guides/database/database-linter)。

## 6. Migration 追蹤

正式資料庫目前回報 **11 筆已套用 migrations**；Repository 的 `supabase/migrations` 目前只追蹤到 1 個 SQL 檔。這與過往 Security Review 所記錄的追蹤落差一致。

- 不要重新套用整份 `supabase/schema.sql`。
- 不要因 Repository 檔案不足就重建資料庫。
- 先補齊各已套用版本的來源與 schema 差異對照，才提出未來 migration。
- 本次未執行任何 migration。

## 7. Auth 設定與端到端驗證仍待確認

目前可從 Repository 確認網站使用既有的 Supabase Project URL 與公開 Publishable key，且前端 redirect URL 是目前 GitHub Pages 的完整路徑。可是目前連線工具沒有提供 Authentication Dashboard 設定的唯讀入口，因此以下項目**尚未被實際核實**：

1. Site URL 應為 `https://edward11031709.github.io/Starry-Dreamland/`。
2. Redirect URLs allow-list 應包含同一個完整 URL。
3. Email provider 是否啟用、是否要求 Email confirmation。
4. 信件寄送服務是否受內建寄件限制影響，或已配置自有 SMTP。

Supabase 官方說明：

- [Password-based Auth](https://supabase.com/docs/guides/auth/passwords)：託管專案預設要求 Email confirmation；註冊可在沒有立即 session 時要求使用者先完成信箱驗證。
- [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)：`emailRedirectTo` 必須符合 allow-list，Site URL 是未指定 redirect 時使用的預設位置。

### 前端診斷注意

目前 `cloudLogin()`／`cloudRegister()` 在 Auth API 成功後，會繼續呼叫 `loadCloudPlayer()`。它還要讀取個人 profile 並呼叫遊戲紀錄、外觀、管理員及探索資料 RPC。如果這些資料載入失敗，現有錯誤呈現可能讓玩家誤以為「登入／建立帳號」本身失敗。

建議把流程拆成兩個階段顯示：

- **帳號驗證成功**：Supabase 已回傳有效 user/session。
- **旅人資料載入**：profile、遊戲紀錄及其他模組逐一載入，失敗時明確顯示是哪個模組失敗，並允許重試，不要求玩家重複註冊。

本次沒有使用虛構電子郵件建立測試帳號，也沒有使用任何真實帳號密碼，因此仍需在專案擁有者確認 Auth URL／Email 設定後，使用真實測試帳號完成註冊、驗證信、登入、登出及密碼重設驗收。

## 8. 本次結論

- **已處理：** 原專案由 `INACTIVE` 恢復至 `ACTIVE_HEALTHY`。
- **已確認：** 登入所需主要資料表與 RPC 存在，RLS 已啟用，既有資料仍在。
- **已發現：** 主要遊戲 ID CHECK constraint 落後網站，會影響兩款新遊戲的成績寫入。
- **待完成：** Auth Dashboard URL／Email／SMTP 核對、真實帳號端到端測試、遊戲 ID constraint migration 審核、password leak protection 設定。
- **未做：** 未修改 schema、RLS、RPC、migration、帳號、成績、星塵、服裝所有權或任何正式玩家資料。



## 9. 使用者改為 Active 後的再次驗證（2026-12-15 06:47 UTC）

使用者回報已將專案狀態改為 Active。重新透過 Supabase 專案 API 查詢，狀態為 **`ACTIVE_HEALTHY`**。在此後的 Auth logs 查得一組成功流程（未讀取或輸出 email、user ID、IP 等個資）：

- 06:47:40 UTC：Email confirmation request 回應 HTTP 200，Auth event 為 `user_confirmation_requested`，並出現 `mail.send`／`mail_type=confirmation`。
- 06:47:53 UTC：Auth event 為 `user_signedup`，後續 `Login` 訊息的方式為 `implicit`；同一時點記錄有 HTTP 303 redirect 與 HTTP 200 request completed。
- 最新資料彙總：Auth 帳號 3 筆、profile 3 筆、遊戲紀錄 13 筆、管理員 1 筆；Auth users 中沒有缺少 profile 的帳號。相較服務恢復前的基準 2 個帳號／2 個 profiles，新增 1 個已確認且有登入時間的帳號。

**判讀：** Active 之後至少有一組 Email 建立帳號、確認信寄送及登入流程成功完成；時間與使用者回報修改 Active 後的測試時點相符，很可能就是使用者剛剛的測試。此證據表示 Supabase Auth 已能工作，不代表已用每個既有帳號逐一測完。若目前畫面仍顯示 failed，優先檢查前端登入後的旅人資料載入／redirect／舊 session 狀態，而不是再重建 Auth 使用者或資料庫。

當時記錄的遊戲 ID 相容性問題已於第 10 節所列 migration 修正；此處保留為修正前的歷史判讀。


## 10. 2026-12-15：新遊戲成績相容性已修正

使用者明確授權後，已對原有正式 Supabase 專案套用 migration：

- Migration version：`20261215070246`
- Migration name：`add_shooting_range_and_mirror_house_game_ids`
- 變更範圍僅限 `public.sd_game_records` 的兩個 CHECK constraints。
- `sd_game_records_game_id_check` 現在允許既有七款遊戲及 `shooting-range`、`mirror-house`。
- `sd_game_category_matches` 現在將 `shooting-range`、`mirror-house` 納入 `adult`，星芽四款仍只允許 `kids`。
- 套用前查核既有 13 筆遊戲紀錄，違反新規則的紀錄數為 0；套用後兩個 constraint 均 `convalidated=true`。套用後紀錄總數仍為 13，沒有新增測試紀錄、沒有更新或刪除任何舊資料。
- 相同 migration SQL 已同步放入 Repository：`supabase/migrations/20261215070246_add_shooting_range_and_mirror_house_game_ids.sql`；`supabase/schema.sql` 的初始建表限制也已對齊現行遊戲 ID。

### 前端登入診斷同步修正（已於 PR #72 合併並發布）

- Supabase Auth 驗證成功後，如果讀取 `sd_profiles`、遊戲紀錄、角色狀態、管理員狀態或探索 RPC 失敗，前端現在會清楚顯示「帳號驗證已成功，但旅人資料尚未載入」，而不再誤報帳密驗證失敗。
- 登入 session 會保留，登入頁顯示「重新連線並恢復登入」操作，重新嘗試載入資料；錯誤訊息會標明失敗的資料模組。
- 真正的 Auth 驗證錯誤仍維持原本的錯誤提示。此修正已隨 PR #72 合併並部署到正式 Pages；真正瀏覽器登入驗收仍待使用者實測。

### 尚未能代為調整的 Auth Dashboard 設定

目前可用連線沒有 Authentication URL／Email provider／SMTP／Password security 的設定寫入工具，因此尚不能代替專案擁有者修改 Site URL、Redirect URL、Email confirmation、SMTP 或 Leaked Password Protection。不要把這些項目誤報成已設定；官方設定說明：[Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)、[Password security](https://supabase.com/docs/guides/auth/password-security)。

### Migration 追蹤落差

正式環境目前 12 筆已套用 migrations；Repository 目前追蹤 2 個 migration SQL 檔（原始全域帳號 migration 與本次新增 migration）。其餘歷史 migration 仍待逐筆補齊來源與差異，不可盲目重跑。


### 2026-12-15 07:07 UTC：Auth／成績修正已發布

- PR #72 已合併，merge SHA：`112ff876f36a35f7f7c108cd1034517276743f0a`。
- 正式 Pages Actions run #49485044043 的 validate／deploy job 均成功；artifact ID `16852437266` 的 `release.json` commit 與 merge SHA 一致，published_at 為 `2026-12-15T07:06:59Z`。
- 前端現在區分 Auth API 失敗與 Auth 成功後的旅人資料初始化失敗，會指出 profile／遊戲紀錄／角色／管理員／探索模組，並保留 session 提供重新載入。
- 兩款新遊戲的正式資料庫 CHECK constraints 已修正；現有 13 筆紀錄未改動。PR CI 測試 138 passed／0 failed。
- 目前未完成真實瀏覽器帳號測試；Auth Dashboard URL／Email／SMTP／外洩密碼防護設定尚未能從現有管理連線修改，仍須由 Dashboard 確認。
- 正式環境 12 筆 migrations、Repository 2 個 SQL 檔；其餘歷史 migration 尚待補齊追蹤，沒有執行任何歷史重跑。
