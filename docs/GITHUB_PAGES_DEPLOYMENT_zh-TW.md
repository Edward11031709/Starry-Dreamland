# GitHub Pages 開發與正式發布流程

本專案以根目錄 `index.html` 作為入口，由 `.github/workflows/pages.yml` 負責驗證與部署。開發分支、PR 驗證及正式網站發布彼此分離。

## 日常低風險更新

一般文件修正、非破壞性介面小修及明確授權的普通錯誤修正，依序採用：

1. 從最新 `main` 建立獨立 `feature/*` 分支。
2. 建立目標為 `main` 的 PR，說明變更、風險與測試。
3. GitHub Actions 必須完整通過；有失敗、衝突、外部資產授權疑慮或資料安全影響時不得合併。
4. 在持續維護授權範圍內，低風險 PR 可直接合併。合併後的 `main` push 會再執行驗證；僅 owner `Edward11031709` 觸發的 `main` push 才會執行 Pages 部署。
5. 發布後核對 Pages deploy job 與公開 `release.json`，再更新 `docs/RELEASE_STATUS.md`。

PR 本身只執行驗證，PR branch、其他帳號的 push、非 main 分支及非 owner 事件均不應部署公開網站。

## 重大變更：先測試再發布

以下項目一律視為重大變更，不使用例行自動發布授權：

- 角色本體、骨架、臉部系統或整套角色美術改版。
- 主城堡、主要設施、整個園區的場景畫風／大型模型替換。
- 相機、移動、碰撞、手機操作或主要遊戲流程重設。
- 可能明顯影響載入、GPU／記憶體或手機 FPS 的大型資產與渲染改動。
- 帳號、管理員權限、Supabase schema／RLS／RPC／migration、星塵、服裝所有權或正式玩家資料的改動。

這些變更先留在 feature PR，透過管理員私有預覽供使用者檢查桌機、手機橫向、角色正／側／背面、遊戲流程與效能。只有使用者明確批准合併／發布後才可進入 main。私有預覽是隔離模式，不能代替正式登入、雲端寫入或多人同步驗收。

## Workflow 條件

- `pull_request`：執行語法、測試及首頁必要元件檢查，不部署。
- `push` 到 `main`：先執行相同驗證；只有 `github.actor == 'Edward11031709'` 時，驗證成功後才部署。
- `workflow_dispatch`：保留人工重新發布入口，必須使用 `main`、由 owner 執行並明確設定 `confirm_release=true`。
- 部署工作使用 GitHub `production` Environment。Required reviewers 與允許部署分支須從 GitHub Settings 實際確認；不能只因 YAML 引用了 Environment 就聲稱它已受保護。

## 發布後確認

- 確認同一筆 Actions run 的 validate 與 deploy 都成功。
- 開啟正式網站：<https://edward11031709.github.io/Starry-Dreamland/>
- 讀取網站根目錄的 `release.json`，確認 `commit` 等於本次部署的 `main` SHA。
- 強制重新整理，抽查首頁、登入入口、3D 世界、主要遊戲入口及手機橫向版。
- 在 `docs/RELEASE_STATUS.md` 記錄發布日期、run ID、commit SHA、結果及上一個可回復版本。

## GitHub Pages 與安全

- 不得把 ZIP／網站檔案直接上傳或提交至 `main`。
- 日常開發不可任意修改 Repository Settings → Pages、Source、Environment 或部署分支。
- 若 Pages Source、production Environment 或權限設定不符合 workflow 預期，先停止發布並回報差異。
- 不將 GitHub 寫入 Token、Supabase secret／service-role key、資料庫密碼或管理員憑證放進前端或公開 Repository。
- 不因部署而執行 Supabase migration 或變更正式玩家資料；不調整星塵、不更動服裝所有權。

## 回復

若公開版發生問題，建立並驗證 revert PR，再按相同 owner-only 部署條件回復程式版本。程式回復不等於資料庫回滾；不得重設或回復玩家帳號、星塵、服裝所有權、遊戲紀錄、聊天或探索資料。
