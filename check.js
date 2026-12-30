// Amounts stay in integer paise, including in the exported report.
function paise(s) {
  if (!s) return 0n
  const v = s.replace(/^₹\s*/, '')
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d{1,2})?$/.test(v) || v.length>32) return null
  const [whole, fraction='']=v.replaceAll(',','').split('.')
  return BigInt(whole)*100n + BigInt(fraction.padEnd(2,'0'))
}
function money(n) {
  return '₹'+(n/100n).toLocaleString('en-IN')+'.'+String(n%100n).padStart(2,'0')
}
function fields(line, sep) {
  const parts=[]
  let s='', quoted=false, closed=false
  for(let i=0;i<line.length;i++){
    const c=line[i]
    if(quoted){
      if(c!=='"') s+=c
      else if(line[i+1]==='"'){s+='"';i++}
      else {quoted=false;closed=true}
    } else if(c===sep){parts.push(s.trim());s='';closed=false}
    else if(c==='"'&&!s&&!closed) quoted=true
    else if(c==='"'||closed) return null
    else s+=c
  }
  return quoted ? null : [...parts,s.trim()]
}
function analyze(text){
  const groups=new Map(), errors=[], seen=new Map(), duplicates=[]
  let dateCol=-1,noteCol=-1,sep, order=[0,1,2,3], debit=0n,credit=0n
  if(text.length>2000000) return {errors:['Use a smaller selection (max 2 million characters).']}
  const lines=text.replace(/^\uFEFF/,'').split(/\r\n?|\n/)
  for(let i=0;i<lines.length;i++){
    const line=lines[i], row=i+1
    if(!line.trim()) continue
    const first=!sep
    if(first) sep=line.includes('\t')?'\t':','
    const parts=fields(line,sep)
    const fail=msg=>errors.push('Row '+row+' — '+msg)
    if(!parts){fail('Check quotation marks. Use one line per entry.');continue}
    if(first){
      const names=parts.map(x=>x.toLowerCase().replace(/[ ._-]/g,''))
      const map=[['voucher','voucherid','voucherno','vouchernumber','vchno'],['ledger','ledgername','account','particulars'],['debit','dr','debitamount'],['credit','cr','creditamount']]
      const matches=map.map(keys=>names.reduce((a,x,k)=>keys.includes(x)?[...a,k]:a,[]))
      if(matches.every(m=>m.length===1)){order=matches.map(m=>m[0]);order.width=parts.length
        dateCol=names.findIndex(x=>['date','voucherdate'].includes(x))
        noteCol=names.indexOf('narration')
        if(names.filter(x=>['date','voucherdate'].includes(x)).length>1 || names.filter(x=>x==='narration').length>1) return {errors:['Remove duplicate date or narration columns.']}
        continue}
    }
    if(parts.length!==(order.width||4)){fail('Check column count. Quote amounts containing commas in CSV.');continue}
    const [id,ledger,d,c]=order.map(j=>parts[j])
    if(!id||!ledger){fail('Enter a voucher ID and ledger.');continue}
    const dr=paise(d),cr=paise(c)
    if(dr===null||cr===null){fail('Check amount format, e.g. 1,25,000.50. No negatives.');continue}
    if((dr>0n)===(cr>0n)){fail('Enter a positive amount on exactly one side.');continue}
    const key=JSON.stringify([id,ledger,String(dr),String(cr)])
    if(seen.has(key)) duplicates.push('Rows '+seen.get(key)+' and '+row+' match. Both counted.')
    else seen.set(key,row)
    if(!groups.has(id))groups.set(id,{id,dr:0n,cr:0n,rows:[],lines:[]})
    const g=groups.get(id)
    g.lines.push({ledger,dr,cr,date:parts[dateCol],note:parts[noteCol]});g.rows.push(row);g.dr+=dr;g.cr+=cr;debit+=dr;credit+=cr
  }
  if(!groups.size&&!errors.length)errors.push('Paste entries or choose a CSV first.')
  if(errors.length)return {errors}
  const items=Array.from(groups.values()).sort((a,b)=>Number(b.dr!==b.cr)-Number(a.dr!==a.cr))
  return {hasDates:dateCol>=0,errors,items,debit,credit,duplicates,bad:items.filter(x=>x.dr!==x.cr).length}
}
function difference(g){
  if(g.dr===g.cr)return 'Balanced'
  return g.dr>g.cr?'Dr +'+money(g.dr-g.cr):'Cr +'+money(g.cr-g.dr)
}
function report(items){
  const cell=s=>'"'+(/^[=+@\-\t\r\n＝＋－＠]/.test(s)?"'":"")+s.replaceAll('"','""')+'"'
  return ['Voucher,Source rows,Debit INR,Credit INR,Result',...items.map(g=>
    [g.id,g.rows.join(' / '),money(g.dr).slice(1).replaceAll(',',''),money(g.cr).slice(1).replaceAll(',',''),difference(g)].map(cell).join(',')
  )].join('\r\n')
}
function inspectRows(text){
  const r=analyze(text)
  if(r.errors.length)return r.errors.join('\n')
  return ['Vouchers checked: '+r.items.length+' • Out of balance: '+r.bad,...r.items.filter(x=>x.dr!==x.cr).map(x=>x.id+' — '+difference(x))].join('\n')
}
if(typeof module!=='undefined')module.exports=Object.assign(inspectRows,{analyze,report,paise,money})
