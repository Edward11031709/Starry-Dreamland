# 星夢樂園版本發布流程

## 目標與每日節奏

每日上午 10:00（Asia/Taipei）執行開發與發布檢查。每天有實質、低風險且通過完整 CI 的更新才發布；沒有值得發布的改動、測試失敗、衝突或風險未解決時，不建立空提交、不發布空版本。

## 分支與正式環境

- `main`：目前已整合的正式候選程式碼；是否已對玩家公開，必須以成功的 Pages deploy run 與 `release.json` commit SHA 核對，不能只看 main HEAD。
- `dev/*`、`feature/*`：日常開發分支。所有程式修改先從最新 main 建立分支，再透過 PR 回到 main；禁止直接提交 main。
- PR 事件只執行語法與測試驗證，不直接部署公開網站。
- `.github/workflows/pages.yml` 在 main push 時先執行 validate；只有事件 actor 是 Repository owner `Edward11031709` 且 validate 成功時，才會進入 Pages deploy。非 owner 的 main push 不會因這個條件發布。
- workflow_dispatch 是 owner 的重新發布／緊急發布入口：必須選擇 `main`、由 `Edward11031709` 執行並設定 `confirm_release=true`。
- 部署工作使用 GitHub `production` Environment 並產生 `release.json`。目前不能僅憑 workflow YAML 宣稱 Environment 已具備 Required reviewers 或分支限制；這些 GitHub Settings 必須另行實際核實。

## 日常低風險自動發布

使用者已授權每日自動發布下列低風險更新：既有模型的漸進式細節、非破壞性材質／貼圖與光影精修、一般 UI 小修、文件及普通 bug fix。

1. 從最新 main 建立 feature 分支，保持單一清楚的變更範圍。
2. 執行 JavaScript／首頁 inline scripts／Supabase Edge Function（如有修改）語法檢查及 `node --test tests/*.test.mjs`。
3. 建立 Ready for review（非 Draft）的 main PR，檢查 head SHA、CI、mergeable 狀態、授權及資料／效能風險。
4. 僅當變更確屬上述低風險範圍、完整 CI 通過、無衝突且無未解決風險時，才可依使用者授權自動合併。
5. 合併觸發 owner main push workflow；必須再確認同一 SHA 的 validate 與 deploy 都成功。部署失敗時不得宣稱上線，應保留上一個可用版本並回報。

每日沒有實質改進或任何一項檢查不通過，就停止發布；不能為了維持每日頻率而硬湊版本。

## 重大變更：先預覽、再批准

下列事項不屬於每日低風險自動發布授權：

- 整體園區畫風重製、主城堡／主地標／大型設施全面替換。
- 角色本體、骨架或整套角色模型重製。
- 鏡頭、移動、碰撞、手機操作或重要玩法規則改動。
- 可能造成明顯載入、GPU、記憶體或手機 FPS 風險的變更。
- 帳號、管理員權限、Supabase schema／RLS／RPC／migration、星塵、服裝所有權或正式玩家資料變更。

這些工作先留在 feature PR，提供差異與可用的管理員私有預覽，等待使用者對該項重大候選明確批准後，才可合併及發布。CI 成功不等於真實 WebGL 美術、碰撞、手機操作或 FPS 已驗收。

## 私有預覽與管理中心

- 有設定完成時，使用管理中心與 Supabase Private Storage／`sd-admin-preview` Edge Function 提供短效、管理員授權的私有候選預覽。
- 私有預覽不放在公開 GitHub Pages，不與正式網站共享登入 session／Cookie／localStorage。
- 私有預覽以訪客隔離方式運行；不得用它宣稱正式登入、雲端寫入或多人同步已通過測試。
- 不得將 GitHub 寫入 Token、Supabase service-role／secret key 放入前端、Repository 或公開 build。
- 私有預覽設定細節見 `docs/ADMIN_PREVIEW_SETUP_zh-TW.md`。

## 發布紀錄與回復

- 每次重要正式發布記錄日期、PR、merge commit SHA、Actions run、validate／deploy 結果、實際發布 SHA 及上一個可回復版本。
- `release.json` 是部署 artifact 內由 workflow 產生的公開版本識別；應在部署後核對其 commit 與 workflow 部署來源一致。若無法讀取 endpoint，必須如實標示未完成二次核對。
- 回復時建立回復 PR，驗證後再依 owner main push 條件部署；程式碼回復不等於資料庫回滾。
- 嚴禁回滾／重設玩家帳號、星塵、服裝所有權、遊戲紀錄、聊天或探索資料；不得未經批准執行 migration／DDL／RLS／RPC。

## 發布前後檢查

- PR 事件 validate 成功，合併後 main push 的 validate 與 deploy 同一筆 run 都成功。
- 確認部署來源 SHA 與公開 `release.json` 一致；若 endpoint 不可讀，明確記錄限制。
- 桌機與手機橫向 WebGL 實際視覺、操作、碰撞及 FPS 需另行驗收；語法與結構測試不能代替實機驗收。
- 更新 `docs/RELEASE_STATUS.md`，區分已合併、已部署、尚待人工視覺驗收及未完成項目。
