# 星夢樂園版本發布流程

## 核心原則

- `main` 是待發布候選程式碼，不等同公開網站版本。
- 日常開發只在 `dev/*`／`feature/*` 分支進行；所有成果留在開發分支或 PR。
- 自動化不得合併 PR、推送 `main`、修改 GitHub Pages／Environment 正式設定、觸發 production workflow 或發布正式網站。
- 使用者必須先檢查明確的候選 commit SHA 並明確批准；正式發布只能由使用者本人手動觸發。

## Workflow 分離

- `.github/workflows/ci.yml`：PR 與 `dev/*`／`feature/*` push 的驗證工作；只執行語法檢查與測試，不具備 Pages 部署權限。
- `.github/workflows/pages.yml`：正式發布專用，只接受 `workflow_dispatch`；不得加入 `push`、`pull_request`、排程或其他自動觸發條件。
- production deploy job 必須同時確認事件為 `workflow_dispatch`、ref 為 `refs/heads/main`、actor 為 `Edward11031709`，且 `confirm_release=true`。
- deploy 使用 GitHub `production` Environment。Required reviewers 與允許部署分支必須從 GitHub Settings 實際確認；未查證不得宣稱已受保護。

## 管理員人工發布步驟

1. 檢查 PR 的完整 diff、候選 commit SHA、CI 測試證據、風險與尚未完成的人工驗收。
2. 使用管理員私有預覽檢查 3D 角色、園區、桌機／手機橫向、操作、碰撞與效能；私有預覽為隔離模式，不能證明正式登入、雲端寫入或多人同步。
3. 使用者明確批准該候選 SHA 後，由使用者本人決定是否手動合併 PR 至 `main`。自動化不得合併。
4. 確認 `main` 上的程式碼仍與已批准 SHA 相符後，由使用者本人在 Actions 手動執行「星夢樂園正式發布」，選擇 `main`、填入完全相同的 `approved_commit_sha`，並設定 `confirm_release=true`；若 main 在審核後改變，deploy job 必須跳過。
5. 通過 `production` Environment 審核後才可部署。
6. 檢查同一筆 Actions run 的 validate／deploy job，並核對公開網站 `release.json` 的 commit SHA。只有完成這些檢查才能記錄為已發布。

## 舊版與回復

- 每次正式發布記錄日期、workflow run、實際部署 commit SHA、結果及上一個可回復版本 SHA。
- 回復時建立並驗證 revert PR，再由使用者審核及手動觸發正式發布。
- 程式版本回復不執行 Supabase migration rollback，不改動玩家帳號、星塵、服裝、遊戲紀錄或聊天資料。

## 私有預覽與存取限制

- PR CI 不部署 GitHub Pages，也不取得 Supabase service-role secrets。
- 私有預覽使用 Supabase Private Storage bucket `sd-admin-previews`，搭配 `sd-admin-preview` Edge Function。只有登入後通過資料庫 `sd_is_admin()` 驗證的管理員才能取得 5 分鐘短效檔案 URL。
- 候選 commit 只匯入允許的靜態檔案，不執行候選程式碼、套件安裝或建置命令。
- 管理中心可選擇頁內快速預覽或另開全螢幕測試分頁；兩者都以不含 `allow-same-origin` 的 sandbox iframe 開啟，不共享正式登入 session 或 localStorage。預覽以訪客模式運行，不測試需要正式雲端寫入的功能。
- bucket、Edge Function 尚未完成 owner 設定與部署前，管理中心會顯示設定錯誤，不會回退到公開預覽網址。
- 詳細設定：`docs/ADMIN_PREVIEW_SETUP_zh-TW.md`。

## 發布前檢查

- CI 全部成功，且沒有未解決衝突或安全警告。
- 管理員已實際驗收桌機與手機版，並明確批准指定 SHA。
- GitHub main branch protection／rulesets 與 production Environment Required reviewers 已實際核實。
- 確認沒有把尚未完成的功能標成已上線。
- 確認 Supabase 相容性；未經另行批准不執行資料庫寫入。
