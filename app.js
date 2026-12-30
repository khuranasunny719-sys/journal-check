const el=id=>document.getElementById(id)
const input=el('data'), summary=el('summary'), list=el('list')
let result,revision=0
function reset(){
  revision++
  result=null
  el('message').textContent=''
  el('daylabel').hidden=false
  summary.hidden=el('export').hidden=true
  el('empty').hidden=false
  el('notes').textContent=''
  list.replaceChildren()
}
function status(message,warn){
  el('empty').hidden=true
  summary.hidden=false
  summary.className=warn?'warn':''
  summary.textContent=message
}
function run(){
  reset()
  const r=analyze(input.value)
  const notes=r.errors.length?r.errors:r.duplicates
  el('notes').textContent=notes.slice(0,100).join('\n')+(notes.length>100?'\nShowing first 100.':'')
  if(r.errors.length){status('Check input before reviewing totals',true);return}
  result=r
  el('daylabel').hidden=r.hasDates
  status(r.bad+' of '+r.items.length+' out of balance · '+r.duplicates.length+' possible repeats',r.bad||r.duplicates.length)
  const table=document.createElement('table')
  const head=table.createTHead().insertRow()
  for(const title of ['Voucher','Debit','Credit','Result']){
    const th=document.createElement('th');th.textContent=title;head.append(th)
  }
  const body=table.createTBody()
  function row(cells,bad){
    const tr=body.insertRow()
    if(bad)tr.className='bad'
    for(const text of cells)tr.insertCell().textContent=text
  }
  for(const g of r.items.slice(0,100))row([g.id,money(g.dr),money(g.cr),difference(g)],g.dr!==g.cr)
  row(['Total',money(r.debit),money(r.credit),''],false)
  list.append(table)
  if(r.items.length>100)list.append('Showing first 100. Totals and CSV include all vouchers.')
  el('export').hidden=false
}
input.oninput=reset
el('check').onclick=run
el('clear').onclick=()=>{input.value='';reset();input.focus()}
el('demo').onclick=()=>{
  if(input.value.trim()&&!confirm('Replace the current entries with the sample?'))return
  input.value='Voucher\tLedger\tDebit\tCredit\nV01\tCash\t500\t\nV01\tSales\t\t500\nV02\tRent\t850\t\nV02\tBank\t\t800\nV03\tBank\t200\t\nV03\tCustomer\t\t250'
  run()
}
el('open').onclick=()=>el('file').click()
el('file').onchange=async e=>{
  const f=e.target.files[0]
  e.target.value=''
  if(!f)return
  reset()
  if(f.size>2000000)return status('Choose an Excel or CSV file under 2 MB.',true)
  const ticket=revision
  try{
    const bytes=await f.arrayBuffer()
    const text=/\.xlsx$/i.test(f.name)?await readWorkbook(bytes):new TextDecoder('utf-8',{fatal:true}).decode(bytes)
    if(ticket!==revision)return
    if(input.value.trim()&&!confirm('Replace current entries with the selected file?'))return
    input.value=text
    run()
  }catch(err){if(ticket===revision)status('Cannot read file. '+err.message+' Try the Excel template or paste values.',true)}
}
el('export').onclick=()=>{
  if(!result)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\uFEFF',report(result.items)],{type:'text/csv;charset=utf-8'}))
  a.download='voucher-report.csv';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
el('copy').onclick=async()=>{
  const link='https://journal-check-inr.ksc-accounts-4903.chatgpt.site/'
  try{await navigator.clipboard.writeText(link);el('copy').textContent='Copied!'
    setTimeout(()=>el('copy').textContent='Copy link',2000)
  }catch{prompt('Copy this link',link)}
}
el('example').onclick=()=>{
  if(input.value.trim()&&!confirm('Replace current entries with the balanced example?'))return
  input.value='Voucher,Ledger,Debit,Credit,Date,Narration\nJV001,Rent Expense,12500,,2026-04-30,April rent\nJV001,Rent Payable,,12500,2026-04-30,April rent'
  run()
}
el('day').oninput=()=>{el('message').textContent=''}
el('xml').onclick=()=>{
  run()
  const msg=el('message')
  msg.className=''
  if(!result){msg.textContent='Check the voucher report for input errors.';return}
  try{
    const xml=tallyXML(result,el('day').value)
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([xml],{type:'application/xml;charset=utf-8'}))
    a.download='tally-journals.xml';a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),15000)
    msg.className='ok'
    msg.textContent=result.items.length+' Journal voucher(s) prepared. Verify in a test company before using live books.'
  }catch(err){msg.textContent=err.message}
}
// Shared demos load only the built-in example. Never include workbook data in a link.
if(location.hash==='#demo') el('example').click()
