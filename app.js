const el=id=>document.getElementById(id)
const input=el('data'), summary=el('summary'), list=el('list')
let result,revision=0
function reset(){
  revision++
  result=null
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
  if(f.size>2000000)return status('Choose a UTF-8 CSV under 2 MB.',true)
  const ticket=revision
  try{
    const text=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer())
    if(ticket!==revision)return
    if(input.value.trim()&&!confirm('Replace current entries with the selected file?'))return
    input.value=text
    run()
  }catch{if(ticket===revision)status('Cannot read file. Save as CSV UTF-8 or paste from Excel.',true)}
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
