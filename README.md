# 2027 台灣年終獎金扣繳 5%・二代健保 2.11%＋離職特休折現計算機（tw-year-end-calc）

👉 **免費線上使用（免註冊、資料純本機試算不上傳）**：https://wei1212wei.github.io/tw-year-end-calc/

專為台灣上班族與轉職／斜槓族打造的年末必備雙合一計算機：

1. **🧧 年終獎金實領試算**：
   - 依實際發放年度判斷境內居住者的非每月給付獎金。2025 年單次達 **NT$88,501**，2026、2027 年單次達 **NT$90,501**，即按整筆預扣 5%。未預扣仍要計入薪資所得。
   - 同一投保單位在該年度累計發放的獎金超過發放當月健保投保金額 4 倍時，估算本次應扣的 2.11% 健保補充保費。
2. **🚪 領完年終離職必算（特休未休折現＋法定預告期反推）**：
   - 依《勞動基準法》第 38 條自動算出年資對應法定特休天數（3～30 天）與未休折現金額（`月薪 ÷ 30 × 未休天數`）。
   - 依《勞基法》第 15／16 條算出法定離職預告期（0／10／20／30 天），並由「預計最後在職日」一鍵反推**最晚提離職日期**。

## 扣繳依據

依[財政部非每月給付薪資扣繳規定](https://www.etax.nat.gov.tw/etwmain/tax-info/understanding/tax-q-and-a/national/individual-income-tax/withheld-rule/rule/n3x6znM)，使用實際發放年度薪資所得扣繳稅額表的「配偶及受扶養親屬 0 人」起扣點。參見 [2025 年](https://www.etax.nat.gov.tw/etwmain/tax-info/innotative-tax-e-reference/withheld/regulation/Prj8q2V)、[2026 年](https://www.mof.gov.tw/singlehtml/384fb3077bb349ea973e7fc6f13b6974?cntId=1d6facbaae674fb7b1e15161df56768e)、[2027 年](https://www.dot.gov.tw/singlehtml/ch_313?cntId=e0b58bf8365b46069b38672f16e99d41)的財政部資料及[健保署獎金計費說明](https://www.nhi.gov.tw/ch/cp-3283-34642-2589-1.html)。

本版預設發放年度為 2027 年。新增年度前須先核對官方資料，更新 `BONUS_TAX_THRESHOLDS`、預設年度、頁面說明及測試。明確傳入未支援的年度會拋出 `RangeError`。

## 本機單元測試

```bash
node --test yearend-calc.test.mjs
```

## 台灣接案與上班族免費工具總覽

- 🏠 **全部免費工具總入口**：https://wei1212wei.github.io/
- 🛡️ **台灣身分證／證件影本本機防盜浮水印（去 EXIF）**：https://wei1212wei.github.io/tw-id-watermark/
- 📄 **台灣勞務報酬單 PDF 產生器（9A/9B/50＋二代健保）**：https://wei1212wei.github.io/tw-labor-receipt/
- 🧮 **台灣接案實拿與反推報價計算機**：https://wei1212wei.github.io/tw-freelance-calc/
- 💼 **離職轉接案／斜槓必備：台灣接案全套 Word／Excel 實戰包（75 折約 NT$223）**：https://weiwave3.gumroad.com/l/tw-freelance-kit/LAUNCH25

## License

MIT License
