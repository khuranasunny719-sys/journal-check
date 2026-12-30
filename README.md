# Journal Check

**[Check vouchers online](https://journal-check-inr.ksc-accounts-4903.chatgpt.site)** · [Example CSV](sample.csv) · [Send feedback](https://github.com/khuranasunny719-sys/journal-check/issues/new?template=feedback.md)

A free, browser-based debit and credit checker for INR journal entries. No account or dependencies needed to run it.

### Can a balanced total hide an error?

Press **Try sample**. Both totals are ₹1,550, but two vouchers need attention.

| Voucher | Debit | Credit | Result |
|---|---:|---:|---|
| V02 | ₹850 | ₹800 | Debit exceeds credit by ₹50 |
| V03 | ₹200 | ₹250 | Credit exceeds debit by ₹50 |
| V01 | ₹500 | ₹500 | Balanced |

Change 800 to 850 and 250 to 200. Press **Check entries** again. All three should balance.

### Use your own format

1. Copy four Excel columns in order (Voucher, Ledger, Debit, Credit), including empty cells. Or use **Open CSV** for a UTF-8 comma or tab separated file up to 2 MB. For an Excel workbook, paste cells or save a CSV first.
2. With a header, columns may be rearranged. Extra columns are ignored. Supported names include Voucher No., Ledger Name, Dr and Cr. Use one physical line per entry. Quote fields with commas in CSV.
3. Enter one positive amount per row and leave the other side blank or zero. Indian and Western grouping and up to two decimal places are accepted. No negative amounts or totals rows.
4. Resolve invalid rows first. Matching rows are warnings and remain counted. Export the full CSV for source row numbers. The screen shows the first 100 vouchers, mismatches first.

**Use a unique ID per transaction across all dates and books.** The same ID groups entries together. If numbers repeat, add a date or series prefix before checking. IDs are case-sensitive. Source row numbers start at 1 in the pasted block or file. When importing a report in Excel, choose Text for the voucher column to retain leading zeros.

### हिंदी में

Excel से वाउचर नंबर, खाता, डेबिट और क्रेडिट कॉपी करें। साइट पर पेस्ट करके **Check entries** दबाएँ। **Dr +₹50** यानी डेबिट ₹50 ज़्यादा है। **Cr +₹50** यानी क्रेडिट ₹50 ज़्यादा है। एक जैसी पंक्तियाँ दिखें तो उन्हें जाँचें। वे अपने आप नहीं हटतीं।

### Offline use and privacy

[Download the source ZIP](https://github.com/khuranasunny719-sys/journal-check/archive/refs/heads/main.zip), extract and open index.html in a modern browser. Keep app.js and check.js beside it. The checker processes entries locally. Downloaded reports contain voucher IDs and amounts. Keep those reports private. The Copy link button shares only the tool URL.

This is an arithmetic check. It cannot detect incorrect ledgers, missing transactions or every duplicate. It does not post to Tally.

### Help improve the checker

Try the sample, then tell us which step was unclear or which export format you need. GitHub issues are public. Use invented examples only. Run **node test.js** with Node 18+ before contributing. Include a regression test for each fix.

[Share the demo on WhatsApp](https://wa.me/?text=Excel%20journal%20ka%20total%20match%20hone%20par%20bhi%20do%20vouchers%20galat%20ho%20sakte%20hain.%20Journal%20Check%20mein%20Try%20sample%20dabao%20aur%20%E2%82%B950%20ke%20dono%20differences%20dekho.%20Free%20hai%2C%20login%20nahi%20chahiye.%20https%3A%2F%2Fjournal-check-inr.ksc-accounts-4903.chatgpt.site) · [Share on LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fjournal-check-inr.ksc-accounts-4903.chatgpt.site)

Apache-2.0 · See LICENSE.
