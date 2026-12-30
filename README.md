# Journal Check
Offline INR voucher balance checker for Excel users. Open index.html in a modern browser with check.js in the same folder. No installation, server or network requests.

## Quick test
Choose **Try sample**. V01 balances and V02 has ₹50.00 excess debit. Replace 800 with 850 and press **Check entries**. Both should balance.

## From Excel
Copy four adjacent columns in the order below, with no totals. The header is optional. Paste as tab-separated text and press **Check entries**.

| Voucher | Ledger | Debit | Credit |
|---|---|---:|---:|
| V01 | Cash | 500 | |
| V01 | Sales | | 500 |

Use a unique, case-sensitive ID per voucher across the whole selection. Repeated IDs are combined. Use plain positive numbers with up to two decimal places, without separators or currency symbols. Leave the other side blank or zero. Avoid embedded tabs and line breaks. Row numbers refer to the paste. Fix invalid rows before reviewing totals.

## Scope
Arithmetic only. A balanced entry can still have an incorrect ledger, duplicate posting or missing transaction. No Excel file parsing or Tally import.

## Contributing
Run node test.js with Node 18 or later. Include a regression case with fixes. Report issues with invented example rows, expected result and observed result. Never post confidential records.

Licensed under Apache-2.0. See LICENSE.
