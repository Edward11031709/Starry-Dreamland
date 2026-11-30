# GitHub Pages 開發與正式發布流程

本專案以根目錄 `index.html` 作為入口。開發 CI 與正式 Pages workflow 必須分離；正式網站不接受任何自動部署事件。

## 日常開發

1. 從最新 `main` 建立獨立 `dev/*`／`feature/*` 分支。
2. 在開發分支完成一個範圍可控的工作，更新必要文件並執行測試。
3. 建立或更新 PR，提供變更摘要、測試證據、候選 SHA 與私有預覽驗收步驟。
4. `.github/workflows/ci.yml` 可在 PR 與開發分支 push 時執行語法及測試；它不得有 Pages 部署權限或部署步驟。
5. 自動化不得合併 PR、推送 `main`、修改正式 Pages／Environment 設定或觸發 production workflow。

## 正式發布：只允許使用者手動觸發

- `.github/workflows/pages.yml` 只接受 `workflow_dispatch`，不得加入 `push`、`pull_request`、排程或其他自動觸發條件。
- 使用者必須先檢查完整候選 SHA、PR diff、CI、私有預覽及測試限制，並明確批准該候選版本。
- 使用者本人決定是否將已批准 PR 合併到 `main`；自動化不得合併。
- 使用者本人再從 GitHub Actions 手動執行正式發布，選擇 `main`、填入已批准的完整 `approved_commit_sha` 並將 `confirm_release=true`；若 main HEAD 已變動，deploy job 不得執行。
- deploy job 必須驗證事件為 `workflow_dispatch`、actor 為 `Edward11031709`、ref 為 `refs/heads/main`，且通過 GitHub `production` Environment 審核。
- Required reviewers 與允許部署分支須從 GitHub Settings 實際確認；不能只因 YAML 引用了 Environment 就聲稱已受保護。

## 發布後確認

- 確認同一筆 Actions run 的 validate 與 deploy 都成功。
- 開啟正式網站：<https://edward11031709.github.io/Starry-Dreamland/>
- 讀取網站根目錄的 `release.json`，確認 `commit` 等於已批准的 main SHA。
- 強制重新整理，抽查首頁、登入入口、3D 世界、主要遊戲入口及手機橫向版。
- 在 `docs/RELEASE_STATUS.md` 記錄發布日期、run ID、commit SHA、結果及上一個可回復版本。

## GitHub Pages 與資料安全

- 不得把 ZIP／網站檔案直接上傳或提交至 `main`。
- 不得把 GitHub 寫入 Token、Supabase secret／service-role key、資料庫密碼或管理員憑證放進前端或公開 Repository。
- 不因部署而執行 Supabase migration 或變更正式玩家資料；不調整星塵、不更動服裝所有權。
- 若 Pages Source、production Environment 或權限設定不符合 workflow 預期，停止發布並回報差異。

## 回復

若公開版發生問題，建立並驗證 revert PR，由使用者審核後再手動觸發正式發布。程式回復不等於資料庫回滾；不得重設或回復玩家帳號、星塵、服裝所有權、遊戲紀錄、聊天或探索資料。
