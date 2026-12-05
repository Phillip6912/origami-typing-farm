# 摺紙打字農場（Origami Typing Farm）

一個專為國小學童設計的**慢活輕鬆・摺紙風格打字農場遊戲**。無需後端伺服器、免建置步驟，直接上傳即可透過 **GitHub Pages** 免費讓學生用網址遊玩！

## 遊戲特色

- **雙農場獨立進度**：
  - 🌾 **和風彩紙農莊（中文版）**：支援注音與中文輸入法（正確處理組字過程，不會誤判），附帶注音提示與 3 階段詞彙。
  - 🌻 **Sunny Paper Meadow（英文版）**：從單鍵指法、短單字到生活詞彙，內建螢幕摺紙鍵盤指法提示。
  - 兩座農場的金幣、田地、動物、佈置與圖鑑完全獨立計算，鼓勵學生同時練習中英打字。
- **慢活田園四大玩法**：
  - **種植與澆水**：點選農田打字播種、澆水加速成長（也會隨時間慢慢長大）。
  - **收成**：作物成熟時打字收成，換取紙金幣與經驗值。
  - **森林採集**：定期飄來幸運草、野莓、亮色紙與紙蝴蝶等寶物。
  - **養動物**：領養紙小雞、白兔、綿羊、小豬、乳牛與幸運紙鶴，打字餵食與摸摸後可收取雞蛋、羊毛、牛奶等禮物。

---

## 免費發布到 GitHub Pages 教學（給學生玩）

因為本專案為純靜態網頁（HTML / CSS / ES Modules），**完全免費、不用安裝 Node.js 也不用編譯**，只要依照以下步驟即可拿到永久公開網址：

### 方法 A：直接在瀏覽器上傳（最簡單，免指令）

1. 註冊或登入 [GitHub](https://github.com/)。
2. 點擊右上角 **「+」→「New repository」**，建立一個新的公開（**Public**）儲存庫，例如命名為 `origami-typing-farm`。
3. 進入剛建立的儲存庫，點擊 **「uploading an existing file」**。
4. 將本資料夾中的所有檔案與資料夾（`index.html`、`.nojekyll`、`styles/`、`js/`、`README.md`）完整拖曳上傳，並點擊 **Commit changes**。
   > ⚠️ 請確認資料夾結構維持不變：`index.html` 位於最外層根目錄，`styles/origami.css` 與 `js/...` 保留在子資料夾中。
5. 點擊儲存庫上方的 **Settings** → 左側選單 **Pages**。
6. 在 **Build and deployment** 區塊：
   - **Source** 選擇 `Deploy from a branch`
   - **Branch** 選擇 `main`（資料夾選 `/ (root)`），點擊 **Save**。
7. 等待約 1～2 分鐘重新整理頁面，上方就會出現綠色網址（例如 `https://你的帳號.github.io/origami-typing-farm/`），把這個網址分享給學生就能免費遊玩！

### 方法 B：使用 Git 指令推送

```bash
git init
git add .
git commit -m "Initial origami typing farm"
git branch -M main
git remote add origin https://github.com/<你的帳號>/<儲存庫名稱>.git
git push -u origin main
```

之後同樣到 GitHub 的 **Settings → Pages** 開啟 `main` 分支的 `/ (root)` 部署即可。

---

## 本機預覽測試

若想先在自己電腦試玩，因為瀏覽器對 ES Modules (`type="module"`) 的安全限制，請用簡易本機伺服器開啟（不可直接雙擊 `index.html` 的 `file://` 路徑）：

```powershell
npx --yes serve .
```
或使用 Python：
```powershell
python -m http.server 8080
```
接著用瀏覽器打開顯示的 `http://localhost:...` 網址即可。
