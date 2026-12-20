# 大體解剖學極簡暗黑刷題網（KMU Anatomy Sprint Quiz）

專為高雄醫學大學大體解剖學期末考衝刺打造的刷題網頁，整合四大核心必背題庫（**共 513 題核心題目 ＋ 3 題醫學 109 眼外肌補充 ＋ 8 張高清真題原圖**）。

## 題庫構成

| 考科（配分） | 題數 | 說明 |
| :--- | :---: | :--- |
| 頭部 Head (26%) | 141 單選 ＋ 15 腦神經三合一 | 牙醫本系 110–114 五屆完整版（含 7 張真題附圖） |
| 頸部 Neck (26%) | 128 單選 | 13 大考訊與歷屆精解（含 BM115 期末） |
| 上肢 Upper Limb (24%) | 64 單選 ＋ 1 自評表格 | 謝侑霖老師親出專冊 62 題 ＋ 115 新卷 Q48–Q50（含臂神經叢 A–F 圖） |
| 下肢 Lower Limb (24%) | 113 單選 ＋ 36 配對 ＋ 15 簡答 | 歷屆精解（含 BM115 期末） |

## 五大刷題模式

1. **立即練習模式**：答完即展開【正確答案＋逐項詳解＋考點提煉＋勘誤紅框】，自動處理雙解題與送分題。
2. **極速背題閃卡模式**：`Space` 一鍵翻面看答案與一句話考點提煉，專為純背題目設計。
3. **50 題配分模擬考（60 分鐘）**：依官方配分隨機抽 **頸 13 ＋ 頭 13 ＋ 上肢 12 ＋ 下肢 12 ＝ 50 題**，交卷後產出四科得分率分析報告。
4. **腦神經三合一防雷專訓**：內建「**高醫打亂羅馬數字防雷模式**」，模擬考場打亂 CN 編號陷阱。
5. **錯題本與高頻篩選**：支援 `★×2+ 高頻`、`BM115 / D114 最新屆`、`勘誤／反轉陷阱`、`含附圖題`、中英文全文搜尋與跨裝置 **JSON 匯出／匯入同步**。

## 鍵盤快捷鍵（電腦端）

- `1–7` 或 `A–G`：選擇對應選項作答
- `Space`：閃卡翻面／展開詳解
- `←` / `→`：上一題／下一題
- `B`：收藏／取消收藏
- `F`：放大檢視真題附圖（原生燈箱，`Esc` 關閉）

## 本機開發與建置

```bash
npm install
npm run dev       # 本機開發
npm run build     # TypeScript 檢查與正式建置（輸出至 dist/）
npm run preview   # 預覽正式建置
```

## GitHub Desktop 3 步驟部署到 GitHub Pages

> **提醒**：免費 GitHub 帳號的 GitHub Pages 須將 Repository 設為 **Public**（若為 GitHub Education 學生方案 / Pro 則可設 Private）。

1. **發佈 Repository**：打開 GitHub Desktop → `File` → `Add local repository...` 選取本資料夾 `anatomy-quiz/` → 填寫 commit 訊息並點擊 **Publish repository**（預設推送至 `main` 分支）。
2. **開啟 GitHub Pages**：到 GitHub 網頁版開啟剛建立的 Repo → `Settings` → 左側選單 `Pages` → `Build and deployment` 的 **Source** 改選 **GitHub Actions**。
3. **等待自動部署**：切回 `Actions` 分頁，等待 `Deploy to GitHub Pages` 亮起綠燈，即可取得專屬網址 `https://<你的帳號>.github.io/<repo-名稱>/` 在手機與電腦隨時刷題！
