# 星夢樂園正式發布檢查表

## A. 開發候選

- [ ] 修改位於獨立 `dev/*`／`feature/*` 分支，基底為最新 main。
- [ ] PR 只包含一個可清楚審查的主題，目標為 main。
- [ ] JavaScript、Supabase Edge Function、首頁 import map／inline script 及 Node tests 全部通過。
- [ ] 無未解決衝突、外部素材授權問題、重大效能風險或正式資料變更。
- [ ] 自動化只更新開發分支／PR；沒有合併 PR、推送 main 或觸發 production workflow。

## B. 管理員驗收

- [ ] 使用指定 commit SHA 開啟管理員私有預覽。
- [ ] 角色檢查正面、左右 45 度、側面、背面及不同髮型／服裝。
- [ ] 園區檢查近景／遠景、入口朝向、材質、陰影、碰撞、搭乘與遊戲流程。
- [ ] 檢查桌機與手機橫向畫面、載入、FPS、記憶體及 fallback。
- [ ] 確認私有預覽的隔離限制；不以它證明正式登入、雲端寫入或多人同步。
- [ ] 使用者明確批准該候選 SHA；未批准不得進入正式發布流程。

## C. 正式發布（只能由使用者手動執行）

- [ ] 使用者本人決定是否將已批准 PR 合併至 main；自動化不得合併。
- [ ] 確認 main HEAD 與已批准候選 SHA 一致。
- [ ] GitHub Pages production workflow 僅由 `workflow_dispatch` 觸發。
- [ ] 手動執行時選擇 `main`，填入已批准的完整 `approved_commit_sha`，並將 `confirm_release=true`；SHA 不相符時 deploy 必須跳過。
- [ ] deploy job 驗證 actor 為 `Edward11031709`、ref 為 `refs/heads/main`，且通過 production Environment 審核。
- [ ] 同一筆 workflow run 的 validate 與 deploy job 均成功。
- [ ] 公開網站 `release.json` 的 commit SHA 與已批准的 main SHA 一致。

## D. 發布紀錄與回復

- [ ] 更新 `docs/RELEASE_STATUS.md`：日期、run ID、部署 SHA、結果及上一個可回復 SHA。
- [ ] 回復時建立並驗證 revert PR，由使用者審核後手動發布。
- [ ] 不 rollback Supabase，不重設帳號、星塵、服裝、遊戲紀錄、聊天或探索資料。

## 明確禁止

- 不得把網站 ZIP 或檔案直接上傳／提交至 main。
- 不得由自動化合併 PR、推送 main、觸發 production workflow 或發布。
- 不得把 PR CI、私有預覽或 main SHA 誤報為正式發布。
- 不得未經明確批准執行 Supabase migration、修改 schema／RLS／RPC、寫入正式玩家資料、調整星塵或花費星塵。
