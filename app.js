const $=id=>document.getElementById(id)
const icons={
 sheet:'M3 4h18v16H3z M3 9h18M3 14h18M9 9v11',
 list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
 code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',
 upload:'M12 15V3M7 8l5-5 5 5M3 16v5h18v-5',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 share:'M8 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0m13-7a3 3 0 1 1-6 0 3 3 0 0 1 6 0m0 14a3 3 0 1 1-6 0 3 3 0 0 1 6 0M8 11l7-5M8 13l7 5',
 shield:'M12 2l9 4v5q0 7-9 11-9-4-9-11V6zM8 12l3 3 5-6',
 chat:'M3 4h18v14H9l-6 4zM7 9h10M7 13h7',plus:'M12 4v16M4 12h16',
 up:'M5 19 19 5M5 5h14v14',down:'M19 5 5 19M19 19H5V5',
 check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7',
 flag:'M5 22V4q4-3 8 0t8 0v10q-4 3-8 0t-8 0',
 paste:'M8 5H4v16h16V5h-4M8 3h8v5H8zM8 12h8M8 16h6',
 remove:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7'
}
function icon(k){return '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.i)))
const names=['Voucher','Date','Ledger','Debit','Credit','Narration']
const aliases=[['voucher','voucherid','voucherno','vouchernumber','vchno'],['date','voucherdate'],['ledger','ledgername','account','particulars'],['debit','dr','debitamount'],['credit','cr','creditamount'],['narration','remarks','description']]
const sample=[
 ['JV-101','30/04/2026','Office Rent','25000','','April rent'],
 ['JV-101','30/04/2026','Rent Payable','','25000','April rent'],
 ['JV-102','30/04/2026','Electricity Expense','4850','','Power bill'],
 ['JV-102','30/04/2026','Expenses Payable','','4800','Power bill'],
 ['JV-103','30/04/2026','Depreciation','3500','','Equipment'],
 ['JV-103','30/04/2026','Depreciation Reserve','','3500','Equipment'],
 ['JV-104','30/04/2026','Salary Expense','42500','','April payroll'],
 ['JV-104','30/04/2026','Salary Payable','','42500','April payroll']
]
const blank=()=>['','','','','','']
const node=(tag,text)=>{const x=document.createElement(tag);x.textContent=text;return x}
const quote=s=>'"'+s.replaceAll('"','""')+'"'
const demoURL='https://journal-check-inr.ksc-accounts-4903.chatgpt.site/try.html'
let rows=[],dirty=false,review=false,only=false,start=0,visible=[],groups,byRow,issues,batch,origin
const limit=50
function download(name,content,type){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
function modal(title,html){
 $('heading').textContent=title;$('body').innerHTML=html;$('error').textContent=''
 if(!$('modal').open)$('modal').showModal()
}
$('close').onclick=()=>$('modal').close()
function load(data,label,protect=true){
 if(protect&&dirty&&!confirm('Replace your journal? Unsaved changes will be lost.'))return
 clearHistory();rows=data;dirty=protect;origin=label;$('source').textContent=label
 $('modal').close();page(false)
}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}}
function evaluate(){
 // Validate each voucher independently so one bad row never hides other errors.
 groups=new Map();byRow=[];issues=[]
 let dr=0n,cr=0n
 rows.forEach((r,i)=>{
   const id=r[0].trim()||Symbol()
   if(!groups.has(id))groups.set(id,{id:r[0].trim(),rows:[],dr:0n,cr:0n})
   const g=groups.get(id);g.rows.push(i);byRow.push(g)
   g.dr+=paise(r[3].trim())||0n;g.cr+=paise(r[4].trim())||0n
 })
 const text=names.join('\t')+'\n'+rows.map(r=>r.map(quote).join('\t')).join('\n')
 batch=analyze(text)
 for(const g of groups.values()){
   dr+=g.dr;cr+=g.cr
   const part=names.join('\t')+'\n'+g.rows.map(i=>rows[i].map(quote).join('\t')).join('\n')
   const r=analyze(part)
   if(r.errors.length){g.reason=r.errors[0].replace(/^Row \d+ — /,'');g.status='Check row'}
   else if(r.bad){g.status=difference(g);g.reason=(g.dr>g.cr?'Debit exceeds credit by ':'Credit exceeds debit by ')+money(g.dr>g.cr?g.dr-g.cr:g.cr-g.dr)+'.'}
   else if(r.duplicates.length){g.reason='Review repeated entries. Both are counted.';g.status='Repeated'}
   else {
     try{tallyXML(r);g.status='Balanced'}
     catch(e){g.reason=e.message.replace(g.id+' — ','');g.status=g.reason.includes('date')?'Check date':'Review'}
   }
   if(g.reason)issues.push(g)
 }
 $('errorCsv').hidden=!issues.length
 $('size').textContent=rows.length+' rows · '+groups.size+' vouchers'
 $('dr').textContent=money(dr);$('cr').textContent=money(cr)
 $('balanced').textContent=(groups.size-issues.length)+' / '+groups.size
 $('issues').textContent=issues.length;$('badge').textContent=issues.length
 const notice=$('notice'),g=issues[0]
 notice.className=g?'':'ok'
 notice.innerHTML=icon(g?'flag':'check')
 if(g){
   notice.append(node('strong',g.id||'Row '+(g.rows[0]+1)),node('span',g.reason))
   const b=node('button','Review →');b.onclick=()=>{page(false);filter(true);$('grid').querySelector('input')?.focus()};notice.append(b)
 }else notice.append(node('span',rows.length?'All vouchers passed the checks. Review the XML before importing.':'Add a row or import a workbook to get started.'))
 $('export').disabled=!rows.length
 $('save').disabled=!rows.length
}
function paint(){
 const q=$('search').value.toLowerCase().trim()
 const table=$('grid');table.replaceChildren()
 const head=table.createTHead().insertRow()
 const labels=review?['#','Voucher','Rows','Debit','Credit','Status','']:['#',...names,'Status','']
 labels.forEach((v,i)=>{const h=node('th',v);if(i===3+Number(!review)||i===4+Number(!review))h.className='num';head.append(h)})
 const body=table.createTBody()
 const matching=new Set([...groups.values()].filter(g=>(!only||g.reason)&&(!q||g.rows.some(i=>rows[i].some(x=>x.toLowerCase().includes(q))))))
 visible=review?[...matching]:rows.map((r,i)=>i).filter(i=>matching.has(byRow[i]))
 if(start>=visible.length)start=0
 const slice=visible.slice(start,start+limit)
 slice.forEach((item,k)=>{
   const g=review?item:byRow[item],tr=body.insertRow()
   tr.className=g.reason?'bad':''
   tr.insertCell().textContent=review?start+k+1:item+1
   if(review){
     for(const v of [g.id,g.rows.map(i=>i+1).join(', '),money(g.dr),money(g.cr)]){
       const td=tr.insertCell();td.textContent=v;if(v.startsWith('₹'))td.className='num'
     }
   }else rows[item].forEach((v,j)=>{
     const td=tr.insertCell(),input=document.createElement('input')
     td.className=['','date','ledger','num','num','note'][j]
     input.value=v;input.title=v;input.setAttribute('aria-label',names[j]+' row '+(item+1));input.autocomplete='off'
     if(j===3||j===4)input.inputMode='decimal'
     if(j===1)input.placeholder='DD/MM/YYYY'
     let edit=null
     input.onblur=()=>{edit=null}
     input.oninput=()=>{
       if(!edit){edit={i:item,before:rows[item].slice()};record(edit)}

       rows[item][j]=input.value;edit.after=rows[item].slice();input.title=input.value;dirty=true
       evaluate()
       Array.from(body.rows).forEach((row,n)=>mark(row,byRow[slice[n]]))
     }
     input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();body.rows[k+1]?.cells[j+1].firstChild.focus()}}
     input.onpaste=e=>{const v=e.clipboardData.getData('text');if(v.includes('\t')||v.trim().includes('\n')){e.preventDefault();parse(v,'Excel paste')}}
     td.append(input)
   })
   const tag=node('span',g.status);tag.className='tag';tr.insertCell().append(tag);mark(tr,g)
   const b=node('button',review?'Edit':'')
   if(review)b.onclick=()=>{page(false);start=Math.floor(g.rows[0]/limit)*limit;paint();$('grid').tBodies[0].rows[g.rows[0]%limit].cells[1].firstChild.focus()}
   else {
     b.innerHTML=icon('remove');b.setAttribute('aria-label','Remove row '+(item+1))
     b.onclick=()=>{if(rows[item].some(Boolean)&&!confirm('Remove row '+(item+1)+'?'))return;record({i:item,before:rows[item].slice(),after:null});rows.splice(item,1);dirty=true;refresh()}
   }
   tr.insertCell().append(b)
 })
 if(!visible.length){const c=body.insertRow().insertCell();c.colSpan=labels.length;c.textContent='No matching entries.'}
 $('range').textContent=visible.length?(start+1)+'–'+(start+slice.length)+' of '+visible.length:'0 results'
 $('prev').disabled=!start;$('next').disabled=start+limit>=visible.length
}
function mark(tr,g){
 tr.className=g.reason?'bad':''
 const s=tr.querySelector('.tag');s.textContent=g.status;s.title=g.reason||'Balanced'
}
function refresh(){evaluate();paint()}
function filter(flag){
 only=flag;start=0;$('search').value=''
 $('only').classList.toggle('selected',only);$('all').classList.toggle('selected',!only);paint()
}
function page(flag){
 review=flag;$('page').textContent=flag?'Voucher report':'Journal editor'
 $('title').textContent=flag?'Voucher report':'Journal entries'
 $('all').textContent=flag?'All vouchers':'All entries'
 $('add').hidden=flag;$('paste').hidden=flag
 document.querySelectorAll('nav [data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===(flag?'review':'edit')))
 evaluate();filter(false)
}
$('prev').onclick=()=>{start-=limit;paint()}
$('next').onclick=()=>{start+=limit;paint()}
$('only').onclick=()=>filter(true);$('all').onclick=()=>filter(false)
$('search').oninput=()=>{start=0;paint()}
$('new').onclick=()=>load([blank(),blank()],'New journal')
$('add').onclick=()=>{const r=blank();r[1]=rows.at(-1)?.[1]||'';record({i:rows.length,before:null,after:r.slice()});rows.push(r);dirty=true;page(false);start=Math.floor((rows.length-1)/limit)*limit;paint();$('grid').tBodies[0].lastChild.cells[1].firstChild.focus()}
$('save').onclick=()=>{
 const safe=s=>quote(/^[=+@\-＝＋＠－]/.test(s.trim())?"'"+s:s)
 if(review){
   const out=[['Voucher','Rows','Debit INR','Credit INR','Result'],...[...groups.values()].map(g=>[g.id,g.rows.map(i=>i+1).join(' / '),money(g.dr),money(g.cr),g.status])]
   download('voucher-report.csv','\uFEFF'+out.map(r=>r.map(safe).join(',')).join('\r\n'),'text/csv')
 }else download('journal.csv','\uFEFF'+[names,...rows].map(r=>r.map(safe).join(',')).join('\r\n'),'text/csv')
}
function parse(text,label){
 try{
   if(text.length>2000000)throw Error('Split the journal into smaller files.')
   const lines=text.replace(/^\uFEFF/,'').split(/\r\n?|\n/).filter(x=>x.trim())
   if(!lines.length)throw Error('No entries found.')
   if(lines.length>5001)throw Error('Use up to 5,000 rows per batch.')
   const sep=lines[0].includes('\t')?'\t':','
   const data=lines.map(l=>fields(l,sep)),first=data[0]
   if(!first||first.length<4||first.length>26||data.some(r=>!r||r.length!==first.length))throw Error('Use 4–26 consistent columns. Include blank cells and check quotation marks.')
   const auto=aliases.map(keys=>first.findIndex(v=>keys.includes(v.toLowerCase().replace(/[ ._-]/g,''))))
   const header=auto.filter(x=>x>=0).length>=2
   modal('Match your columns','<p id="fileName"></p><label><input style="display:inline;width:auto" type="checkbox" id="header"> First row contains column names</label><div class="inputs" id="mapping"></div><label id="fallback">Date for all vouchers<input type="date" id="date"></label><p>Preview the first entry before replacing the current sheet.</p><pre id="example"></pre><button id="apply" class="primary">Load entries</button>')
   $('fileName').textContent=label+' · '+first.length+' columns'
   $('header').checked=header
   const selects=names.map((name,j)=>{
     const l=node('label',name),s=document.createElement('select')
     s.add(new Option(j===1?'Use one date':j===5?'Skip':'Select column','-1'))
     first.forEach((v,i)=>s.add(new Option(String.fromCharCode(65+i)+' · '+v.slice(0,45),i)))
     s.value=header?auto[j]:[0,-1,1,2,3,-1][j];l.append(s);$('mapping').append(l)
     return s
   })
   const project=r=>selects.map((s,j)=>r[Number(s.value)]??(j===1?$('date').value:''))
   function update(){
     $('fallback').hidden=selects[1].value!=='-1'
     const r=project(data[Number($('header').checked)]||[])
     $('example').textContent=names.map((n,j)=>n+'   '+(r[j]||'—')).join('\n')
   }
   for(const e of [...selects,$('header'),$('date')])e.onchange=update
   update()
   $('apply').onclick=()=>{
     const indices=selects.map(s=>Number(s.value)),used=indices.filter(i=>i>=0)
     if([0,2,3,4].some(i=>indices[i]<0)||new Set(used).size!==used.length)return $('error').textContent='Map voucher, ledger, debit and credit to separate columns.'
     const mapped=data.slice(Number($('header').checked)).map(project)
     if(!mapped.length||mapped.length>5000)return $('error').textContent='Load 1–5,000 entries.'
     load(mapped,label)
   }
 }catch(e){showImport();$('error').textContent=e.message}
}
async function openFile(f){
 if(!f)return
 showImport()
 const picker=$('file')
 try{
   if(f.size>2000000)throw Error('Use a file under 2 MB.')
   const bytes=await f.arrayBuffer()
   const text=/\.xlsx$/i.test(f.name)?await readWorkbook(bytes):new TextDecoder('utf-8',{fatal:true}).decode(bytes)
   if($('modal').open&&picker===$('file'))parse(text,f.name)
 }catch(e){$('error').textContent=e.message+' Try the template or paste values.'}
}
function showImport(){
 modal('Import journal','<label id="pick">Drop a file here or choose from your device<input id="file" type="file" accept=".csv,.tsv,.txt,.xlsx"></label><p>One sheet · Up to 2 MB and 5,000 entries · Plain values only</p><p><a href="journal-template.xlsx" download>Download Excel template ↓</a></p><button id="alternate">Paste from Excel</button>')
 $('file').onchange=e=>openFile(e.target.files[0]);$('alternate').onclick=showPaste
}
function showPaste(){
 modal('Paste Excel entries','<p>Copy the whole table, including column names if available. You can match the columns next.</p><textarea id="raw" rows="8" placeholder="Paste cells here…"></textarea><button class="primary" id="match">Match columns</button>')
 $('raw').focus();$('match').onclick=()=>parse($('raw').value,'Excel paste')
}
$('import').onclick=showImport;$('paste').onclick=showPaste
document.ondragover=e=>{e.preventDefault();if(!$('modal').open)$('drop').style.display='grid'}
document.ondragleave=e=>{if(!e.relatedTarget)$('drop').style.display='none'}
document.ondrop=e=>{e.preventDefault();$('drop').style.display='none';openFile(e.dataTransfer.files[0])}
function exportXML(){
 evaluate()
 if(!rows.length||issues.length||batch.errors.length){
   modal('Review before export','<p id="reason"></p><button id="fix" class="primary">Go to editor</button>')
   $('reason').textContent=!rows.length?'Enter your vouchers first.':issues.length?issues.length+' voucher(s) need attention. '+issues[0].reason:batch.errors[0]
   $('fix').onclick=()=>{$('modal').close();page(false);if(issues.length)filter(true)}
   return
 }
 try{
   const xml=tallyXML(batch)
   modal('Review Tally XML','<p id="summary"></p><p>Journal · Create only · INR. Check exact ledger names, voucher numbers and dates. Import into a test company first. Reimporting can cause duplicates.</p><pre id="xml"></pre><button id="get" class="primary">Download Tally XML</button>')
   $('summary').textContent=origin+' · '+groups.size+' vouchers · Debit and credit '+money(batch.debit)+' each'
   $('xml').textContent=xml.slice(0,5000)+(xml.length>5000?'… (preview only)':'')
   $('get').onclick=()=>download('tally-journals.xml',xml,'application/xml;charset=utf-8')
 }catch(err){modal('Check the journal','');$('error').textContent=err.message}
}
$('export').onclick=exportXML
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>b.dataset.page==='xml'?exportXML():page(b.dataset.page==='review'))
$('guide').onclick=()=>{
 modal('Quick guide · कैसे इस्तेमाल करें','<p>1. Import Excel or paste values. Match each column once. Use Excel dates, DD/MM/YYYY or YYYY-MM-DD. Keep voucher IDs as text. Use one unique ID per transaction.</p><p>2. Click a cell to edit it. Review highlighted differences. Repeated lines, conflicting dates or narration, and invalid entries block XML.</p><p>3. Export Journal XML only. No invoices, GST, inventory, cost centres or bill allocations. Test in a separate company. This beta has not been verified in TallyPrime.</p><p lang="hi">Excel फ़ाइल खोलें। कॉलम मिलाएँ और हर वाउचर की तारीख जाँचें। पीली पंक्तियों में अंतर देखें। उदाहरण में JV-102 का क्रेडिट 4800 से 4850 करके देखें। अपनी बही में रकम मूल दस्तावेज़ से ही मिलाएँ। पहले टेस्ट कंपनी में XML जाँचें।</p><button id="again">Reload sample</button>')
 $('again').onclick=()=>load(sample.map(r=>r.slice()),'Sample journal',true)
}
$('share').onclick=()=>{
 modal('Share the sample','<p>Only the demo link is shared. Your journal stays private.</p><div class="row"><button id="copy">Copy link</button><a id="wa" target="_blank" rel="noreferrer">WhatsApp ↗</a><a id="li" target="_blank" rel="noreferrer">LinkedIn ↗</a></div><p id="link"></p>')
 $('link').textContent=demoURL
 $('wa').href='https://wa.me/?text='+encodeURIComponent('Can you find the ₹50 journal mismatch? Try this free Excel to Tally demo. '+demoURL)
 $('li').href='https://www.linkedin.com/sharing/share-offsite/?url='+encodeURIComponent(demoURL)
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(demoURL);$('copy').textContent='Copied'}catch{$('error').textContent='Copy the link below.'}}
}
const backStack=[],forwardStack=[]
function updateHistory(){
 $('undo').disabled=!backStack.length
 $('redo').disabled=!forwardStack.length
}
function clearHistory(){backStack.length=0;forwardStack.length=0;updateHistory()}
function record(edit){
 backStack.push(edit);if(backStack.length>80)backStack.shift()
 forwardStack.length=0;updateHistory()
}
function restore(from,to,undo){
 const edit=from.pop()
 if(!edit)return
 const old=undo?edit.after:edit.before,value=undo?edit.before:edit.after
 rows.splice(edit.i,old?1:0,...(value?[value.slice()]:[]))
 to.push(edit);dirty=true;updateHistory();page(false)
 start=Math.floor(edit.i/limit)*limit;paint()
 $('grid').tBodies[0].rows[edit.i%limit]?.scrollIntoView({block:'nearest'})
}
$('undo').onclick=()=>restore(backStack,forwardStack,true)
$('redo').onclick=()=>restore(forwardStack,backStack,false)
$('errorCsv').onclick=()=>{
 const safe=v=>quote(/^[=+@\-＝＋＠－]/.test(v.trim())?"'"+v:v)
 const lines=[['Editor row',...names,'Review reason']]
 rows.forEach((r,i)=>{if(byRow[i].reason)lines.push([String(i+1),...r,byRow[i].reason])})
 download('journal-issues.csv','\uFEFF'+lines.map(r=>r.map(safe).join(',')).join('\r\n'),'text/csv')
}
const initial=sample.map(r=>r.slice())
if(location.hash==='#demo')initial[3][4]='4850'
load(initial,'Sample journal',false)
if(location.hash==='#practice'){
 filter(true)
 const target=$('grid').querySelector('[aria-label="Credit row 4"]')
 target?.select()
 target?.scrollIntoView({block:'center',inline:'center'})
}
