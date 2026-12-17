## 2026-12-17：評分用訪客帳號管理流程（已正式發布）

- PR #75「新增管理員限定的評分訪客帳號建立流程」已 squash merge；main SHA：`61095e194dff13127e135bfcf14b3d9f68d05a6b`。PR validate run #49981521676 成功，Node tests **145 passed／0 failed**，JavaScript 語法檢查通過。
- Owner main push Pages run #49981603637 的 validate 與 deploy 均成功。Pages artifact ID `17082049491`，ZIP SHA-256 `da5192c2138d3406153452d497350640ff6b37786ede44e59938add5af9d8a97`；解開 artifact.tar 後確認 `release.json`：commit `61095e194dff13127e135bfcf14b3d9f68d05a6b`、published_at `2026-12-17T05:11:58Z`、ref `main`。另確認 artifact 內含管理中心訪客帳號表單及 `sd-admin-create-guest` invoke，沒有把使用者提供的密碼寫入 HTML。
- Supabase Edge Function `sd-admin-create-guest` 已部署 ACTIVE version 1，`verify_jwt=true`。函式再次以使用者 JWT 呼叫 `sd_is_admin()`，只允許建立固定 email `guest@example.com`、暱稱 `訪客帳號`；使用 Auth Admin API 確認 email，並 upsert `sd_profiles`。不授予管理員權限，不修改 schema／RLS／RPC。
- 若信箱已存在，回傳衝突且不會重設密碼。密碼由管理員在管理中心當次輸入，不提交至 GitHub／文件。
- **帳號建立狀態：** 發布前唯讀查詢確認此 email 尚不存在；正式建立動作需管理員登入管理中心後按「建立評分訪客帳號」並輸入密碼才會執行。本次發布確認的是安全建立入口與後端已上線，不把尚未執行的 Auth createUser 誤報為帳號已建立。
- 上一個可回復公開 SHA：`b9e91de25ea59663f7ac84c4a84d41f249d3fb8c`。

## 2026-12-17：軌道接線座標導引、星礦障礙與能源進度（已正式發布）

- PR #74（`feature/orbit-navigation-puzzle-20261215`）原候選 HEAD：`08c6fcaa76dbce639e4f0331a661ecaa34b8c5f3`；使用者於 2026-12-17 明確要求直接修改並發布，因此依其當次指示略過原定人工預覽驗收步驟。PR squash merge／main SHA：`b9e91de25ea59663f7ac84c4a84d41f249d3fb8c`。
- PR validate run #49486278855 成功，Node tests **142 passed／0 failed**；程式語法檢查通過。
- Owner main push Pages run #49980934246（ID `49980934246`）validate 與 deploy 兩個 job 均成功。Pages artifact ID `17082409409`，ZIP SHA-256 `34b35633c64edbee9c8033694cc142ddf3230dac228fff19af8e30cda4e16626`；已下載並解開 artifact.tar，確認 `release.json`：commit `b9e91de25ea59663f7ac84c4a84d41f249d3fb8c`、published_at `2026-12-17T05:06:46Z`、ref `main`，與部署 SHA 完全一致。
- 玩法內容：5×5 軌道接線加入 A1–E5 座標、入口／出口位置提示、兩個不可旋轉且不覆蓋正解路徑的星礦障礙，以及供能欄數／節點進度。保留既有遊戲 ID `orbit`、120 秒回合、計分與 Supabase 紀錄格式。
- 固定亂數種子自動測試 128 組路徑；未修改 Supabase schema／RPC／帳號、成績、星塵、服裝所有權或既有玩家資料。
- **實機驗收限制：** 依使用者當次明確指示直接發布；仍未取得真實 WebGL 截圖及桌機／手機橫向實機操作證據，因此不宣稱已完成人工視覺驗收。若後續發現視覺或操作問題，應只回復程式碼，不回滾玩家資料。上一個可回復公開 SHA：`db6c0637302a5304fb929431abf00c1bd43b2f8f`。

## 2026-12-11：石材低對比礦物顏料暈染（已正式發布）

- 基準 main／公開 SHA：`7910302f6c2f884bb7d8b87168cf08c082e9c02a`；前次 owner push run #322 成功。
- 程式 PR #63（`feature/stone-pigment-wash-20261211`）base=main、draft=false、mergeable=true；最終候選 HEAD `da0c948ce35c430fe618a914840651f8293ad566`，合併前再次確認未變。PR validate run #324（ID `48701955267`）成功，Node tests **122 passed／0 failed**，`js/starry-3d.js`、Supabase Edge Function 與首頁 inline scripts 語法驗證成功。
- PR #63 squash merge／owner main push SHA：`d7717f708f8919694211782e979de8d99626acde`。同一 main push run #325（ID `48701998360`）validate 與 Pages deploy 均成功。
- Pages artifact ID `16482088162`，ZIP SHA-256 `0e81408f267eda6450dbec243a4cb2371f3d23fedd94f3f23d95bd3784fe4305`；已下載 ZIP、解開內部 `artifact.tar` 並核對 `release.json`：commit `d7717f708f8919694211782e979de8d99626acde`、published_at `2026-12-11T02:56:27Z`、ref `main`，與部署 SHA 相同。
- 在既有 stone polygon clip 中加入每石塊固定 seed 的四個低對比不規則礦物 pigment wash；同輪廓同步寫入 albedo 與 height canvas，色彩透明度約 3.5–6%，高度微調透明度 5.5–6%。僅 stone 材質，paving 保持規整；不新增 mesh／draw call／燈光／外部素材／套件。
- 新增石材 wash 回歸斷言；無碰撞、通行、鏡頭、操作、設施互動、玩法、帳號、Supabase、星塵、服裝所有權或玩家資料變更。AGENT.md 不需同步。
- **實機驗收限制：** 未取得真實 WebGL screenshot、桌機／手機橫向 FPS 或材質視覺檢查；CI 僅證明語法／結構回歸與正式部署成功，不宣稱人工視覺驗收完成。上一個可回復公開 SHA：`7910302f6c2f884bb7d8b87168cf08c082e9c02a`。

## 2026-12-10：程序化石材手切倒角與高低層次（已正式發布）

- 基準 main／公開 SHA：`afa4801bf4205ca36df79a86b9994c9479c4fb56`；owner main-push Actions run #316（ID `48213906765`）validate／deploy 成功，前一 release.json published_at `2026-12-09T02:32:43Z`。
- 程式 PR #61（`feature/hand-cut-stone-masonry-20261210`）base=main、draft=false、mergeable=true、ahead 6／behind 0；合併前核對 HEAD `61a27ddc1464513805b74e6984fc113d7a99a5cb`。PR validate run #319（ID `48455514611`）成功，Node tests **121 passed／0 failed**，js/starry-3d.js、首頁 inline script 與 Edge Function 語法驗證通過。首輪新增測試曾因 regex 字元未跳脫失敗（119 passed／1 failed），已改用字串斷言並由後續完整 CI 證實修正。
- PR #61 squash merge／公開 main SHA：`9c01b1c9ca5fec7e9498fe877a50a78b87321491`。Owner main push Pages run #320（ID `48455565291`）同一 SHA validate 與 deploy 均成功。
- Pages artifact ID `16357429544`，ZIP SHA-256 `d4abe4bbef8bdd4a4ad12b9cb19839e2208469533e0039ed17dbfc08627349e1`；已下載 ZIP、解開 `artifact.tar` 並檢查 `release.json`：commit `9c01b1c9ca5fec7e9498fe877a50a78b87321491`、published_at `2026-12-10T02:19:57Z`、ref `main`，與 deploy run 一致。
- 在既有 `createPbrSurfaceMaps` 的 stone 分支，把矩形石塊改為確定性微倒角／不等角手切輪廓；同一形狀同步繪製 albedo 與 height map，加入低強度上緣亮面及深色接縫。paving 保留規整鋪面。無外部資產／新依賴，不增加場景 mesh／draw call／燈光。
- 新增 `tests/procedural-stone-chamfer.test.mjs`；更新本文件與 3D Roadmap。未改碰撞、通行、鏡頭、操作、設施互動、玩法、帳號、Supabase、星塵、服裝所有權或玩家資料；AGENT.md 無需同步。
- **實機驗收限制：** 沒有真實 WebGL screenshot、桌機／手機橫向 FPS 或材質視覺檢查，CI 僅證明語法／結構與回歸測試、部署流程成功，不宣稱人工美術驗收完成。上一個可回復公開 SHA：`afa4801bf4205ca36df79a86b9994c9479c4fb56`。

## 2026-12-09：GitHub Pages artifact 一致性防護（候選）

- 已確認 owner main push runs #310（`48213276254`）與 #314（`48213726693`）皆完成 validate，但 deploy-pages 在緊接 upload-pages-artifact 後偶發回報 0 artifacts；同 run 重跑又因同名 artifact 變成 2 件而拒絕部署。這是 workflow artifact metadata 時序／重試交互問題，不能以 PR merged 宣稱上線。
- 候選修正：在 deploy job 增加 `actions: read`，上傳 Pages artifact 後以 GitHub Actions API／GITHUB_TOKEN 輪詢最多 60 秒，僅在精確找到一個未過期 `github-pages` artifact 時呼叫 deploy-pages；若 0 件逾時或多件則 fail closed，避免部署錯誤／歧義 artifact。
- 不更動網站程式、Supabase、正式玩家資料或 Pages 公開權限；僅提高部署可靠性。PR CI 及新的 owner main push Pages validate/deploy 必須成功後才標記發布。

## 2026-12-09：塔樓陽台欄杆曲面貼合（已公開部署）

- 基準公開 main：`30377b64cfd3fd51dbe7db4df825f388587c1968`；低風險程式 PR #57 `feature/tower-balcony-profile-fit-20261209`，base=main、draft=false、mergeable=true；合併前 HEAD `38a9d015b46f90cf8675605856944d9b6bb5ef9a`。
- PR #57 squash merge SHA：`71a6e2cb9fc8e45c491112bfad73aedcb452b98f`。PR validate run #309（ID `48213217778`）成功，完整 Node 測試 **119 passed／0 failed**，JS／Edge Function／首頁 inline script 語法檢查通過。
- 首次 owner main push run #310（ID `48213276254`）validate 成功但 deploy 因同 run artifact metadata 暫時找不到、重試後同名 `github-pages` artifact 重複而失敗；未將其誤報為發布。
- 文件修正 PR #58 合併 SHA `cfa63d5b307a6bcea90c27fa7e7cf289775d2a61` 觸發乾淨 owner main push run #312（ID `48213505174`），validate 與 deploy **均成功**。artifact ID `16240244248`，ZIP SHA-256 `02b53be38841df06703539abd26d17e62829dda292120d885f0216fffeec483e`；已下載解包並檢查 `release.json`：commit `cfa63d5b307a6bcea90c27fa7e7cf289775d2a61`、published_at `2026-12-09T02:29:55Z`、ref `main`，與 deploy run head SHA 一致。
- 美術內容：既有塔樓陽台環線及 16 根欄杆柱改依 Lathe shaft profile 在陽台高度取樣並微量外偏，改善 entasis／收束處欄杆與石軸身間距。僅改裝飾幾何，不更動尺寸／位置、碰撞／通行、操作、玩法、帳號、Supabase 或玩家資料。
- 新增 `tests/tower-balcony-profile-fit.test.mjs`；無外部資產／新依賴。未取得真實 WebGL 截圖、桌機／手機 FPS 或實機碰撞證據，故不宣稱視覺實機驗收完成。


## 2026-12-09：塔樓陽台欄杆貼合收束軸身（低風險候選）

- 基準 main／最近可確認公開 SHA：30377b64cfd3fd51dbe7db4df825f388587c1968（2026-12-08 release.json 與 Pages deploy artifact 已核對）。
- 將既有塔樓陽台環線及 16 根欄杆柱的固定半徑改為依共享 Lathe shaft profile 在陽台高度取樣，再以小幅外偏量定位，避免塔身 entasis／上段收束後，欄杆與石造軸身產生不一致的間距。
- 只修正既有裝飾模型的徑向貼合，不更動塔樓高度、位置、碰撞、可通行範圍、玩家移動／鏡頭、設施互動、玩法或資料。
- 新增 tests/tower-balcony-profile-fit.test.mjs 對 profile 取樣、環線與欄杆定位進行結構回歸驗證；CI 尚待執行。
- 未使用外部素材／新依賴；不修改 Supabase 或正式玩家資料。AGENT.md 無需同步。
- **驗收限制：** 本候選尚未跑 CI，也未取得 WebGL 近景／手機 FPS 實機證據；未合併、未發布。

## 2026-12-07：塔身曲面軸向定位修正（已正式發布）

- 基準 main／公開版：`b979fa703c0961061c1bd79647f09d43630393a9`；低風險 PR #53（`feature/tower-shaft-height-alignment-20261207`）Ready for review、base=main、ahead 3／behind 0、mergeable=true；合併前確認 HEAD `663e60b77bc3e1beb5405c256f79471c8cdd3352`。
- PR #53 squash merge commit／正式公開 SHA：`9badea09cabe7d37ceab3126b14c9da72bd53c3f`。
- PR validate Actions run #301（`47737552753`）成功，PR deploy job skipped；主線 owner push Pages run #302（`47737612146`）validate 與 deploy 均成功，部署 payload 的 `pages_build_version` 明確為 merge SHA。
- Pages artifact ID `16024681771`，SHA-256 `cdd6a04e2227f4b3a4c1be6bac12affc1e7953e17a0369bb83963eb2c37d2c26`；已下載 artifact.tar 並檢查內部 `release.json`：commit `9badea09cabe7d37ceab3126b14c9da72bd53c3f`、published_at `2026-12-07T02:44:34Z`、ref `main`，與 deploy run 一致。
- 修正既有 Lathe 塔身 profile 的垂直定位：profile 本身描述 local y=0..height，原本額外 height/2 位移使塔身與按 `0.48 + fraction × height` 放置的腰線／窗飾／屋頂轉接高度基準不一致；改為 local y=0.48，讓塔身底端、曲面腰線及檐口使用一致錨點。
- 新增 `tests/tower-shaft-height-alignment.test.mjs`；完整 CI Node 測試 **116 passed／0 failed**，並完成 `js/starry-3d.js` 與首頁 inline script 語法檢查。未改碰撞、通行、鏡頭、互動、玩法、帳號、Supabase 或玩家資料；無外部素材／新依賴。AGENT.md 不需同步修改。
- **視覺驗收界線：** 未取得真實 WebGL 桌機／手機橫向截圖及 FPS／實機操作證據；只能確認結構回歸與正式部署，不宣稱人工視覺驗收完成。

## 2026-12-05：學習秘境知識闖關（已正式發布）

- 基準公開 main：`5450cac1ebf890f588af9f89f2dd6c00b10054bb`；開發分支 `feature/learning-arcade-import-20261205`。
- PR #48 已 Ready for review、base=main、無落後 main、mergeable=true；合併前核對 HEAD `a5b1c379f257d685a801d9a11d0015d3cc527de3`，使用 expected-head SHA squash merge。
- PR #48 merge commit：`7de665180688fd029ff5af5efb23089be9194dd4`。PR validate run #288（run ID `47470103788`）成功，deploy job 正確 skipped。
- Owner main push Pages run #289（run ID `47470140171`）validate 與 deploy 均成功；Pages artifact ID `15911370910`，SHA-256 `0523e9a3ed6720cbf78127e1cdcf3361ac0862bda85f695437fd27ac80707e6b`。
- 已下載正式 Pages artifact，確認內含 `learning-zone.html`、`js/learning-deck.js`、新增測試與首頁入口，artifact `release.json` 記錄 commit `7de665180688fd029ff5af5efb23089be9194dd4`、published_at `2026-12-05T02:53:36Z`、ref `main`。
- 新增本機 JSON／CSV／Markdown Q&A 匯入、欄位正規化、去重、領域篩選、遊戲回合、生命／連擊／解答回饋及 JSON 匯出；題庫以 localStorage 保存，不上傳、不寫 Supabase、不入公開排行、不發星塵。
- 從 Pages artifact 解包後補回 workflow 定義供完整 Node 測試執行：`node --check js/starry-3d.js`、`node --check js/learning-deck.js)、`node --test tests/*.test.mjs`，結果 **110 passed／0 failed**。GitHub Actions validate 同樣成功。
- 無新增外部素材／依賴；未更動既有園區移動、碰撞、設施、帳號、多人同步、Supabase 或玩家資料。AGENT.md 不需修訂。
- **驗收限制：** 尚未取得真實瀏覽器 File API／localStorage、桌機與手機觸控的人工畫面測試；Node 與 CI 不代表實機視覺驗收完成。


## 2026-12-05：塔樓石造軸身微曲率已正式發布

- 基準 main／公開版：`5ac8509522e7b0feab19cc93dae9f35b73356ace`；低風險 PR #46 已 squash merge。前一修訂 PR #45 因 CI 快照錯誤關閉（未合併）。
- PR #46 候選 HEAD：`828c6fd4d404b308430f54b744e7cefb8ebc2fba`；正式程式 merge SHA：`d612984ad1b62bf74586267ba7a458e0ac64c66e`。
- PR Actions #280／#281（run IDs `47466827169`、`47466830903`）均成功：JS syntax、Supabase Edge Function syntax、`node --test tests/*.test.mjs` 及首頁 inline scripts 驗證完成；PR deploy job 正確 skipped。
- Owner main push Pages Actions #283（run ID `47466880598`）validate 與 deploy 均成功；Pages artifact ID `15910320513`，SHA-256 `631a33456513ad52773f225059e1388a8c9a33dcf89363dc8040a64e00b75294`。
- 已下載並解開同次 Pages artifact，確認內含 `release.json`：`commit=d612984ad1b62bf74586267ba7a458e0ac64c66e`、`published_at=2026-12-05T02:20:20Z`、`ref=main`。正式公開 SHA 與部署 run 同源一致。
- 將既有塔樓直線截錐 shaft 改為共享 25 點 Lathe profile：底部半徑維持原值、最大 1.5% 微幅 entasis、向既有頂端半徑平滑收束。未改塔高／位置／footprint、碰撞、移動、鏡頭或互動。
- 新增 `tests/tower-shaft-entasis.test.mjs`，更新園區視覺結構回歸測試。沒有外部素材；沒有修改 Supabase、玩家資料、星塵或服裝所有權。
- AGENT.md 不需實質修訂。
- **視覺驗收界線：** CI 是語法與結構／回歸測試；沒有真實 WebGL 截圖、桌機／手機 FPS 或碰撞實機證據，不宣稱已完成人工視覺驗收。


## 2026-12-04：星夢城堡塔尖曲面收束已發布

- 基準 main：`809835f9214510d7f6bcb29f32ab892b43bb6e6a`；PR #44「精修星夢城堡塔尖的曲面收束與屋脊輪廓」已 squash merge。
- PR #44 head：`298eb56203864f41c1c2b278c644306831a4a2db`；merge commit／發布程式 SHA：`fbbd2e9f217680eb979bdccb7f83791b4cb53ffa`。
- PR 驗證 Actions #273（run ID `47254066049`）及 #274（run ID `47254100868`）成功；validate job 全綠、PR deploy job skipped。PR #43 是同一候選的首次 CI 快照，因舊 castle-visual test 固定期待 Lathe 32 segments／舊 Torus 規格而失敗；已更新斷言、關閉失敗快照並以 PR #44 重跑，沒有遺失候選修改。
- main push Pages Actions #275（run ID `47254127002`）同一 SHA 的 validate 與 deploy 均成功；owner `Edward11031709` 執行，正式 Pages artifact ID `15801848287`（SHA-256 `2b9568c8b86951626746fa6fa80d46cb36131310af0e911a977f0cd78776a4cc`）。
- 已發布的改動：尖塔 ogee profile 由 9 個控制節點平滑取樣成 33 個 Lathe profile 點；八道屋脊肋線沿 profile 取樣；四道細環依實際曲面半徑定位。未更動城堡 root、塔身／地點、碰撞、移動、鏡頭、設施互動、玩法、帳號、Supabase 或玩家資料／星塵。
- 新增 `tests/castle-spire-ogee-profile.test.mjs`，並同步既有 `park-visual-overhaul.test.mjs` 的 Lathe radial segments／Torus ring 斷言；Release Status 與 3D Roadmap 已更新。
- 沒有外部模型／貼圖資產；沒有修改 AGENT.md（本次不涉及流程規範變更）。
- **視覺驗收界線：** Actions 的 Node／語法／結構回歸成功；沒有真實 WebGL 截圖、桌機／手機 FPS 或碰撞實機測量，故僅能確認程式部署成功，不能宣稱美術已通過真人視覺驗收。
- 公開 Pages `release.json` endpoint 仍無法由本次 GitHub connector／web 讀取工具取得；部署 SHA 以成功 deploy job 的 `pages_build_version`、run head SHA 及 artifact 關聯核對，endpoint 二次讀取未完成。

---

## 2026-12-04：星夢城堡塔尖曲面收束（候選，低風險輪廓細修）

- 基準：main @ `809835f9214510d7f6bcb29f32ab892b43bb6e6a`；分支 `feature/castle-spire-ogee-profile-20261204`。
- 將五座既有塔尖的直線段 Lathe profile 改為 9 個控制點、Hermite 平滑取樣的 33 點 ogee 式收束輪廓；保持塔身、基座、塔高、位置、碰撞及主要地標結構不變。
- 八條屋脊肋線改沿新曲面取樣，避免直弦在肩部與尖頂離開屋面；原 3 道細環改為 4 道細緻檐口／肩部環線，新增量為每塔一個低成本 Torus，不增加即時燈光。
- 新增 `tests/castle-spire-ogee-profile.test.mjs`，驗證取樣密度、上下端點、有限非負半徑、單調收束及環線半徑取樣。
- 未使用外部資產；不更動碰撞、移動、鏡頭、設施互動、玩法、帳號、Supabase、正式玩家資料或星塵。
- 本候選仍待 PR CI；CI 通過只代表語法／結構回歸。未取得真實 WebGL 截圖、桌機／手機 FPS 或碰撞實機證據，不宣稱完成視覺驗收。
- PR 與部署 SHA 待 CI 後補記；尚未合併／發布。

---

# 星夢樂園版本與發布狀態

## 2026-12-03：舊版園區墨洗筆觸方向變化（低風險候選）

- 基準：main @ `1d7cf5c0db82fba0ed7ba1b14bb1407108247789`；分支 `feature/ink-wash-directional-brush-20261203`。
- 將既有 albedo 墨洗筆觸由單一近水平走向改為可重現的輕微方向變化，保留原有 soft-light 混色、筆觸數量、透明度範圍、PBR normal／roughness 通道與材質套用範圍。
- 未新增 CanvasTexture、bump map、即時燈光或外部資產；不更動幾何、碰撞、移動、鏡頭、設施互動、玩法、帳號、Supabase 或玩家資料。
- 新增回歸斷言檢查方向由固定 seed 決定，避免每次載入產生不一致的材質外觀。
- PR #41 已 Ready for review 並合併；PR Actions run #47023600953 成功（validate 成功、正式部署 job skipped）。Squash merge commit：`84c678beea460cad189f3ead94920f6f2ea7bcb1`。
- 正式 Pages Actions run #269（run ID `47023650750`）由 owner `Edward11031709` 的 main push 觸發；validate 與「發布正式網站」deploy job 均成功，部署來源 SHA：`84c678beea460cad189f3ead94920f6f2ea7bcb1`。已產生 `github-pages` artifact（artifact ID `15680930349`）。
- 公開 `release.json` endpoint 本次仍無法由目前連線讀取，故以相同 SHA 的 validate／deploy 成功及 Pages artifact 作為部署證據；不宣稱已完成 endpoint 二次讀取。
- 真實 WebGL 桌機／手機橫向視覺及 FPS 尚未驗收。

---
# 星夢樂園版本與發布狀態

## 2026-12-02：舊版園區手繪墨洗材質已發布

- PR #39「精修舊版園區手繪墨洗材質」：https://github.com/Edward11031709/Starry-Dreamland/pull/39；分支 `feature/ink-wash-material-pass-20261202`。
- PR 驗證 Actions run #46905117210（run ID `46905117210`）：validate 成功；Node tests、JavaScript 語法與首頁 inline scripts 檢查均通過。
- Squash merge commit：`691a0a1df7c91fd607ba9fabd448da5a5f2fa734`；上一個可回復 main SHA：`c42701c177371924e416dd4489c9753e52ca6a46`。
- 正式 Pages Actions run #46905214343（run ID `46905214343`，2026-12-02 22:39–22:40 Asia/Taipei）：由 owner `Edward11031709` 觸發；validate 與「發布正式網站」deploy job 均成功，來源 SHA 為 `691a0a1df7c91fd607ba9fabd448da5a5f2fa734`。
- 本次只在既有牆面、屋瓦、道路、鋪面、建築頂面與木材的 albedo canvas 原位疊加低對比手繪墨洗筆觸；保留既有 PBR normal／roughness maps，不更動幾何、碰撞、鏡頭、玩法、帳號、Supabase 或玩家資料。
- workflow 已在部署 artifact 中產生 `release.json`；目前工具連線無法直接讀取公開 GitHub Pages endpoint，因此公開檔案的獨立二次讀取尚未確認。以該 run 的 deploy job success 與 head SHA 作為本次部署成功證據，不虛稱已完成 endpoint 二次核對。
- **尚待人工視覺驗收：** 未在真實瀏覽器取得桌機／手機橫向 WebGL 截圖，也未測量 FPS；本次 CI 不代表最終美術已完成。
- PR #36「月見神域／和風動漫旅人」仍是重大整體場景與角色候選，與最新 main 有衝突（dirty），未合併、未發布。PR #38「僅手動核准正式發布」已關閉、未合併，避免與使用者最新每日低風險自動發布授權衝突。

---
## 2026-11-30：舊 PR #27 獨立禮服摺線移植

- PR #27 分支與 main 分歧（ahead 7／behind 59），未直接合併。
- 經比對，髮際線／鬢角與眼尾睫線修改已存在於目前 main；本次只將尚缺少的四道禮服曲面緞面摺線移植到最新 main 候選分支 \`feature/port-avatar-fringe-drape-to-main-20261130\`。
- 以既有 robeProfile 的曲面插值建立摺線，沒有變更外觀保存欄位、帳號、Supabase、星塵、服裝持有權或角色動畫。
- 新增結構測試確認四道摺線隨旅人模型建立；需以此新分支 CI 為準，不沿用過期 PR #27 的舊 CI 結果。
- PR #27 在新 PR 成功整合後可關閉並保留歷史紀錄；其餘重大月見神域改版仍由 PR #36 獨立等待使用者驗收。
- 本項屬既有角色服裝的局部低風險細節補強，合併後可依 owner-only main push workflow 例行自動發布。
-# 星夢樂園版本與發布狀態

## 2026-11-30：PR #33 已合併與例行自動發布政策候選

- PR #33「五種旅人類型臉型與眼型輪廓差異化」已由 owner 核准後合併；squash merge commit：`aa19c986e062319301f9f34b0e5a9940cd674d0b`。CI run #248（46217117530）驗證最新 PR HEAD 成功，Node tests **93 passed／0 failed**；合併後尚未完成 Pages 正式部署核對。
- 本次角色更新依既有 avatarType 提供五種臉型／眼型比例，沒有新增 appearance JSON 欄位，也沒有修改 Supabase schema、帳號、玩家資料、星塵或服裝所有權。它是程序化動漫臉部精修，不是完整高品質動漫骨架角色模型。
- PR #32 的通用臉型已被 PR #33 的五類臉型取代，不再另行合併。PR #27 含舊版髮束／睫線與禮服摺線，分支與目前 main 已分歧；只移植尚未存在的獨立摺線修改，不直接合併整個過期分支。
- PR #34 的手動發布文件修正已由新分支 `feature/owner-approved-routine-pages-release-20261130` 重新整合，並改成「一般低風險更新於 owner 合併、CI 成功後自動發布；重大美術／玩法／效能／資料安全更新先由使用者測試批准」。
- 本分支修改 Pages workflow 加入 owner-only `push: main` 部署路徑；PR 事件仍只驗證，手動 dispatch 仍保留 owner + main + confirm_release=true gate。正式部署使用 production Environment。
- **production Environment Required reviewers 與允許部署分支尚未由目前 GitHub 連線核實；main branch protection API 曾回報 protected=false／rulesets 空。** 此候選不能宣稱 Repository 保護已完備。部署流程仍須以 Actions 實際結果為準。
- 本分支不修改 Supabase、正式玩家資料、星塵、服裝所有權或任何玩家資料，也不會自動發布重大美術候選。

## 2026-11-29 旅人臉型與眼型輪廓候選更新

- GitHub `main` 最新 HEAD：`31bb68aec5a33c284759f48fba23353a0c193989`（PR #31 合併後的主線）；本批沒有更新 main。
- 最近一次成功的正式 Pages workflow_dispatch 仍為 Actions #185（run ID `45029236953`，2026-11-22），部署來源 SHA：`549443d377c5db5e1ad9abb6f045bc90311eeec0`。截至本次讀取的 247 筆 workflow runs，沒有比 #185 更新的成功 workflow_dispatch；Repository Releases 清單為空。公開網站 release.json 未能由目前 GitHub 連線讀回，因此以成功部署 run 的來源 SHA 作為最近可確認版本。
- PR #33「五種旅人類型臉型與眼型輪廓差異化」保持 Open、Ready for review（draft=false）、mergeable=true；分支 `feature/avatar-type-face-profiles-20261127` 由最新 main 建立，基礎 HEAD 為 `ccaa41cb9145f7124bda88bed786009cdb0b917b`。
- 本批角色程式與測試提交：`6f36eecea66c6893080baaeb96dc0df9ef144e04`。依既有五種 `avatarType` 增加五種眼型比例與眼瞼曲線，並與 PR #33 的五種臉型輪廓連動；不新增 appearance JSON 欄位、不改 Supabase RPC／schema／RLS／migration。
- Actions #247（run ID `46217052471`）對上述程式提交成功：Node tests **93 passed／0 failed**；Three.js 語法、Supabase Edge Function 語法、首頁 import map JSON 與 inline JavaScript parse 均通過。正式發布 job **skipped**，沒有 Pages artifact 或正式部署。
- PR #34「修正 GitHub Pages 發布文件並加入安全回歸測試」仍 Open、Ready for review、mergeable=true；最新 Actions #246（run ID `46097098444`）為 94 passed／0 failed。文件修正尚未進入 main。
- Repository API 回報 `main.protected=false`，rulesets 清單為空；branch protection 詳細端點回傳 403，production Environment 清單端點目前無法由此連線讀取。因此目前**不能確認 main／production 已有強制保護或 Required reviewers**；合併與正式發布前應由管理員在 GitHub Settings 核實並設定。
- 本批只修改 PR #33 的角色模型、回歸測試、README 與 3D Roadmap；未修改玩家資料、星塵、服裝所有權或 Supabase 設定，不新增 NPC／假玩家，不合併 PR、不更新 main、不發布正式網站。
- 自動測試不等於真實 WebGL 美術驗收；眼型比例、正面／斜側面自然度、髮型遮擋與手機橫向 FPS 仍待管理員私有預覽檢查。


## 2026-11-27 最新主線、已確認公開版與角色臉型候選

- GitHub `main` 最新 HEAD：`31bb68aec5a33c284759f48fba23353a0c193989`，為 PR #31「升級星夢城堡、旋轉木馬與摩天輪高細節模型」的合併 commit（2026-11-26）。
- 最近一次成功的手動正式發布為 Actions #185（run ID `45029236953`，2026-11-22），workflow dispatch 的部署來源 SHA 為 `549443d377c5db5e1ad9abb6f045bc90311eeec0`；已讀取該 run jobs，檢查與「發布正式網站」兩個 job 均成功。此後 main 有 PR #30、#31 等更新，但未見較新的成功 workflow_dispatch 正式發布紀錄，因此公開版仍以 #185 的 SHA 為最近可確認版本。
- 最新已完成的 PR Actions run 為 #243（run ID `45931207037`），對文件同步後的 PR #33 HEAD `4e6018044674ff53baeab8a6126d5786e353e3b9` 成功：Node tests **92 passed／0 failed**，語法、首頁 import map JSON 與 inline JavaScript 檢查通過；正式部署 job skipped，沒有 Pages artifact 或正式部署。
- PR #32 仍 Open、Ready for review，但 base SHA `631b2b7ddc1e35b379127b675c04e869a0d1f1b7` 相較目前 main 落後 18 commits，compare status 為 diverged、mergeable=false；不要直接合併。PR #27 仍 Open、Ready for review，base SHA `61a0f5d6fcafb7122a1f14d9285a191280b9ddd3` 相較目前 main 落後 57 commits，同樣 diverged、mergeable=false。
- 本輪新候選分支：`feature/avatar-type-face-profiles-20261127`，由最新 main @ `31bb68aec5a33c284759f48fba23353a0c193989` 建立；把臉型輪廓直接整合到目前主線程式，並依既有五種 `avatarType` 顯示五種細微臉型，不新增資料欄位。
- PR #33「五種旅人類型臉型輪廓差異化」已建立為 Open、Ready for review、mergeable=true；程式實作 commit `6e0300060b8eb90a568661f41cc4f486cdf1fafe` 的 Actions #242 成功，文件同步後 HEAD `4e6018044674ff53baeab8a6126d5786e353e3b9` 的 Actions #243 再次成功；兩輪均為 Node tests **92 passed／0 failed**，正式發布 job skipped，沒有 Pages artifact。
- 正式發布保護狀態：Repository rulesets API 回傳空清單；main branch protection API 回傳 403（連線缺少讀取權限）；production Environment Required reviewers 端點亦無法由目前連線讀取。不得宣稱 main／production 已完整受保護，需管理員在 GitHub Settings 核實。
- 最近成功正式發布的 SHA 與最新 main SHA 不同；合併 PR 不等於發布。日常開發仍只在獨立 feature 分支，正式網站不會由此候選更新。

## 2026-11-22 最新主線、公開版與手遊級視覺候選

- 最新 `main` HEAD：`549443d377c5db5e1ad9abb6f045bc90311eeec0`；PR #23「系統性升級星夢樂園 3D 建築、景觀與遊樂設施」已合併。
- owner 於 2026-11-22 手動執行 Actions #185（run ID `45029236953`），檢查 job 與「發布正式網站」步驟均成功，部署目標為 `main` @ `549443d377c5db5e1ad9abb6f045bc90311eeec0`。此為目前確認的公開版來源。
- 新候選分支：`feature/mobile-game-visual-fidelity-20261122`，從最新主線 SHA 建立。目標是提升渲染與材質品質，不把前一輪增加程序幾何細節誤當作已達手遊級視覺。
- 本候選變更包含獨立 Albedo／Normal／Roughness 貼圖、PMREM 環境反射、選擇性高光光暈、柔邊接觸陰影、行動裝置後處理解析度分級，以及減少裝飾燈即時 PointLight 數量。
- 本候選尚未完成真實 WebGL shader／視覺／FPS 驗收；尚未匯入外部 GLB 模型或外部貼圖，因此不能宣稱模型本身已達手遊資產品質。
- 不修改 Supabase schema、RLS、RPC、migration、Auth 或任何正式玩家資料；不修改星塵、服裝所有權、遊戲紀錄、聊天或探索資料。
- PR #24「升級星夢樂園手遊級 PBR 材質與電影感渲染」已建立為 Ready for review（非 Draft），目前 open、尚未合併；基底為 main @ `549443d377c5db5e1ad9abb6f045bc90311eeec0`。
- PR #24 最新 HEAD：`d640fe93094fc537c90449d06be70985767f559e`；變更 4 個檔案（Three.js 渲染、7 項新增結構測試、3D Roadmap、Release Status）。
- Actions run #186（run ID `45030493500`）、#187（run ID `45030566635`）、#188（run ID `45030772979`）及 #189（run ID `45030827052`）均成功：Node tests **53 passed／0 failed**，Three.js／Supabase Edge Function 語法檢查及首頁 inline JavaScript parse 均通過；#189 對應最新 HEAD `d640fe93094fc537c90449d06be70985767f559e`。
- PR #24 的 `管理員確認後發布正式版` job 為 skipped；本 PR 沒有合併或發布公開網站。仍待管理員私有預覽及真實 WebGL shader、材質反射、bloom、桌機／手機橫向與 FPS 人工驗收。


## 歷史紀錄：PR #23 合併前的候選狀態（2026-11-22）

- PR #21 已合併至 main，merge commit：`309fe992f52a67a544b07ce22200f9d94a8c758c`。
- PR #22（AGENT.md 維護規範）已合併；目前 main HEAD：`a590bef43caad3c1ed07903f13a66ce8d06d9ab9`。
- Actions run #177（run ID `45011044075`）只完成語法／測試檢查；正式發布 job 為 skipped，不能視為公開部署成功。
- 最近可確認成功部署仍是 Actions #167（run ID `45004106298`），部署來源為 main @ `991088dd987617de0937a79ea2178a138a4bb5fc`。因此 PR #21、PR #22 及本次美術候選均不能宣稱已經出現在公開網站。
- 本次美術升級分支：`feature/park-visual-overhaul-20261122`，從最新 main @ `a590bef43caad3c1ed07903f13a66ce8d06d9ab9` 建立。
- 本候選範圍：塔樓、城堡正面山牆、觀測站、入口與分區尖拱、票亭、兌換／補給服務亭、樹木、城堡倒影池、浮島邊界欄杆、天空材質／燈光與主要遊樂設施比例。
- 本分支只修改 Three.js 場景與結構測試，另同步 3D Roadmap；沒有修改 Supabase schema、RLS、RPC、migration、登入資料、星塵、服裝所有權、遊戲紀錄、聊天室或探索紀錄。
- 真實瀏覽器 WebGL、私有預覽、桌機／手機橫向視覺、碰撞、設施乘坐與 FPS 尚未人工驗收；自動化結構測試不可代替人工視覺驗收。
- PR #23 已建立為 Ready for review（非 Draft），目前 open、mergeable=true，尚未合併。
- PR #23 的最新 HEAD 請以 GitHub PR metadata 為準；目前差異 4 個檔案（`js/starry-3d.js`、新增美術結構測試、3D Roadmap、Release Status）。
- Actions run #179（run ID `45013333957`）、#180（run ID `45013398280`）及 #183（run ID `45013602602`）均成功：JavaScript／Supabase Edge Function 語法檢查、首頁 inline script parse 全部通過；Node tests **46 passed／0 failed**。#183 對應修正入口踏階朝向的最新程式與回歸測試 head `0e840df7bbfb0b20b40928a5f653050d19204599`。
- PR #23 的 `管理員確認後發布正式版` job 為 skipped；本批次沒有部署公開網站。仍待管理員私有預覽及真實瀏覽器 WebGL、桌機／手機橫向、碰撞、設施搭乘與 FPS 人工驗收。


## 歷史紀錄：PR #20 合併後的狀態（2026-11-22）

- `main` 已包含 PR #20；合併 commit：`991088dd987617de0937a79ea2178a138a4bb5fc`。
- PR #17、#18 已關閉，原因是內容已由整合 PR #20 取代；兩份舊 PR 保留於 Closed 歷史，不再列於 Open PR 清單。
- PR #20 合併後，owner 於 2026-11-22 手動執行 Actions #167（run ID `45004106298`）；`管理員確認後發布正式版` job 與 `發布正式網站` 步驟均成功，部署目標為 `main` @ `991088dd987617de0937a79ea2178a138a4bb5fc`。此為目前可確認的公開版來源；尚未直接讀回公開網站的 `release.json` 作外部比對。
- 目前續作分支：`feature/castle-gothic-architecture-20261122`，從 `main` @ `991088dd987617de0937a79ea2178a138a4bb5fc` 建立。
- 續作內容：城堡主入口與外圍入園門統一多層尖拱語彙，搭配晶石拱心石、階梯金銀雙層欄杆與細柱；新增曲線對稱、階梯及外圍拱門結構測試。
- 已重新檢查 `AGENT.md`、繁中 README、3D 路線與發布流程；本批次遵守既有分支／人工發布規則，`AGENT.md` 無需修訂。
- 不修改 Supabase schema、RLS、RPC、migration 或正式玩家資料；不調整星塵、服裝所有權、帳號、遊戲紀錄、聊天或探索資料。
- Actions run #174（run ID `45004582110`）對程式與測試最新 head `ea749b7755e529952e46f8c59e81fcb15a4adb70` 成功：Node tests **30 passed／0 failed**；Three.js 與 Supabase Edge Function 語法、首頁 inline JavaScript parse 均通過。PR 事件中的正式部署 job 為 skipped。
- 私有預覽與真實瀏覽器 WebGL、桌機／手機畫質、碰撞與 FPS 尚未完成實際人工驗收；不可將自動化測試當作視覺驗收。


## 2026-11-22 整合開發批次（PR #20 合併前的歷史紀錄）

- Repository：`Edward11031709/Starry-Dreamland`；預設分支：`main`。
- 本批次基準：`main` @ `8f4873fddad924bd00d949eae60d8c41bcb2aac2`（已含 PR #19 的管理員預覽、審核入口與登入恢復變更）。
- PR #17（角色外觀精修）與 PR #18（園區景觀精修）均為 Draft／Open，且基底落後目前 main；不建議直接依序合併舊分支。
- 本整合候選以目前 main 為基礎，保留 PR #19，整合兩個 PR 各自獨立的 3D 修改區段。
- 本批次內容：四種髮型次級髮束、眉眼／鼻／耳／唇精修、四組快速造型預設、隨機與還原已保存外觀、中央步道雕花休憩花園、月光花園植栽、步道星光燈柱，以及分片後披肩與靴尖飾片。
- 沒有新增 appearance JSON 欄位，沒有執行 Supabase migration，沒有修改 schema／RLS／RPC／玩家帳號／星塵／服裝所有權／遊戲紀錄／聊天資料。
- 本候選只更新獨立 feature 分支與 PR；不合併 main，不執行正式部署。須完成 CI 與管理員真實預覽驗收後才能考慮合併。

## 最近正式發布核對

- PR #19 已合併至 main，合併 SHA：`8f4873fddad924bd00d949eae60d8c41bcb2aac2`。
- 對應正式發布 workflow run #163（run ID `45000721665`，2026-11-22）檢查 job 成功，檔案打包與 artifact 上傳成功；Pages 部署步驟失敗，原因為部署步驟找不到同一次 workflow run 的 `github-pages` artifact。
- 後續 owner 於 2026-11-22 執行 Actions #167（run ID `45004106298`），正式部署 job 與 `發布正式網站` 步驟成功，部署 `main` @ `991088dd987617de0937a79ea2178a138a4bb5fc`；此版本包含 PR #20。
- 因此 #163 的部署失敗已由 #167 的成功發布取代；本次新開的 PR #21 不在該公開版本內。

## 安全與發布邊界

- 日常開發只更新獨立 `feature/*` 分支與 PR，不直接推送 main。
- PR Checks 成功、私有預覽或 PR 合併都不代表正式發布。
- 正式發布須由 owner 從 main 手動執行 Pages workflow，明確確認並通過 production Environment。
- main branch protection 與 production Environment Required reviewers 必須在 GitHub Settings 另外核對，不可僅憑 workflow YAML 宣稱已完整保護。
- 程式版本更新或回復不可回滾 Supabase 玩家資料。

## PR #20 合併紀錄（2026-11-22）

- 整合 PR：[#20](https://github.com/Edward11031709/Starry-Dreamland/pull/20)，已於 2026-11-22 合併至 `main`。
- Merge commit：`991088dd987617de0937a79ea2178a138a4bb5fc`；整合候選 head：`fd6a693d35a1911650d78d7e0588e8f116547198`。
- Actions run #166 成功：Node tests **27 passed／0 failed**；JavaScript、Supabase Edge Function 與首頁 inline JavaScript parse 均通過。
- PR #17、#18 已關閉為由 #20 取代，不再是 Open PR。
- PR 合併本身不會自動部署；owner 隨後透過 Actions #167 手動發布 `main`，正式部署 job 成功。PR #21 尚未合併，不在此公開版內。




## 2026-11-23 四批次高品質模型整合候選（PR #24 後續提交）
- 在 PR #24 原有 PBR／PMREM／後處理基礎上新增固定 Three.js r187 的 GLTFLoader import map 與外部 GLB 載入器。
- 第一批：城堡大教堂、觀測站魔法塔、廣場噴泉；第二批：旋轉木馬、茶杯、自由落體、摩天輪與雲霄飛車列車；第三批：水晶垂枝樹與月光晶簇；第四批：旅人角色新增頭冠寶石、腕部飾環與靴部金屬細節，保留既有外觀資料；尚未覆蓋為外部角色 GLB，避免破壞玩家外觀客製化。
- 資產來源頁標示 CC0 1.0；模型透過 3DAssets.dev CDN 載入，程式在載入時計算 SHA-256 並記錄。由於二進位檔不 vendoring 至 Repository，尚無固定本地 hash 清單；需在後續版本決定是否改為本地鎖定資產。
- 單一模型載入失敗會保留程序化模型；載入併發限制為 2；設施 ride id、既有互動及雲霄飛車軌道路徑保留。
- 尚未實測外部 CDN 真實下載、GLTFLoader parse、WebGL 材質視覺、模型朝向與比例、碰撞及手機 FPS；不得宣稱已達最終手遊級畫面。


## 2026-11-23 四批次模型整合驗證更新
- 新增 `docs/ASSET_CATALOG_zh-TW.md`，記錄 10 項 CC0 GLB 資產的來源頁、CDN、授權、作者／貢獻者資訊與用途；來源頁揭露多數模型使用 AI 工具，已如實記錄。
- 最新成功 PR CI：run #195（run ID `45105027288`），驗證候選程式碼 SHA `75097df48d6f38291e361bf866701c61f7b31dad`；Node tests **57 passed／0 failed**，Three.js、Supabase Edge Function 語法及首頁 import map JSON／inline JavaScript parse 均成功。
- PR CI 的正式部署 job 為 skipped；沒有合併、沒有發布公開網站，也沒有修改 Supabase。
- 本批外部模型透過固定 CDN URL 載入，下載時計算 SHA-256 並記錄到瀏覽器 console；因 GLB 尚未 vendoring 到 Repository，未建立固定本地 hash pinning。資產目錄已明確記錄此限制。
- 自動化測試通過不代表實際 CDN 下載、GLB 解析、WebGL 畫面、模型比例、鏡頭、碰撞及手機效能已驗收；仍需管理員私有預覽及實機檢查。

## 2026-11-23 設施模型搭乘整合與畫質精修（PR #26 已合併）

- PR：[ #26 精修高品質遊樂設施整合、乘坐動畫與場景清晰度 ](https://github.com/Edward11031709/Starry-Dreamland/pull/26)，已合併至 `main`。
- 合併後 `main` commit：`61a0f5d6fcafb7122a1f14d9285a191280b9ddd3`。這只代表程式碼進入 main，不代表公開 Pages 已更新；本紀錄沒有核實到使用者核准的正式部署。
- 設施模型以實際 GLB 語意節點掛載乘坐錨點，檢查必需動畫後才隱藏程序化 fallback；茶杯雙動畫、自由落體往返動畫、摩天輪輪體 spin；同步修正模型地面定位、碰撞與下車距離。
- 手機後處理解析度提升至 0.86，採手機 2×／桌面 4× 多重取樣。
- 先前最終候選 CI run #213（run ID `45197615798`）成功：Node tests **65 passed／0 failed**；PR 部署工作跳過。該 CI 只能確認結構與語法，不代表真實 WebGL 視覺驗收。
- 尚未在真實瀏覽器驗收模型實際節點、搭乘視角、碰撞、桌機／手機 FPS 及畫質；未修改 Supabase／玩家資料。

## 2026-11-25 PR #25 無法 Pull 的處理

- PR：[ #25 精修旅人髮際線與眼尾細節 ](https://github.com/Edward11031709/Starry-Dreamland/pull/25) 已於 2026-11-25 關閉（未合併）。
- 舊分支 `feature/avatar-hairline-couture-20261123` 曾相對當時 main 落後 48 個提交並分岔；目前該分支仍留在 GitHub，需由 repo owner 在 Branches 頁面手動刪除。連接的 GitHub 操作未提供 DELETE git ref 能力，沒有假稱已刪除。
- #25 唯一的髮際線前束、鬢角髮束、眼尾睫線及相應測試，已重新移植至最新 main，並隨 PR #28 合併；既有髮型 ID 與 appearance JSON 欄位不變。

## 2026-11-25 動漫奇幻手遊角色與外部模型風格整合（PR #28）

- PR：[ #28 朝動漫奇幻手遊質感精修旅人角色與 Toon 光影 ](https://github.com/Edward11031709/Starry-Dreamland/pull/28)，已於 2026-11-25 合併至 `main`。
- Merge commit：`8ea0ccdeeb7ea4556f49e04a437c31395598883d`；合併前候選 HEAD：`5f5c6b4503a211c47a7ae5ca5ae2f36732774c25`。程式碼合併不代表使用者已手動發布 Pages。
- 旅人角色加入四段式 Toon 漸層光影、重點輪廓線、前額／鬢角髮束、眼尾睫線及較清楚的虹膜與眼睛高光；保留 long／short／twin／hood 等既有髮型 ID、旅人類型及 appearance JSON。
- 對現有外部奇幻 GLB 的不透明、非高金屬材質加入共用 Toon 漸層；保留原始 base-color、normal、AO、emissive 貼圖。透明／transmission／高金屬與極低粗糙度表面保留 PBR，避免玻璃、金屬、水晶失去原有光學質感。
- 新增材質快取，避免每個網格建立重複材質；不改變外部模型幾何、資產來源、設施動畫、座位錨點、碰撞與 fallback。
- GitHub Actions run #225（run ID `45601489252`）成功，驗證最終 PR #28 HEAD `5f5c6b4503a211c47a7ae5ca5ae2f36732774c25`：Node tests **69 passed／0 failed**；Three.js、Supabase Edge Function 與首頁 inline JavaScript／import map 檢查成功；正式部署工作依 PR 流程 skipped。
- 尚未進行真實 WebGL 管理員私有預覽、桌機／手機外觀及 FPS 人工驗收。Toon 光影是風格整合的第一步，**不代表已完成真正高品質、具骨架與完整服裝造型的動漫角色模型**；後續仍須挑選／製作符合魔法奇幻設定、授權清楚且相容既有客製化資料的角色資產。
- 不修改 Supabase schema、RLS、RPC、Auth、migration、帳號、星塵、服裝所有權或任何正式玩家資料；不建立假 NPC／玩家；不執行正式部署。


## 2026-11-25 旅人模型來源篩選補充

- 已檢查 Grab3D CC0 modular character tool、Broadside CC0 anime VRM collection、3DAssets.dev fantasy character listing，以及 OpenGameArt 基礎人形底模。
- 本輪沒有匯入不符合標準的低模、街頭服飾或僅為空白底模的素材；理由與各來源限制已記錄於 `docs/ASSET_CATALOG_zh-TW.md` 與 Roadmap。
- 不因取得授權就假設模型符合角色美術；完整角色仍需檢查服裝世界觀、臉部／表情、髮絲／披風骨架、動畫及手機成本。


## 2026-11-25 PR #29 手繪奇幻工坊區（候選）

- 候選分支：`feature/handpainted-fantasy-district-20261125`，以 PR #28 的合併 SHA 為基底。
- 新增星辰煉金工坊（Alchemist Shop）、月草藥劑工坊（Apothecary Shop）與星際冒險者公會（Adventurers Guild Hall）三個單獨 CC0 GLB；分別約 32.3k／21k／49.9k triangles，約 1.7／1.0／2.6 MB（合計約 103k triangles／5.3 MB）。
- 新增朝向中央步道的 bounds-center placement pivot、左右支線步道、兩座小廣場、建築碰撞、探索區及接地陰影；移開建築入口周圍的樹木。
- 動畫使用來源模型的 crystal-spin／sign-sway；不載入資產包中的 NPC，也不載入整個 starter scene。
- CI 與真實 WebGL 預覽尚待候選 PR 建立後確認。自動測試不等於畫面驗收；建築比例、動畫與手機 FPS 仍須私有預覽檢查。
- 不修改 Supabase schema、RLS、RPC、Auth、migration、玩家帳號、星塵或服裝所有權；不執行正式部署。


## 2026-11-25 主城堡與大型設施升級候選
- 新分支 `feature/premium-ride-models-20261125`：以 Tevy CC0 v2 Castle Keep 取代教堂型主地標；旋轉木馬與摩天輪也改用高細節、具命名樞紐及三階 LOD 的模型。
- 新增吊閘升降、木馬平台／頂棚／座椅共同旋轉、摩天輪 24 個吊艙反向補償保持水平；搭乘錨點仍沿用現有 ride interaction。
- 桌面載入 LOD0，視窗寬度不超過 1024 px 載入 LOD1；模型版本固定並比對來源 SHA-256。城堡／木馬／摩天輪底色貼圖會在載入時做冷紫、靛藍與香檳金色相映射，保留亮度、alpha 及其他 PBR 貼圖。
- 擴大城堡陰影與矩形碰撞，正面入口留通道；模型節點驗證在 fallback 隱藏前執行。
- 不修改 Supabase schema／RLS／RPC／Auth／migration、玩家資料、星塵或服裝所有權；不新增 NPC；不執行正式 Pages 部署。
- 視覺、碰撞、乘坐與手機 FPS 尚待私有瀏覽器／實機驗收，自動測試不能代表美術達標。

## 2026-12-06：塔身石造水平分段微雕（已正式發布）

- 基準 main：`b0ea775f667077ba6c8e89a0a46b702c342a6a94`；分支 `feature/tower-masonry-course-collars-20261206`。
- PR #51 Ready for review、base=main、mergeable=true；最終 HEAD `80964d0861ff9d804b0670df30798a042c7d819e`。首次兩次 CI 失敗是測試 harness 的程式切片／helper 作用域問題，已修正；最終 PR run `47598343735` 成功：JS syntax、Edge Function syntax、首頁 inline scripts、完整 Node tests 全通過（114 passed／0 failed）。
- PR #51 使用 expected-head SHA squash merge；正式程式 merge SHA `3abe14bc1bbabce48740f4cfb8d1dda5bafb67a9`。Owner main push Pages run `47598386266` 同 SHA validate 與 deploy 均成功；artifact ID `15966016874`。
- 已從正式 Pages artifact 解包核對 `release.json`：commit `3abe14bc1bbabce48740f4cfb8d1dda5bafb67a9`、published_at `2026-12-06T02:28:47Z`、ref `main`。上一可回復程式 SHA：`b0ea775f667077ba6c8e89a0a46b702c342a6a94`。
- 改動僅為塔身兩道依實際 Lathe profile 插值定位的低凸度水平石造分段，沿用既有材質；無外部素材、無即時燈光、無碰撞／玩法／帳號／Supabase／玩家資料更動。
- 自動化測試屬結構與程式驗證；沒有真實 WebGL 截圖、桌機／手機 FPS 或人工畫面驗收，不宣稱視覺實機已驗收。


## 2026-12-08：塔身順形石肋精修（已正式發布）

- 基準 main／公開版 SHA：`d0e62b3f0b13d92a44e66a4a125efe0eb4520adb`；分支 `feature/tower-shaft-following-pilasters-20261208`。
- 將既有 12 條固定半徑、矩形截面的直立裝飾條改為 8 條低調石質曲線 pilaster；沿共享 Lathe shaft profile 六個高度樣本取徑向位置，再以 Catmull-Rom／TubeGeometry 平滑連接，使細肋自然跟隨 entasis 與上段收束，避免浮離曲面及金銀條紋式廉價感。
- 僅改塔身外觀裝飾網格；不改塔身 profile、尺寸、座標、底座、腰線、窗、屋頂、碰撞、通行、鏡頭、互動、玩法、帳號或 Supabase。無外部資產／新依賴。
- 新增 `tests/tower-shaft-following-pilasters.test.mjs`，檢查曲線採樣、profile-following radial offset、網格粗細及移除固定半徑矩形肋。
- PR #55（base=main）Ready for review，head `168a5a41bd785eff13c29329f6b01f8f4ef021fd`；PR validate Actions run #305（`47974726771`）成功，PR deploy job skipped。合併前核對 head 未變並 squash merge，merge commit／公開版 SHA：`503d0ee10a9601255f80072e165dcb4e5a2855ce`。
- Owner main push Pages run #306（`47974765885`）validate 與 deploy 均成功；artifact ID `16128843200`，ZIP SHA-256 `d8481f69dee94ff68814f6072e78b2ea1ba58c86cd794538042ef32f5a115bd0`。已解包 artifact.tar 並檢查 `release.json`：commit `503d0ee10a9601255f80072e165dcb4e5a2855ce`、published_at `2026-12-08T02:56:12Z`、ref `main`，與同次部署一致。
- PR #55 變更 4 檔（js／專項測試／Release Status／3D Roadmap），52 additions／6 deletions；CI `node --check js/starry-3d.js`、Supabase Edge Function syntax、`node --test tests/*.test.mjs` 及首頁 inline scripts 全部成功。未改 Supabase／玩家資料。
- 未做真實 WebGL 截圖、桌機／手機 FPS 或碰撞實機驗收；此項只確認結構與部署通過。


## 2026-12-15：精簡登入與星夢遊戲節奏更新（已正式發布）

- 開發分支：`feature/simplified-login-arcade-20261215`；基準 main SHA：`5f1f38a92acfedcae033ec529e8e97b1216517c6`。
- 登入介面改為預設單一登入表單，帳號建立才顯示暱稱；忘記密碼／訪客預覽保留為次要入口，只有連線或工作階段恢復錯誤才顯示重試。
- 霓虹神射手改為 42 秒、18 波隨機星紋反應挑戰，加入逐波加速、連擊及反應速度計分；保留 `shooting-range` ID 與既有排行榜分類。
- 未修改 `js/supabase-client.js`、Supabase Auth 設定、schema、RLS、RPC、migration、玩家資料或既有遊玩紀錄。
- 本次 PR CI 與測試結果待候選提交後補記；真實 Supabase 帳號登入、驗證信／重設信返回、桌機與手機瀏覽器操作仍須人工驗收。尚未合併 main 或發布 Pages。


## 2026-12-15：Supabase 成績相容性與登入診斷修正（PR #72 已正式發布）

- 正式 Supabase 專案由使用者改為 Active 後已回報 `ACTIVE_HEALTHY`；Auth log 曾確認 Email confirmation request HTTP 200、`user_signedup` 與 `Login (implicit)` 成功事件。最新 Auth／profile 筆數為 3／3；既有遊戲紀錄 13 筆。
- 正式資料庫 migration `20261215070246_add_shooting_range_and_mirror_house_game_ids` 已套用，僅更新 `sd_game_records_game_id_check`、`sd_game_category_matches`，讓 `shooting-range`、`mirror-house` 納入主要遊戲清單；原有星芽四款 ID 仍只屬 `kids` 類別。
- 套用前核對 13 筆舊紀錄全數符合新條件；套用後兩項 CHECK constraint 均 `convalidated=true`，遊戲紀錄數仍為 13，未新增測試紀錄、未修改／刪除舊玩家資料。
- GitHub PR #72 已合併（merge SHA：`112ff876f36a35f7f7c108cd1034517276743f0a`），包括 migration 檔、bootstrap schema 同步、Auth 成功與玩家資料載入失敗分層提示，以及回歸測試。
- PR CI run #49484996295 成功；Node tests **138 passed／0 failed**，首頁 inline script、Three.js／Supabase Edge Function 相關語法檢查通過。
- Owner main push Pages run #49485044043 validate／deploy 均成功。已解包同次部署 artifact ID `16852437266`，其 `release.json`：commit `112ff876f36a35f7f7c108cd1034517276743f0a`、published_at `2026-12-15T07:06:59Z`、ref `main`，與 merge SHA 完全一致。
- 本次尚未完成真實瀏覽器重新登入／手機實機驗收；Auth 成功後的資料載入錯誤會顯示對應模組並保留 session，仍須使用者在正式頁面測試。
- Auth Dashboard 的 Site URL／Redirect URLs、Email provider／SMTP、Leaked Password Protection 尚未透過 Dashboard 核實或調整；目前管理連線未提供這些設定的寫入工具。
- migration 版本追蹤：正式 DB 有 12 筆已套用 migrations；Repository 目前有 2 個 SQL migration 檔。歷史 10 筆的原始 SQL 來源仍待逐筆追溯；不得盲目重跑或以 `schema.sql` 重建正式資料庫。
