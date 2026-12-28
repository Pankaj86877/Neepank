import {asset,loadScript} from './lazy.js'

let pdfMod,worker
async function ensurePdf(){
 if(!pdfMod){
  const [mod,w]=await Promise.all([import('/sarkari-assets/pdf.mjs'),asset('/sarkari-assets/pdf.worker.mjs')])
  mod.GlobalWorkerOptions.workerSrc=w
  pdfMod=mod
 }
 return pdfMod
}
export function warmPdf(){return ensurePdf()}

const qStartRe=/^(?:Q(?:uestion)?\.?\s*|प्रश्न\s*)?(\d{1,4})\s*[.):\-–—]\s*/i
const keyTitleRe=/\b(?:answer\s*key|correct\s*answers?|model\s*answers?|answers?\s*sheet|answer\s*table|key\s*sheet|उत्तर\s*(?:माला|कुंजी))\b|^answers?\s*[:\-–—]?\s*$/i
const pageNumRe=/^(?:page\s*\d+(?:\s*(?:of|\/)\s*\d+)?|pg\.?\s*\d+(?:\s*(?:of|\/)\s*\d+)?|\d+\s*(?:of|\/)\s*\d+|[-–—•|]\s*\d+\s*[-–—•|]|\d{1,3})$/i
const inlineFooterRe=/\s*(?:\|?\s*(?:page|pg\.?)\s*\d+(?:\s*(?:of|\/)\s*\d+)?)\s*$/i

const normForRepeat=s=>s.trim().toLowerCase().replace(/\d+/g,'#').replace(/\s+/g,' ')
const cleanSpaces=s=>s.replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim()

// Group PDF.js text items into horizontal visual rows preserving x positions
function itemsToRows(items){
 const rows=[]
 const sorted=items
  .filter(i=>i&&i.str&&i.str.trim())
  .map(i=>({x:i.transform[4],y:i.transform[5],w:i.width||0,t:i.str.trim()}))
  .sort((a,b)=>b.y-a.y||a.x-b.x)
 for(const it of sorted){
  let r=rows.at(-1)
  if(!r||Math.abs(r.y-it.y)>3.5)rows.push(r={y:it.y,c:[]})
  r.c.push(it)
 }
 rows.forEach(r=>r.c.sort((a,b)=>a.x-b.x))
 return rows
}

const joinCells=cells=>cleanSpaces(cells.map(a=>a.t).join(' '))

// Detect repeating headers/footers across pages (normalized top/bottom 2 rows)
function findRepeatingDecor(pageRowsList){
 const topCounts=new Map(),botCounts=new Map()
 const repeatRaw=new Set()
 if(pageRowsList.length<2)return {normSet:new Set(),rawList:[],repeatRegexes:[]}
 const isDecorCandidate=txt=>txt.length>=3&&!qStartRe.test(txt)&&!/^(?:\(?[A-D]\)|[A-D][.):])\s/.test(txt)
 for(const rows of pageRowsList){
  if(!rows.length)continue
  const tops=new Set(rows.slice(0,2).map(r=>joinCells(r.c)).filter(isDecorCandidate).map(normForRepeat))
  const bots=new Set(rows.slice(-2).map(r=>joinCells(r.c)).filter(isDecorCandidate).map(normForRepeat))
  for(const t of tops)topCounts.set(t,(topCounts.get(t)||0)+1)
  for(const b of bots)botCounts.set(b,(botCounts.get(b)||0)+1)
 }
 const normSet=new Set()
 for(const [k,v] of topCounts)if(v>=2)normSet.add(k)
 for(const [k,v] of botCounts)if(v>=2)normSet.add(k)
 // Capture literal header/footer strings for inline cleanup too (only sufficiently distinctive strings)
 for(const rows of pageRowsList){
  for(const r of [...rows.slice(0,2),...rows.slice(-2)]){
   const txt=joinCells(r.c)
   if(isDecorCandidate(txt)&&normSet.has(normForRepeat(txt))&&txt.length>=6)repeatRaw.add(txt)
  }
 }
 const repeatRegexes=[...normSet]
  .filter(n=>n.length>=8)
  .map(n=>new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/#/g,'\\d+'),'i'))
 return {normSet,rawList:[...repeatRaw].sort((a,b)=>b.length-a.length),repeatRegexes}
}

function stripDecorText(line,decor){
 let out=cleanSpaces(line)
 for(const dec of decor.rawList){
  if(out===dec)return ''
  const idx=out.indexOf(dec)
  if(idx>0&&idx>=out.length-dec.length-6)out=cleanSpaces(out.slice(0,idx))
  else if(idx===0&&out.length>dec.length+3)out=cleanSpaces(out.slice(dec.length))
 }
 if(decor.repeatRegexes){
  for(const re of decor.repeatRegexes){
   const m=out.match(re)
   if(m){
    if(m[0].length===out.length)return ''
    if(m.index>0&&m.index+m[0].length>=out.length-3)out=cleanSpaces(out.slice(0,m.index))
    else if(m.index===0)out=cleanSpaces(out.slice(m[0].length))
   }
  }
 }
 // Strip trailing "Page X of Y" glued onto an option line
 if(!pageNumRe.test(out))out=cleanSpaces(out.replace(inlineFooterRe,''))
 return out
}

// Check if a PDF page's rows look like an answer-key page/section
function isKeyPageRows(rows){
 return rows.some(r=>keyTitleRe.test(joinCells(r.c)))
}

// Convert one page's filtered rows into ordered reading lines (supports 2-column question pages)
function pageRowsToLines(rows,width,height,decor){
 // Remove header/footer rows and standalone page numbers at top/bottom edges
 const filtered=rows.filter((r,idx)=>{
  const txt=joinCells(r.c)
  if(!txt)return false
  if(qStartRe.test(txt))return true
  const isEdge=idx<2||idx>=rows.length-2||(r.y>height*0.92||r.y<height*0.07)
  if(isEdge&&(pageNumRe.test(txt)||decor.normSet.has(normForRepeat(txt))))return false
  return true
 })
 if(!filtered.length)return []

 // Keep key pages row-by-row so table rows (e.g. Q1..Q9 in row 1 or col 1) are preserved intact!
 if(isKeyPageRows(filtered)){
  return filtered.map(r=>stripDecorText(joinCells(r.c),decor)).filter(Boolean)
 }

 // Detect 2-column question pages by finding question-number starts in the middle-right region
 const rightStarts=filtered.flatMap(r=>
  r.c
   .filter(a=>a.x>width*0.36&&a.x<width*0.66&&qStartRe.test(a.t))
   .map(a=>a.x)
 )
 if(rightStarts.length<2){
  return filtered.map(r=>stripDecorText(joinCells(r.c),decor)).filter(Boolean)
 }

 // Compute column divider just left of the right column's starts
 rightStarts.sort((a,b)=>a-b)
 const mid=rightStarts[Math.floor(rightStarts.length*0.25)]-4
 // Check if any full-width heading row appears near the very top (e.g. paper title)
 const leftLines=[],rightLines=[]
 for(const r of filtered){
  const leftCells=r.c.filter(a=>a.x<mid)
  const rightCells=r.c.filter(a=>a.x>=mid)
  const lTxt=stripDecorText(joinCells(leftCells),decor)
  const rTxt=stripDecorText(joinCells(rightCells),decor)
  if(lTxt)leftLines.push(lTxt)
  if(rTxt)rightLines.push(rTxt)
 }
 return [...leftLines,...rightLines]
}

// Parse answer pairs from a key line (normalizes leading zeros: "01" -> 1!)
function parseKeyLine(line,answers){
 // Case 1: explicit Q/number paired with A-D (handles 1-A, 01. A, Q1: (B), 1 A, 1–C, 1→D, 1[A])
 const pairRe=/(?:^|[\s,;|])(?:Q\.?\s*)?(\d{1,4})\s*(?:[.):\-–—=→]|\[|\s)*\s*[\(\[]?([A-D])[\)\]]?(?=$|[\s,;.|])/gi
 let count=0
 for(const m of line.matchAll(pairRe)){
  const num=+m[1]
  if(num>=1&&num<=1000){
   answers[num]=m[2].toUpperCase()
   count++
  }
 }
 return count
}

// Handle vertical/tabular answer keys (row of numbers followed by row of A-D letters)
function parseTwoRowKey(lines,i,answers){
 const nums=(lines[i].match(/\b\d{1,4}\b/g)||[]).map(Number).filter(n=>n>=1&&n<=1000)
 if(nums.length<2||i+1>=lines.length)return 0
 const onlyNums=/^(?:(?:Q\.?\s*)?\d{1,4}[\s,;|.\-–—]*)+$/i.test(lines[i].trim())
 const nextTokens=(lines[i+1].trim().match(/[\(\[]?[A-D][\)\]]?/gi)||[]).map(t=>t.replace(/[^A-D]/gi,'').toUpperCase())
 const onlyLetters=/^(?:[\(\[]?[A-D][\)\]]?[\s,;|.\-–—]*)+$/i.test(lines[i+1].trim())
 if(onlyNums&&onlyLetters&&nextTokens.length===nums.length){
  nums.forEach((n,k)=>{answers[n]=nextTokens[k]})
  return nums.length
 }
 return 0
}

// Handle vertical split-column key: block of N numbers followed by block of N letters
function parseBlockKey(keyLines,answers){
 const allPairs=[]
 for(let i=0;i<keyLines.length;i++){
  const l=keyLines[i].trim()
  if(!l)continue
  const rowGot=parseTwoRowKey(keyLines,i,answers)
  if(rowGot>0){i++;continue}
  const got=parseKeyLine(l,answers)
  if(got===0){
   // Collect pure number or pure letter lines (some PDF tables read column-by-column)
   if(/^\d{1,4}[.)]?$/.test(l)||/^[(\[]?[A-D][)\]]?$/i.test(l))allPairs.push(l)
  }
 }
 if(allPairs.length>=2){
  const nums=allPairs.filter(t=>/^\d/.test(t)).map(t=>+t.replace(/\D/g,''))
  const lets=allPairs.filter(t=>!/^\d/.test(t)).map(t=>t.replace(/[^A-D]/gi,'').toUpperCase())
  if(nums.length===lets.length){
   nums.forEach((n,k)=>{if(answers[n]===undefined)answers[n]=lets[k]})
  }
 }
}

// Smart sequential option parser that NEVER splits on initials like "Dr. B. R. Ambedkar",
// "A. P. J. Abdul Kalam", "C. V. Raman", "U.S.", etc.
function splitOptions(raw){
 const text=cleanSpaces(raw)
 // Find candidate option markers in priority order:
 // 1. Parenthesized: (A) (B) (C) (D) or (a) (b) (c) (d)
 // 2. Right-paren uppercase: A) B) C) D)
 // 3. Right-paren lowercase: a) b) c) d)
 // 4. Period uppercase (strictly rejecting initials!): A. B. C. D.
 // 5. Period/colon mixed: A: B: C: D:
 const patterns=[
  {re:/(?:^|\s)\(([A-D])\)\s*/g,ci:false},
  {re:/(?:^|\s)\(([a-d])\)\s*/g,ci:true},
  {re:/(?:^|\s)([A-D])\)\s*/g,ci:false},
  {re:/(?:^|\s)([a-d])\)\s*/g,ci:true},
  {re:/(?:^|\s)([A-D]):\s*/g,ci:false},
  {re:/(?:^|\s)([A-D])\.\s*/g,ci:false,strictDot:true}
 ]

 const ABBR_BEFORE=/\b(?:Dr|Mr|Mrs|Ms|Prof|Sri|Smt|St|Jr|Sr|Gen|Col|Capt|Lt|Rev|Hon|No|Rs|e\.g|i\.e|vs|P|U|M|K|S|J|V|N|H|G|T|L|W|E|F|I|O|Q|X|Y|Z)\.$/i

 function findSequence(pat){
  const candidates=[]
  let m
  pat.re.lastIndex=0
  while((m=pat.re.exec(text))!==null){
   const letter=m[1].toUpperCase()
   const startIdx=m.index+(m[0].startsWith(' ')?1:0)
   const endIdx=m.index+m[0].length
   if(pat.strictDot){
    const before=text.slice(0,startIdx).trim()
    const after=text.slice(endIdx)
    // Reject if preceded by title/abbreviation/initial (e.g. "Dr. B." or "A. P. J.")
    if(ABBR_BEFORE.test(before))continue
    // Reject if preceded by another single uppercase initial like "Dr. B. R."
    if(/(?:^|\s)[A-Z]\.$/.test(before))continue
    // Reject if immediately followed by another single capital initial like "B. R. Ambedkar"
    if(/^[A-Z]\.(?:\s|$)/.test(after))continue
   }
   candidates.push({letter,startIdx,endIdx})
  }
  // Pick the earliest monotonic subsequence containing A -> B -> C -> D (or A -> B -> C -> ...)
  const target=['A','B','C','D']
  let best=null
  for(let i=0;i<candidates.length;i++){
   if(candidates[i].letter!=='A')continue
   const seq=[candidates[i]]
   let nextIdx=1
   for(let j=i+1;j<candidates.length&&nextIdx<4;j++){
    if(candidates[j].letter===target[nextIdx]){
     seq.push(candidates[j])
     nextIdx++
    }
   }
   if(seq.length===4){best=seq;break}
   if(!best||seq.length>best.length)best=seq
  }
  return best
 }

 // Choose the best matching pattern (prefer full 4-option match in pattern priority order)
 let chosen=null
 for(const pat of patterns){
  const seq=findSequence(pat)
  if(seq&&seq.length===4){chosen=seq;break}
  if(seq&&(!chosen||seq.length>chosen.length))chosen=seq
 }

 // Fallback: handle mixed markers like "A) ... B. ... C) ... D." carefully
 if(!chosen||chosen.length<2){
  const mixed={re:/(?:^|\s)(?:\(([A-D])\)|([A-D])[.):])\s*/g,ci:false,strictDot:true}
  const cands=[]
  let m
  while((m=mixed.re.exec(text))!==null){
   const letter=(m[1]||m[2]).toUpperCase()
   const startIdx=m.index+(m[0].startsWith(' ')?1:0)
   const endIdx=m.index+m[0].length
   const isDot=m[0].trim().endsWith('.')
   if(isDot){
    const before=text.slice(0,startIdx).trim()
    const after=text.slice(endIdx)
    if(ABBR_BEFORE.test(before)||/(?:^|\s)[A-Z]\.$/.test(before)||/^[A-Z]\.(?:\s|$)/.test(after))continue
   }
   cands.push({letter,startIdx,endIdx})
  }
  const target=['A','B','C','D']
  const seq=[]
  for(const c of cands){
   if(c.letter===target[seq.length])seq.push(c)
  }
  if(!chosen||seq.length>chosen.length)chosen=seq
 }

 if(!chosen||!chosen.length)return {t:text,o:['','','','']}
 const qText=cleanSpaces(text.slice(0,chosen[0].startIdx))
 const opts=['','','','']
 chosen.forEach((mark,idx)=>{
  const nextStart=idx+1<chosen.length?chosen[idx+1].startIdx:text.length
  const letterIdx=mark.letter.charCodeAt(0)-65
  opts[letterIdx]=cleanSpaces(text.slice(mark.endIdx,nextStart))
 })
 return {t:qText,o:opts}
}

async function scan(canvas,onProgress,label){
 if(!worker){
  onProgress?.(null,'Loading OCR engine (first time only)…')
  await loadScript('/sarkari-assets/ocr.js')
  const w=await asset('/sarkari-assets/worker.min.js')
  worker=Tesseract.createWorker(['eng','hin'],1,{workerPath:w,workerBlobURL:false,corePath:w,langPath:'/sarkari-assets/',cacheMethod:'none',gzip:true})
 }
 onProgress?.(null,label||'Running in-browser OCR…')
 let {data}=await (await worker).recognize(canvas)
 if(data.confidence<55)throw Error('We could not read this scan clearly. Please try a sharper copy.')
 return data.text
}

export async function read(f,onProgress){
 let lines=[]
 if(/pdf$/i.test(f.name)){
  onProgress?.(10,'Loading PDF reader…')
  const pdf=await ensurePdf()
  onProgress?.(20,'Opening PDF on your device…')
  const doc=await pdf.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise
  const pageData=[]
  for(let j=1;j<=doc.numPages;j++){
   const pct=20+Math.round((j/doc.numPages)*65)
   onProgress?.(pct,`Reading page ${j} of ${doc.numPages}…`)
   let p=await doc.getPage(j),v=p.getViewport({scale:1}),items=(await p.getTextContent()).items
   if(items.map(i=>i.str).join('').trim().length>15){
    pageData.push({rows:itemsToRows(items),width:v.width,height:v.height})
   }else{
    let c=document.createElement('canvas'),viewport=p.getViewport({scale:2000/v.width})
    c.width=viewport.width;c.height=viewport.height
    await p.render({canvasContext:c.getContext('2d'),viewport}).promise
    const text=await scan(c,onProgress,`Scanning page ${j} of ${doc.numPages} (OCR)…`)
    lines.push(...text.split('\n'))
   }
  }
  await doc.destroy()
  if(pageData.length){
   onProgress?.(88,'Cleaning headers, footers, and columns…')
   const decor=findRepeatingDecor(pageData.map(pd=>pd.rows))
   for(const pd of pageData){
    lines.push(...pageRowsToLines(pd.rows,pd.width,pd.height,decor))
   }
  }
 }else if(/docx$/i.test(f.name)){
  onProgress?.(25,'Loading DOCX reader…')
  await loadScript('/sarkari-assets/doc.js')
  onProgress?.(60,'Extracting questions from document…')
  lines=(await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value.split('\n')
 }else{
  onProgress?.(20,'Preparing image for OCR…')
  let im=await createImageBitmap(f),c=document.createElement('canvas')
  c.width=2000;c.height=2000*im.height/im.width
  let ctx=c.getContext('2d');ctx.filter='grayscale(1) contrast(125%)';ctx.drawImage(im,0,0,c.width,c.height)
  lines=(await scan(c,onProgress,'Reading image with in-browser OCR…')).split('\n')
 }
 onProgress?.(95,'Matching questions, options, and answer key…')
 return parse(lines)
}

// Also clean repeating lines for plain-text/DOCX inputs
function stripSimpleRepeats(lines){
 const trimmed=lines.map(l=>cleanSpaces(l)).filter(Boolean)
 const counts=new Map()
 for(const l of trimmed){
  if(pageNumRe.test(l))continue
  const k=normForRepeat(l)
  if(k.length>=8)counts.set(k,(counts.get(k)||0)+1)
 }
 return trimmed.filter(l=>{
  if(pageNumRe.test(l))return false
  // Only drop lines repeated 3+ times (likely running headers/footers)
  if((counts.get(normForRepeat(l))||0)>=3&&!qStartRe.test(l)&&!/\([A-D]\)|[A-D]\)/.test(l))return false
  return true
 })
}

export function parse(inputLines){
 const lines=stripSimpleRepeats(inputLines)
 const qs=[],answers={},keyLines=[]
 let q=null,inKey=false

 // Pre-detect trailing answer-key block even if heading was missing/weird
 const trailingKeyStart=(()=>{
  let hit=-1
  for(let i=lines.length-1;i>=0;i--){
   const l=lines[i]
   if(keyTitleRe.test(l)){hit=i;break}
  }
  return hit
 })()

 for(let i=0;i<lines.length;i++){
  const l=lines[i]
  if(inKey){
   keyLines.push(l)
   continue
  }
  if(i===trailingKeyStart||keyTitleRe.test(l)){
   inKey=true
   // Important: keep any answer pairs on the SAME line after the heading (e.g. "Answer Key: 1-A 2-B")
   const afterTitle=l.replace(/^.*?(?:answer\s*key|correct\s*answers?|model\s*answers?|answers?\s*sheet|answer\s*table|key\s*sheet|उत्तर\s*(?:माला|कुंजी))[:\s\-–—]*/i,'')
   if(afterTitle&&afterTitle!==l)keyLines.push(afterTitle)
   continue
  }
  // Inline answer inside question line or right below it
  const inlineAnsMatch=l.match(/^(?:ans(?:wer)?|correct\s*answer|उत्तर|sahi\s*jawab)\s*[:.\-–—]\s*\(?([A-D])\)?\s*$/i)
  if(inlineAnsMatch&&q){
   answers[q.n]=inlineAnsMatch[1].toUpperCase()
   continue
  }
  const m=l.match(qStartRe)
  if(m){
   const num=+m[1]
   // Guard: avoid treating a lone year or answer key entry like "1. A" as a question when we already have questions
   const rest=l.slice(m[0].length)
   if(qs.length>=5&&/^[(\[]?[A-D][)\]]?$/i.test(rest.trim())){
    inKey=true
    keyLines.push(l)
    continue
   }
   qs.push(q={n:num,raw:''})
   let cleaned=rest.replace(/(?:^|\s)(?:ans(?:wer)?|correct\s*answer|उत्तर|sahi\s*jawab)\s*[:.\-–—]\s*\(?([A-D])\)?(?=$|\s)/i,(_,a)=>{answers[q.n]=a.toUpperCase();return ''})
   q.raw+=cleaned
   continue
  }
  if(!q)continue
  // Strip inline answer if appended to last option line
  const cleaned=l.replace(/(?:^|\s)(?:ans(?:wer)?|correct\s*answer|उत्तर|sahi\s*jawab)\s*[:.\-–—]\s*\(?([A-D])\)?(?=$|\s)/i,(_,a)=>{answers[q.n]=a.toUpperCase();return ''})
  q.raw+=' '+cleaned
 }

 if(keyLines.length){
  parseBlockKey(keyLines,answers)
 }

 return qs.map(({n,raw})=>{
  const {t,o}=splitOptions(raw)
  return {n,t,o,a:answers[n]?'ABCD'.indexOf(answers[n]):-1}
 })
}
