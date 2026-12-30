function tallyDate(s){
  const iso=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  const india=/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(s)
  if(!iso&&!india)return ''
  const [y,m,d]=iso?iso.slice(1):india.slice(1).reverse()
  const day=y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0')
  const dt=new Date(day+'T00:00:00Z')
  return Number(y)>=1900&&Number.isFinite(+dt)&&dt.toISOString().startsWith(day)?day.replaceAll('-',''):''
}
function tallyXML(r,defaultDate=''){
  const fail=s=>{throw Error(s)}
  if(r.errors.length||r.bad)fail('Fix all voucher differences before exporting.')
  if(r.duplicates.length)fail('Resolve repeated rows before exporting. Combine genuine split lines if appropriate.')
  const esc=s=>{
    if(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/.test(s))fail('Remove control characters.')
    return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  }
  const amounts=n=>String(n/100n)+'.'+String(n%100n).padStart(2,'0')
  const vouchers=r.items.map(g=>{
    const dates=new Set(g.lines.map(l=>tallyDate(l.date??defaultDate)))
    if(dates.size!==1||dates.has(''))fail(g.id+' — supply one valid date for all rows (YYYY-MM-DD or DD/MM/YYYY).')
    const notes=new Set(g.lines.map(l=>l.note).filter(Boolean))
    if(notes.size>1)fail(g.id+' — use one narration per voucher.')
    if(new Set(g.lines.map(l=>l.ledger.toLowerCase())).size<2)fail(g.id+' — use at least two different ledgers.')
    const entries=g.lines.map(l=>'<ALLLEDGERENTRIES.LIST><LEDGERNAME>'+esc(l.ledger)+'</LEDGERNAME><ISDEEMEDPOSITIVE>'+(l.dr?'Yes':'No')+'</ISDEEMEDPOSITIVE><AMOUNT>'+(l.dr?'-':'')+amounts(l.dr||l.cr)+'</AMOUNT></ALLLEDGERENTRIES.LIST>').join('\n')
    return '<VOUCHER VCHTYPE="Journal" ACTION="Create"><DATE>'+[...dates][0]+'</DATE><NARRATION>'+esc([...notes][0]||'')+'</NARRATION><VOUCHERTYPENAME>Journal</VOUCHERTYPENAME><VOUCHERNUMBER>'+esc(g.id)+'</VOUCHERNUMBER>\n'+entries+'\n</VOUCHER>'
  })
  return '<?xml version="1.0" encoding="UTF-8"?>\n<ENVELOPE><HEADER><VERSION>1</VERSION><TALLYREQUEST>Import</TALLYREQUEST><TYPE>Data</TYPE><ID>Vouchers</ID></HEADER><BODY><DESC></DESC><DATA><TALLYMESSAGE>\n'+vouchers.join('\n')+'\n</TALLYMESSAGE></DATA></BODY></ENVELOPE>'
}
if(typeof module!=='undefined')module.exports={tallyXML,tallyDate}
