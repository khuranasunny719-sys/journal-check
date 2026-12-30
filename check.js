// Store money as integer paise to avoid floating point rounding.
function paise(value) {
  if (!value) return 0n
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return null
  const [whole, fraction = ''] = value.split('.')
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'))
}

function inspectRows(text) {
  const totals = new Map(), errors = []
  text.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return
    const fields = line.split('\t').map(s => s.trim())
    if (!index && fields.join('|').toLowerCase() === 'voucher|ledger|debit|credit') return
    const [id, ledger, debit, credit] = fields
    const fail = message => errors.push('Row ' + (index + 1) + ' — ' + message)
    if (fields.length !== 4 || !id || !ledger) return fail('Need four cells including voucher and ledger.')
    const dr = paise(debit), cr = paise(credit)
    if (dr === null || cr === null) return fail('Use non-negative numbers with up to two decimals, without commas.')
    if ((dr > 0n) === (cr > 0n)) return fail('Enter one positive amount on one side only.')
    totals.set(id, (totals.get(id) || 0n) + dr - cr)
  })
  if (errors.length) return 'Fix these rows before checking balances.\n' + errors.join('\n')
  if (!totals.size) return 'Paste entries first.'
  for (const [id, diff] of totals) {
    if (!diff) continue
    const n = diff < 0n ? -diff : diff
    errors.push(id + ' — ' + (diff > 0n ? 'Debit' : 'Credit') + ' exceeds other side by ₹' +
      n / 100n + '.' + String(n % 100n).padStart(2, '0'))
  }
  return 'Vouchers checked: ' + totals.size + '   •   Out of balance: ' + errors.length + '\n' + errors.join('\n')
}
if (typeof module !== 'undefined') module.exports = inspectRows
