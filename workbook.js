// Read only the workbook, its single worksheet and shared strings. No execution or network access.
async function readWorkbook(buffer){
  const bytes=new Uint8Array(buffer), view=new DataView(buffer)
  const u16=i=>view.getUint16(i,true), u32=i=>view.getUint32(i,true)
  const decode=a=>new TextDecoder('utf-8',{fatal:true}).decode(a)
  const fail=msg=>{throw Error(msg)}
  let p=bytes.length-22
  while(p>=0 && u32(p)!==0x06054b50)p--
  if(p<0 || u16(p+10)>500)fail('Use an unencrypted .xlsx workbook or paste values.')
  const count=u16(p+10), files=new Map()
  p=u32(p+16)
  for(let k=0;k<count;k++){
    if(u32(p)!==0x02014b50 || u16(p+8)&1)fail('Invalid or encrypted workbook.')
    const name=decode(bytes.slice(p+46,p+46+u16(p+28)))
    files.set(name,{method:u16(p+10),size:u32(p+20),length:u32(p+24),start:u32(p+42),crc:u32(p+16)})
    p+=46+u16(p+28)+u16(p+30)+u16(p+32)
  }
  let remaining=12000000
  async function xml(name){
    const f=files.get(name)
    if(!f||![0,8].includes(f.method)||u32(f.start)!==0x04034b50)fail('Unsupported workbook. Try the template.')
    const start=f.start+30+u16(f.start+26)+u16(f.start+28)
    let data=bytes.slice(start,start+f.size)
    if(f.length>remaining)fail('Workbook too large. Split into smaller files.')
    if(f.method===8){
      const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
      const reader=stream.getReader(), out=new Uint8Array(f.length)
      let n=0
      while(true){
        const {value,done}=await reader.read()
        if(done)break
        if(n+value.length>out.length){reader.cancel();fail('Invalid workbook length.')}
        out.set(value,n);n+=value.length
      }
      if(n!==out.length)fail('Incomplete workbook.')
      data=out
    }
    remaining-=data.length
    let crc=-1
    for(const b of data){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
    if((~crc>>>0)!==f.crc)fail('Damaged workbook. Save a fresh copy.')
    const source=decode(data)
    if(/<!DOCTYPE|<!ENTITY/i.test(source))fail('Unsupported XML in workbook.')
    const doc=new DOMParser().parseFromString(source,'application/xml')
    if(doc.querySelector('parsererror'))fail('Invalid worksheet XML.')
    return doc
  }
  const book=await xml('xl/workbook.xml')
  const sheets=book.querySelectorAll('sheet')
  if(sheets.length!==1 || !files.has('xl/worksheets/sheet1.xml') || (sheets[0].getAttribute('state')||'visible')!=='visible')fail('Use one visible worksheet. Copy the journal to a new workbook.')
  const epoch1904=/^(1|true)$/i.test(book.querySelector('workbookPr')?.getAttribute('date1904'))
  const rich=e=>Array.from(e.querySelectorAll('t'),t=>t.textContent).join('')
  const strings=files.has('xl/sharedStrings.xml')?Array.from((await xml('xl/sharedStrings.xml')).querySelectorAll('si'),rich):[]
  const sheet=await xml('xl/worksheets/sheet1.xml')
  if(sheet.querySelector('f,mergeCell'))fail('Remove merged cells and paste formulas as values before importing.')
  const lines=[]
  let width=0,dateIndex=-1,total=0
  for(const row of sheet.querySelectorAll('sheetData > row')){
    const cells=[], number=Number(row.getAttribute('r'))
    if(!Number.isInteger(number)||number<1||number>20000)fail('Use rows 1–20,000.')
    if(/^(1|true)$/.test(row.getAttribute('hidden')))fail('Unhide rows before importing.')
    for(const c of row.querySelectorAll('c')){
      const type=c.getAttribute('t')||'n'
      const ref=c.getAttribute('r')
      let v=c.querySelector('v')?.textContent||''
      if(type==='inlineStr')v=rich(c)
      else if(type==='s')v=strings[Number(v)]
      else if(!['n','str','d'].includes(type))fail('Check cell '+ref+' and paste plain values.')
      if(v===undefined||/[\r\n\t]/.test(v))fail('Invalid or multiline value in '+ref)
      if(!v)continue
      if(!/^[A-Z]\d+$/.test(ref))fail('Use columns A–Z.')
      const j=ref.charCodeAt(0)-65
      if(j===dateIndex && type==='n' && /^\d{1,6}(?:\.0+)?$/.test(v)){
        const serial=Number(v)
        if(!epoch1904&&serial<=60)fail('Check date in '+ref)
        v=new Date((serial-(epoch1904?24107:25569))*86400000).toISOString().slice(0,10)
      }
      if(type==='d')v=v.split('T')[0]
      total+=v.length
      if(total>1800000)fail('Use a smaller sheet.')
      cells[j]=v
    }
    if(!cells.length)continue
    if(!width){width=cells.length;dateIndex=cells.findIndex(v=>/^\s*(voucher[ ._-]?)?date\s*$/i.test(v))}
    if(cells.length>width)fail('Check extra columns on row '+number)
    lines[number-1]=Array.from({length:width},(_,j)=>'"'+(cells[j]||'').replaceAll('"','""')+'"').join('\t')
  }
  return lines.join('\n')
}
