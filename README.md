# MediaPipe Wiki

網程期末專題：一個 MediaPipe 手部骨架辨識與影片分享網站。

使用者可以在瀏覽器即時用攝影機辨識手部關鍵點、自由調整骨架樣式並錄影，
也可以上傳影片、與其他使用者分享，並在播放時即時疊加手部骨架。

線上網址：[https://mediapipe-wiki.ydtw.net](https://mediapipe-wiki.ydtw.net)

## 功能總覽

- **首頁（`/`）**：瀏覽最新公開專案（影片）列表。
- **錄影頁（`/record`）**：即時攝影機手部骨架辨識（MediaPipe HandLandmarker，瀏覽器本機執行）、骨架樣式設定面板、樣式模板（preset）套用/儲存、錄影（骨架畫面＋麥克風聲音合成）並上傳分享。
- **上傳頁（`/upload`）**：上傳 `.webm` / `.mp4` 影片並建立公開專案。
- **影片頁（`/video/[id]`）**：播放影片，並即時疊加手部骨架追蹤。
- **我的專案（`/me`）**：登入後管理自己的影片（改標題、刪除）。
- **登入（`/login`）**：Google 或海大（NTOU）OAuth 登入。
- **AI 助理**：在錄影頁用自然語言描述想要的骨架外觀，AI 回傳修改後的完整設定（詳見「AI 工具使用說明」）。

## 技術棧

| 層級     | 技術                                                                                         |
| -------- | -------------------------------------------------------------------------------------------- |
| 前端框架 | Next.js 16（App Router）、React 19、TypeScript、Tailwind CSS 4、shadcn/ui                    |
| 骨架辨識 | MediaPipe Tasks Vision（`@mediapipe/tasks-vision` 0.10.14，HandLandmarker）— 瀏覽器端執行 |
| 資料庫   | PostgreSQL＋Prisma 7                                                                         |
| 驗證     | Better Auth（Google OAuth＋海大 OAuth）                                         |
| 檔案儲存 | Cloudflare R2（presigned URL）                                             |
| AI       | Vercel AI Gateway（Claude）                               |

## 系統架構
![系統架構圖](./docs/arch_pic.png)

### 海大 OAuth 登入流程

![海大登入流程](./docs/ntou_login_flow.png)

## 資料模型（Prisma）

`prisma/schema.prisma` 定義以下資料表：

- `User` / `Session` / `Account` / `Verification`：Better Auth 使用者與 session，`User` 額外有 `role` 欄位（預設 `"user"`）
- `Video`：`id`、`title`、`userId`、`videoKey`、`createdAt`
- `Preset`：`id`、`name`、`config`、`userId`、`createdAt`、`updatedAt`

## 專案結構

```text
src/
├── app/                  頁面路由與 API（/、/record、/upload、/video/[id]、/me、/login）
├── components/           UI 元件（Studio 錄影頁、骨架播放器、上傳表單、shadcn ui/）
└── lib/                  資料邏輯（auth、prisma、r2、骨架設定 schema、影片型別）
prisma/
├── schema.prisma         資料模型
└── migrations/           資料庫遷移紀錄
scripts/
└── test-r2.ts            R2 連通性測試
```

## 環境設定與啟動步驟

### 前置需求

必填
- Node.js ≥ 26.x
- PostgreSQL
- Cloudflare R2

可選
- Google OAuth client
- 海大 NTOU OAuth（經 IND Auth）
- Vercel AI Gateway API key

### 步驟

```bash
1. 安裝相依套件
npm install

2. 建立環境變數設定檔後逐項填值
cp .env.example .env

3. 對資料庫套用 migration
npx prisma migrate deploy

4. 啟動開發伺服器
npm run dev

5. 瀏覽
http://localhost:3000
```

生產環境：

```bash
npm run build
npm run start
```

### 環境變數

參考 `.env.example`


## API

| 方法       | 路徑                      | 登入           | 說明                                       |
| ---------- | ------------------------- | -------------- | ------------------------------------------ |
| POST       | `/api/video/upload-url` | 需要           | 取得 R2 上傳 URL                           |
| POST       | `/api/video`            | 需要           | 建立影片紀錄                               |
| GET        | `/api/video`            | 公開           | 最新 20 筆公開影片                         |
| PATCH      | `/api/video/[id]`       | 需要（僅本人） | 修改影片標題                               |
| DELETE     | `/api/video/[id]`       | 需要（僅本人） | 刪除影片與 R2 檔案                         |
| POST       | `/api/presets`          | 需要           | 新增骨架樣式模板                           |
| PATCH      | `/api/presets/[id]`     | 需要（僅本人） | 修改模板名稱                               |
| DELETE     | `/api/presets/[id]`     | 需要（僅本人） | 刪除模板                                   |
| POST       | `/api/chat`             | 需要           | AI 對話修改骨架設定                        |
| GET / POST | `/api/auth/[...all]`    | —             | Better Auth 處理器（Google／海大登入） |


## AI 工具使用說明

本專案開發過程中使用 AI coding 助手協助理解程式碼

> 01457135 楊光地：
> 部分程式碼係自程式貓及領智創匯團隊既有專案移植，其中可能包含由人工智慧生成之程式碼。惟所有移植程式碼之整合、修改、除錯及測試，均由本人親自完成。另外系統中樣式生成助手為人工智慧，其產生之結果皆為 AI 生成。


> 01457014 詹立泰：
> 我使用 Claude Code 輔助影片資料模型與上傳流程的設計。我以一問一答的方式向 AI 釐清問題，了解它提出的各種做法與取捨後，自己做出決策，並從中發現原本想法的缺陷。程式碼由我理解後實作，不是直接複製 AI 的輸出。

> 01457133 董弈丞：
> 使用 opencode cli + github copilot education + google ai studio ai api-key，用問答的方式讓AI幫助我解決先被知識不足跟提供更人性化探索未知的方式(mediapipe開源插件、詳細的git操作(cli 操作下git command的操作的詳細認識跟顯示訊息的研究)、如何審PR、一些完整的軟體開發知識(code review)、typescript使用、本期末專案對於使用AI的規範探討、嘗試讓copilot幫忙審PR)
