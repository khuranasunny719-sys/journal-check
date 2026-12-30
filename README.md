# Journal Check · Excel to Tally XML

**[Try a balanced Journal voucher](https://journal-check-inr.ksc-accounts-4903.chatgpt.site/#demo)** · [Excel template](journal-template.xlsx) · [Report a Tally test](https://github.com/khuranasunny719-sys/journal-check/issues/new?template=tally.md)

### Test it in a minute

Open the [journal editor](https://journal-check-inr.ksc-accounts-4903.chatgpt.site/). The editable sample contains a ₹50 difference. Select **Needs review** and change the sample JV-102 credit from 4800 to 4850. Both totals should be ₹75,850. Only correct real entries against their original documents.

The direct demo link above starts with all four vouchers balanced. Select **Export Tally XML** to inspect the XML before download. For an independent single-voucher test, use the Excel template. It contains JV001, with ₹12,500 debited to Rent Expense and credited to Rent Payable on 30 April 2026.

### Excel to Tally Journal XML (beta)

1. Choose **Import Excel**, drop a file, or use **Paste Excel**. Use a single visible .xlsx sheet, UTF-8 CSV or tab-separated values. Maximum 2 MB, 5,000 rows and columns A–Z. Use plain values, no formulas, merged cells or hidden rows.
2. Map your columns and review the first entry. Use text voucher IDs unique across dates and books. Name ledgers exactly as in the target company. Use Excel dates, YYYY-MM-DD or DD/MM/YYYY. For files without a date column, choose one date for the entire batch. Keep one narration per voucher.
3. Use the **Journal editor** for inline corrections and **Voucher report** for grouped results. Row numbers reflect editor order. Filters affect the display only. Save CSV exports all entries in the editor or all summaries in the report. Keep downloaded files private.
4. Fix all flags before exporting. Amounts accept Indian or Western grouping, with up to two decimal places. Enter one positive side per row. Identical lines are flagged for review. Valid arithmetic cannot establish that ledger selections or transactions are correct.
5. XML creates Journal vouchers only. Extra columns are not exported. No GST, stock, cost centre or bill allocations. First test in a separate company copy with matching masters and numbering. Check dates, amounts, signs, voucher count and import errors. Never import the same batch twice.

This independent tool follows [Tally’s XML import example](https://help.tallysolutions.com/article/DeveloperReference/integration-capabilities/case_study_1.htm). Actual TallyPrime import remains unverified.

### हिंदी में

Import Excel से फ़ाइल खोलें और कॉलम मिलाएँ। Needs review में गलतियाँ देखें। सेल पर क्लिक करके रकम, तारीख और खाता बदल सकते हैं। Export Tally XML से पहले सभी वाउचर जाँचें। पहले टेस्ट कंपनी में आयात करें।

### Offline use and privacy

[Download the source ZIP](https://github.com/khuranasunny719-sys/journal-check/archive/refs/heads/main.zip), extract and open index.html in a modern browser. Keep studio.css, app.js, tally.js, workbook.js and check.js beside it. The checker processes entries locally. Downloaded reports contain voucher IDs and amounts. Keep those reports private. The Copy link button shares only the tool URL.

This is an arithmetic check. It cannot detect incorrect ledgers, missing transactions or every duplicate. It does not post to Tally.

### Help improve the checker

Try the sample, then tell us which step was unclear or which export format you need. GitHub issues are public. Use invented examples only. Run **node test.js** with Node 18+ before contributing. Include a regression test for each fix.

[Share the demo on WhatsApp](https://wa.me/?text=Excel%20journal%20ka%20total%20match%20hone%20par%20bhi%20do%20vouchers%20galat%20ho%20sakte%20hain.%20Journal%20Check%20mein%20Try%20sample%20dabao%20aur%20%E2%82%B950%20ke%20dono%20differences%20dekho.%20Free%20hai%2C%20login%20nahi%20chahiye.%20https%3A%2F%2Fjournal-check-inr.ksc-accounts-4903.chatgpt.site) · [Share on LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fjournal-check-inr.ksc-accounts-4903.chatgpt.site)

Apache-2.0 · See LICENSE.
