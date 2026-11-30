# 星夢樂園正式發布檢查表

## A. 一般低風險更新

- [ ] 修改位於獨立 feature 分支，基底為最新 main。
- [ ] PR 只包含單一、低風險範圍，目標為 main。
- [ ] JavaScript、Supabase Edge Function、首頁 import map／inline script 及所有 Node tests 全部通過。
- [ ] 無未解決衝突、外部素材授權問題、重大效能風險或正式資料變更。
- [ ] 在持續維護授權範圍內合併 PR；合併後確認 owner 的 main push workflow 成功。

## B. 重大變更（必須先人工測試）

下列任何一項都不可直接套用例行自動發布：完整動漫角色模型／骨架改版、主城堡或整體園區畫風改版、大型設施模型替換、相機／碰撞／移動重設、重大玩法變動、明顯 GPU／手機 FPS 風險，以及 Supabase／帳號／權限／星塵／服裝所有權／玩家資料變更。

- [ ] 候選保留於 feature PR，未發布到公開 Pages。
- [ ] 使用管理員私有預覽檢查角色正面、左右 45 度、側面、背面及不同髮型／服裝。
- [ ] 檢查園區近景／遠景、入口朝向、材質、陰影、碰撞、搭乘與遊戲流程。
- [ ] 檢查桌機與手機橫向畫面、載入、FPS、記憶體及 fallback。
- [ ] 使用者明確批准該重大變更合併與發布。
- [ ] 合併後確認 owner main push 的 validate／deploy 都成功。

## C. Workflow 與安全

- [ ] PR 事件只驗證，不部署。
- [ ] 只有 owner `Edward11031709` 對 main 的 push 在 validate 成功後可部署。
- [ ] 手動 workflow_dispatch 必須是 main、owner 執行且 confirm_release=true。
- [ ] deploy 使用 production Environment；Required reviewers 與允許部署分支狀態須實際查核，未核實不得宣稱完整保護。
- [ ] 沒有把 secrets、service-role key、資料庫密碼或管理員憑證放進前端。
- [ ] 沒有未經明確批准的 Supabase migration／正式資料寫入／星塵調整／服裝所有權變更。

## D. 發布後核對

- [ ] 同一個 workflow run 的 validate 與 deploy job 均成功。
- [ ] 公開網站 `release.json` 的 commit SHA 與已核准 main SHA 一致。
- [ ] 強制重新整理，抽查首頁、登入入口、3D 世界、主要遊戲及手機橫向版。
- [ ] 更新 `docs/RELEASE_STATUS.md`：日期、run ID、部署 SHA、結果及上一個可回復 SHA。

## E. 回復

- [ ] 建立並驗證 revert PR，僅回復程式碼。
- [ ] 由 owner 合併後，依 owner-only main push workflow 部署回復版。
- [ ] 不 rollback Supabase，不重設帳號、星塵、服裝、遊戲紀錄、聊天或探索資料。

## 明確禁止

- 不得把網站 ZIP 或檔案直接上傳／提交至 main。
- 不得把 PR CI、私有預覽或 main SHA 誤報為正式發布。
- 不得將重大角色／場景／玩法改版視為一般低風險更新。
