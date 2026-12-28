import {PRESETS,NO_TYPING_EXAMS,LESSONS,KEY_ROWS,FINGER_MAP,FINGER_COLORS,pickPassage} from './typing-data.js'
import {krutiToUnicode,unicodeToKruti} from './krutidev.js'

const STORE_KEY='neepank_typing_v1'
const I=k=>icons[k]||''
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const PUNCT_RE=/^[.,;:!?'"()\[\]{}\-–—।]+|[.,;:!?'"()\[\]{}\-–—।]+$/g
const stripPunct=w=>w.replace(PUNCT_RE,'')
const todayKey=()=>{
 const d=new Date()
 return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

function loadStore(){
 try{
  const s=JSON.parse(localStorage.getItem(STORE_KEY)||'{}')
  return {
   results:Array.isArray(s.results)?s.results:[],
   streak:s.streak||{count:0,lastDate:''},
   dailyTarget:s.dailyTarget||15,
   weakKeys:s.weakKeys||{},
   weakWords:s.weakWords||{},
   bestByPreset:s.bestByPreset||{},
   lastPassageId:s.lastPassageId||{},
   studentName:s.studentName||''
  }
 }catch{
  return {results:[],streak:{count:0,lastDate:''},dailyTarget:15,weakKeys:{},weakWords:{},bestByPreset:{},lastPassageId:{},studentName:''}
 }
}
function saveStore(s){
 try{localStorage.setItem(STORE_KEY,JSON.stringify(s))}catch{}
}

// Pure SSC-style evaluation function (also reusable for automated testing)
export function evaluateTyping(refText,typedText,opts={}){
 const lang=opts.lang||'en'
 const elapsedSec=Math.max(Number(opts.elapsedSeconds)||0,0)
 const elapsedMin=Math.max(elapsedSec/60,1/60)
 const errorLimit=Number(opts.errorLimit??7)
 const targetWpm=Number(opts.targetWpm??35)
 const targetKdph=opts.targetKdph?Number(opts.targetKdph):0
 const targetKd=opts.targetKd?Number(opts.targetKd):0
 const scoring=opts.scoring||'standard'

 const cleanRef=String(refText||'').replace(/\s+/g,' ').trim()
 const rawTyped=String(typedText||'')
 // Extra consecutive spaces count as spacing half-mistakes
 const extraSpaces=(rawTyped.match(/  +/g)||[]).length
 const cleanTyped=rawTyped.replace(/\s+/g,' ').trim()

 const keyDepressions=Array.from(rawTyped).length
 const totalWords=keyDepressions/5
 const grossWpm=totalWords/elapsedMin
 const kdph=keyDepressions/(elapsedMin/60)

 const refWords=cleanRef?cleanRef.split(' '):[]
 const typedWords=cleanTyped?cleanTyped.split(' '):[]

 // Align using DP (Levenshtein with ref prefix so untyped trailing passage isn't penalized)
 let refEnd=typedWords.length
 if(typedWords.length>0&&typedWords.length<refWords.length){
  // Include small lookahead so skipped words inside typed portion are still detected
  refEnd=Math.min(refWords.length,typedWords.length+Math.max(4,Math.round(typedWords.length*0.15)))
 }else if(typedWords.length>=refWords.length){
  refEnd=refWords.length
 }
 const rSlice=refWords.slice(0,refEnd)

 const m=rSlice.length,n=typedWords.length
 // Build DP table for minimum edit distance
 const dp=Array.from({length:m+1},()=>new Int32Array(n+1))
 for(let i=0;i<=m;i++)dp[i][0]=i
 for(let j=0;j<=n;j++)dp[0][j]=j
 for(let i=1;i<=m;i++){
  for(let j=1;j<=n;j++){
   const cost=rSlice[i-1]===typedWords[j-1]?0:1
   dp[i][j]=Math.min(dp[i-1][j-1]+cost,dp[i-1][j]+1,dp[i][j-1]+1)
  }
 }
 // Trim trailing pure deletions from DP so we stop at the furthest matched/substituted word
 let ei=m
 if(n>0&&n<refWords.length){
  let best=dp[m][n],bestI=m
  for(let i=Math.max(0,n-3);i<=m;i++){
   if(dp[i][n]<=best){best=dp[i][n];bestI=i}
  }
  ei=bestI
 }

 const ops=[]
 let i=ei,j=n
 while(i>0||j>0){
  if(i>0&&j>0&&rSlice[i-1]===typedWords[j-1]){
   ops.push({type:'ok',r:rSlice[i-1],t:typedWords[j-1]});i--;j--
  }else if(i>0&&j>0&&dp[i][j]===dp[i-1][j-1]+1){
   ops.push({type:'sub',r:rSlice[i-1],t:typedWords[j-1]});i--;j--
  }else if(i>0&&dp[i][j]===dp[i-1][j]+1){
   ops.push({type:'del',r:rSlice[i-1],t:''});i--
  }else{
   ops.push({type:'ins',r:'',t:typedWords[j-1]});j--
  }
 }
 ops.reverse()

 let full=0,half=extraSpaces
 const issues=[]
 const weakKeys={},weakWords={}
 const bumpKey=ch=>{const k=lang==='en'?ch.toLowerCase():ch;if(k&&k!==' ')weakKeys[k]=(weakKeys[k]||0)+1}
 const bumpWord=w=>{const k=stripPunct(w);if(k)weakWords[k]=(weakWords[k]||0)+1}

 if(extraSpaces>0)issues.push({kind:'Half',label:'Spacing',detail:`${extraSpaces} extra double-space(s)`})

 for(let k=0;k<ops.length;k++){
  const op=ops[k]
  if(op.type==='ok')continue
  const nx=ops[k+1]
  // Transposed adjacent words (A B typed as B A) -> half mistake for pair
  if(nx&&op.type==='sub'&&nx.type==='sub'&&op.r===nx.t&&op.t===nx.r){
   half+=1
   issues.push({kind:'Half',label:'Transposed',detail:`"${op.r} ${nx.r}" → "${op.t} ${nx.t}"`})
   bumpWord(op.r);bumpWord(nx.r)
   k++;continue
  }
  // Spacing merge: 2 ref words typed as 1 combined word ("can not" -> "cannot")
  if(nx&&op.type==='sub'&&nx.type==='del'&&op.t===op.r+nx.r){
   half+=1
   issues.push({kind:'Half',label:'Spacing',detail:`"${op.r} ${nx.r}" → "${op.t}"`})
   bumpWord(op.r);k++;continue
  }
  if(nx&&op.type==='del'&&nx.type==='sub'&&nx.t===op.r+nx.r){
   half+=1
   issues.push({kind:'Half',label:'Spacing',detail:`"${op.r} ${nx.r}" → "${nx.t}"`})
   bumpWord(nx.r);k++;continue
  }
  // Spacing split: 1 ref word typed as 2 split words ("today" -> "to day")
  if(nx&&op.type==='sub'&&nx.type==='ins'&&op.t+nx.t===op.r){
   half+=1
   issues.push({kind:'Half',label:'Spacing',detail:`"${op.r}" → "${op.t} ${nx.t}"`})
   bumpWord(op.r);k++;continue
  }
  if(nx&&op.type==='ins'&&nx.type==='sub'&&op.t+nx.t===nx.r){
   half+=1
   issues.push({kind:'Half',label:'Spacing',detail:`"${nx.r}" → "${op.t} ${nx.t}"`})
   bumpWord(nx.r);k++;continue
  }

  if(op.type==='del'){
   full+=1
   issues.push({kind:'Full',label:'Omitted',detail:`Missing "${op.r}"`})
   bumpWord(op.r)
   for(const ch of Array.from(op.r).slice(0,2))bumpKey(ch)
  }else if(op.type==='ins'){
   full+=1
   const prevOk=ops[k-1]
   const repeated=prevOk&&op.t===prevOk.t
   issues.push({kind:'Full',label:repeated?'Repeated':'Added',detail:`Extra "${op.t}"`})
  }else if(op.type==='sub'){
   const rClean=stripPunct(op.r),tClean=stripPunct(op.t)
   // Capitalisation error (English only — Hindi has no case)
   if(lang==='en'&&op.r.toLowerCase()===op.t.toLowerCase()){
    half+=1
    issues.push({kind:'Half',label:'Capitalisation',detail:`"${op.r}" → "${op.t}"`})
    bumpWord(op.r)
   }else if(rClean===tClean&&op.r!==op.t){
    half+=1
    issues.push({kind:'Half',label:'Punctuation',detail:`"${op.r}" → "${op.t}"`})
    bumpWord(op.r)
   }else if(lang==='en'&&rClean.toLowerCase()===tClean.toLowerCase()&&op.r!==op.t){
    half+=1
    issues.push({kind:'Half',label:'Case / Punctuation',detail:`"${op.r}" → "${op.t}"`})
    bumpWord(op.r)
   }else{
    full+=1
    issues.push({kind:'Full',label:'Spelling / Wrong',detail:`"${op.r}" → "${op.t}"`})
    bumpWord(op.r)
    const ra=Array.from(op.r),ta=Array.from(op.t)
    for(let c=0;c<ra.length;c++)if(ra[c]!==ta[c])bumpKey(ra[c])
   }
  }
 }

 const totalMistakes=full+half*0.5
 const errorPct=totalWords>0?(totalMistakes/totalWords)*100:0
 const accuracy=Math.max(0,Math.min(100,100-errorPct))

 let netWpm=0,rrbPenaltyWords=0
 if(scoring==='rrb'){
  const free=totalWords*(errorLimit/100)
  const penalized=Math.max(0,totalMistakes-free)
  rrbPenaltyWords=penalized*10
  netWpm=Math.max(0,(totalWords-rrbPenaltyWords)/elapsedMin)
 }else{
  netWpm=Math.max(0,(totalWords-totalMistakes)/elapsedMin)
 }

 const isKdph=targetKdph>0
 const speedPass=isKdph?kdph>=targetKdph:netWpm>=targetWpm
 const errorPass=errorPct<=errorLimit
 const pass=keyDepressions>0&&speedPass&&errorPass

 const verdict=isKdph
  ?`Your KDPH is ${Math.round(kdph).toLocaleString('en-IN')}, required ${targetKdph.toLocaleString('en-IN')} (${keyDepressions.toLocaleString('en-IN')} / ${targetKd.toLocaleString('en-IN')} key depressions); error ${errorPct.toFixed(2)}%, limit ${errorLimit.toFixed(2)}%`
  :`Your speed is ${netWpm.toFixed(1)} WPM, required ${targetWpm} WPM; error ${errorPct.toFixed(2)}%, limit ${errorLimit.toFixed(2)}%`

 return {
  keyDepressions,totalWords:+totalWords.toFixed(2),
  grossWpm:+grossWpm.toFixed(2),netWpm:+netWpm.toFixed(2),
  kdph:Math.round(kdph),
  fullMistakes:full,halfMistakes:half,totalMistakes:+totalMistakes.toFixed(1),
  errorPct:+errorPct.toFixed(2),accuracy:+accuracy.toFixed(2),
  rrbPenaltyWords:+rrbPenaltyWords.toFixed(1),
  wordsTyped:typedWords.length,
  elapsedSec:Math.round(elapsedSec),
  targetWpm,targetKdph,targetKd,errorLimit,isKdph,
  speedPass,errorPass,pass,verdict,
  issues:issues.slice(0,40),totalIssues:issues.length,
  weakKeys,weakWords
 }
}

// Finger-guidance keyboard SVG
function keyboardSvg(nextChar){
 const target=(nextChar||'').toLowerCase()
 const w=560,kh=34,gap=5
 let y=8,html=''
 KEY_ROWS.forEach((row,ri)=>{
  const isSpace=ri===4
  const kw=isSpace?280:42
  const rowW=row.length*kw+(row.length-1)*gap
  let x=(w-rowW)/2
  row.forEach(k=>{
   const active=k===target
   const finger=FINGER_MAP[k]||'R Pinky'
   const color=FINGER_COLORS[finger]||'#64748b'
   const label=k===' '?'SPACE':k.toUpperCase()
   html+=`<g><rect x="${x}" y="${y}" width="${kw}" height="${kh}" rx="6" fill="${active?color:'var(--field)'}" stroke="${active?color:'var(--line)'}" stroke-width="${active?2:1}" opacity="${active?1:0.92}"/>`
   html+=`<text x="${x+kw/2}" y="${y+21}" text-anchor="middle" font-size="${isSpace?11:12}" font-weight="${active?700:600}" fill="${active?'#fff':'var(--fg)'}">${label}</text></g>`
   x+=kw+gap
  })
  y+=kh+gap
 })
 const fingerName=target?(FINGER_MAP[target]||'Type key'):'Ready'
 const color=FINGER_COLORS[fingerName]||'#64748b'
 return `<div class="kb-wrap"><div class="kb-hint"><span class="kb-dot" style="background:${color}"></span><b>Next: ${nextChar===' '?'SPACE':esc(nextChar||'—')}</b> · <span>Finger: ${fingerName}</span></div><svg class="kb-svg" viewBox="0 0 ${w} ${y+4}" aria-hidden="true">${html}</svg></div>`
}

// Last 10 results inline SVG chart
function resultsChart(results){
 const recent=results.slice(0,10).reverse()
 if(!recent.length)return '<p class="fine">No test results yet. Complete your first typing test!</p>'
 const w=560,h=180,pad=34,barW=Math.min(34,(w-pad*2)/recent.length-10)
 const maxV=Math.max(40,...recent.map(r=>r.netWpm||0))
 const bars=recent.map((r,i)=>{
  const x=pad+i*((w-pad*2)/recent.length)+6
  const bh=Math.max(6,((r.netWpm||0)/maxV)*(h-pad-24))
  const y=h-pad-bh
  const fill=r.pass?'#10b981':'#ef4444'
  return `<rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="5" fill="${fill}" opacity=".9"/>`+
   `<text x="${x+barW/2}" y="${y-5}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--fg)">${Math.round(r.netWpm)}</text>`+
   `<text x="${x+barW/2}" y="${h-16}" text-anchor="middle" font-size="9" fill="var(--muted)">#${i+1}</text>`+
   `<text x="${x+barW/2}" y="${h-4}" text-anchor="middle" font-size="8" fill="var(--muted)">${Math.round(r.accuracy)}%</text>`
 }).join('')
 return `<svg class="trend-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Last 10 typing test results chart"><line x1="${pad}" y1="${h-pad}" x2="${w-12}" y2="${h-pad}" stroke="var(--line)" stroke-width="1"/>${bars}</svg>`
}

function drawCertificate(canvas,r,studentName){
 const w=1200,h=675
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d')
 // Dark Neepank card background
 const bg=ctx.createLinearGradient(0,0,w,h)
 bg.addColorStop(0,'#07070f');bg.addColorStop(1,'#0d2621')
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
 // Decorative border
 ctx.strokeStyle=r.pass?'#7ceb8a':'#ff7983';ctx.lineWidth=6
 ctx.strokeRect(26,26,w-52,h-52)
 ctx.strokeStyle='rgba(255,255,255,.15)';ctx.lineWidth=1.5
 ctx.strokeRect(40,40,w-80,h-80)
 // Subtle glow
 const g=ctx.createRadialGradient(w-180,120,20,w-180,120,380)
 g.addColorStop(0,r.pass?'rgba(124,235,138,.18)':'rgba(255,121,131,.15)')
 g.addColorStop(1,'rgba(0,0,0,0)')
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 // Brand + header
 ctx.fillStyle='#7ceb8a';ctx.font='700 22px "Space Grotesk", Inter, sans-serif'
 ctx.fillText('NEEPANK · SARKARI EXAM PRACTICE',74,98)
 ctx.fillStyle='#ffffff';ctx.font='700 44px "Space Grotesk", Inter, sans-serif'
 ctx.fillText('Typing Test Result Card',74,160)
 // Pass/Fail badge
 const badgeText=r.pass?'QUALIFIED · PASS':'NEEDS PRACTICE'
 ctx.fillStyle=r.pass?'#10b981':'#dc2626'
 ctx.beginPath();ctx.roundRect(w-354,74,280,56,12);ctx.fill()
 ctx.fillStyle='#ffffff';ctx.font='700 22px Inter, sans-serif';ctx.textAlign='center'
 ctx.fillText(badgeText,w-214,110)
 ctx.textAlign='left'
 // Student + exam info
 ctx.fillStyle='rgba(255,255,255,.72)';ctx.font='500 20px Inter, sans-serif'
 ctx.fillText(studentName?`Student: ${studentName}`:'Self-Practice Attempt (Saved on device)',74,218)
 ctx.fillStyle='#ffffff';ctx.font='700 30px "Space Grotesk", Inter, sans-serif'
 ctx.fillText(`${r.presetName} · ${r.lang==='hi'?(r.layout==='krutidev'?'Hindi (Kruti Dev)':'Hindi (Mangal)'):'English'}`,74,264)
 // Metric tiles
 const tiles=[
  ['NET SPEED',`${r.netWpm.toFixed(1)} WPM`,r.isKdph?`Target ${r.targetKdph.toLocaleString('en-IN')} KDPH`:`Target ${r.targetWpm} WPM`],
  ['GROSS SPEED',`${r.grossWpm.toFixed(1)} WPM`,`${r.keyDepressions.toLocaleString('en-IN')} key dep.`],
  ['ACCURACY',`${r.accuracy.toFixed(2)}%`,`Error ${r.errorPct.toFixed(2)}% / ${r.errorLimit.toFixed(2)}%`],
  [r.isKdph?'KDPH':'MISTAKES',r.isKdph?r.kdph.toLocaleString('en-IN'):`${r.totalMistakes}`,r.isKdph?`Target ${r.targetKd.toLocaleString('en-IN')} KD`:`${r.fullMistakes} full · ${r.halfMistakes} half`]
 ]
 tiles.forEach(([label,val,sub],idx)=>{
  const tx=74+idx*270,ty=322
  ctx.fillStyle='rgba(255,255,255,.07)';ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=1.5
  ctx.beginPath();ctx.roundRect(tx,ty,246,162,16);ctx.fill();ctx.stroke()
  ctx.fillStyle='#94a3b8';ctx.font='700 15px Inter, sans-serif';ctx.fillText(label,tx+22,ty+38)
  ctx.fillStyle='#7ceb8a';ctx.font='700 36px "Space Grotesk", Inter, sans-serif';ctx.fillText(val,tx+22,ty+94)
  ctx.fillStyle='#cbd5e1';ctx.font='500 16px Inter, sans-serif';ctx.fillText(sub,tx+22,ty+132)
 })
 // Verdict line + footer
 ctx.fillStyle='#e2e8f0';ctx.font='500 20px Inter, sans-serif'
 ctx.fillText(r.verdict,74,548)
 ctx.fillStyle='#94a3b8';ctx.font='500 16px Inter, sans-serif'
 ctx.fillText(`Date: ${r.date}  ·  Practice certificate generated in browser (not an official govt certificate)`,74,606)
}

export function typing(show,onLeaveGuard){
 let store=loadStore()
 let tab='presets' // presets | lessons | progress
 let search=''
 let selected=null // preset object
 let config={lang:'en',layout:'mangal',mode:'practice',diff:'exam',categoryIdx:0,variantIdx:1,duration:5,customText:'',kdInputMode:'remington',showKb:false}
 let active=null // running session
 let timerId=null

 function stopTimer(){if(timerId){clearInterval(timerId);timerId=null}}
 onLeaveGuard?.(()=>active&&active.started&&!active.finished?confirm('Your typing test is still running. Leave anyway?'):(stopTimer(),true))

 function todayMinutes(){
  const tk=todayKey()
  const sec=store.results.filter(r=>r.dayKey===tk).reduce((a,r)=>a+(r.elapsedSec||0),0)
  return Math.round(sec/60)
 }

 function recordResult(r,presetMeta){
  const tk=todayKey()
  const entry={
   id:Date.now(),
   date:new Date().toLocaleString('en-IN'),
   dayKey:tk,
   presetId:presetMeta.id,
   presetName:presetMeta.name,
   lang:presetMeta.lang,
   layout:presetMeta.layout,
   mode:presetMeta.mode,
   netWpm:r.netWpm,grossWpm:r.grossWpm,accuracy:r.accuracy,errorPct:r.errorPct,
   errorLimit:r.errorLimit,targetWpm:r.targetWpm,targetKdph:r.targetKdph,targetKd:r.targetKd,
   isKdph:r.isKdph,kdph:r.kdph,keyDepressions:r.keyDepressions,
   fullMistakes:r.fullMistakes,halfMistakes:r.halfMistakes,totalMistakes:r.totalMistakes,
   elapsedSec:r.elapsedSec,pass:r.pass,verdict:r.verdict
  }
  store.results.unshift(entry)
  if(store.results.length>100)store.results.length=100
  // Streak update
  if(store.streak.lastDate!==tk){
   const y=new Date();y.setDate(y.getDate()-1)
   const yk=`${y.getFullYear()}-${String(y.getMonth()+1).padStart(2,'0')}-${String(y.getDate()).padStart(2,'0')}`
   store.streak.count=store.streak.lastDate===yk?store.streak.count+1:1
   store.streak.lastDate=tk
  }
  // Best speed per preset
  const prevBest=store.bestByPreset[presetMeta.id]||0
  if(r.netWpm>prevBest)store.bestByPreset[presetMeta.id]=r.netWpm
  // Weak keys & words
  for(const [k,v] of Object.entries(r.weakKeys))store.weakKeys[k]=(store.weakKeys[k]||0)+v
  for(const [w,v] of Object.entries(r.weakWords))store.weakWords[w]=(store.weakWords[w]||0)+v
  saveStore(store)
  return entry
 }

 function mobileNote(){
  return `<p class="mobile-kb-note">${I('info')} Real typing tests require a physical keyboard (USB/OTG/Bluetooth). You can still practice here on your phone.</p>`
 }

 function renderLobby(){
  stopTimer();active=null
  const minsToday=todayMinutes()
  const pct=Math.min(100,Math.round((minsToday/store.dailyTarget)*100))
  const bestOverall=store.results.length?Math.max(...store.results.map(r=>r.netWpm||0)):0
  const q=search.trim().toLowerCase()
  const noTypingMsg=Object.entries(NO_TYPING_EXAMS).find(([k])=>q&&q.includes(k))?.[1]
  const filtered=PRESETS.filter(p=>!q||p.name.toLowerCase().includes(q)||p.group.toLowerCase().includes(q)||p.hindiLabel.toLowerCase().includes(q)||p.badge.toLowerCase().includes(q))

  let body=''
  if(tab==='presets'){
   body=`
   <div class="typing-search">
    <label for="t-search">${I('search')} Search exam</label>
    <input id="t-search" type="search" placeholder="e.g. SSC CHSL, DEST, RRB NTPC, Court, RBI, Bank, UPSC" value="${esc(search)}">
   </div>
   ${noTypingMsg?`<p class="honest-line" role="status">${I('info')} <b>${noTypingMsg}</b></p>`:''}
   <p class="source-note">${I('info')} <b>Source note:</b> Based on 2026 exam notice patterns. Rules can change each cycle — <b>please confirm in your official notification.</b></p>
   <div class="preset-grid">
    ${filtered.map(p=>{
     const best=store.bestByPreset[p.id]
     const speedLabel=p.metric==='kdph'
      ?(p.variants?'15,000 / 8,000 KDPH':`${p.targetKdph.toLocaleString('en-IN')} KDPH`)
      :`EN ${p.targetWpm.en} WPM${p.targetWpm.hi?` · HI ${p.targetWpm.hi} WPM`:''}`
     return `<button type="button" class="preset-card ${selected?.id===p.id?'chosen':''}" data-preset="${p.id}">
      <div class="preset-top"><span class="preset-group">${p.group}</span><span class="preset-badge ${p.id==='bank-clerk'?'muted-badge':''}">${p.badge}</span></div>
      <h3>${esc(p.name)}</h3>
      <p class="preset-hi">${esc(p.hindiLabel)}</p>
      <div class="preset-meta"><span>${I('zap')} ${speedLabel}</span><span>${I('clock-3')} ${p.durations?'1–15':p.minutes} min</span></div>
      ${p.honestNotice?`<p class="preset-honest">${esc(p.honestNotice)}</p>`:''}
      ${best?`<span class="preset-best">${I('award')} Best: ${best.toFixed(1)} WPM</span>`:''}
     </button>`
    }).join('')||(!noTypingMsg?'<p class="fine">No matching preset found. Try Custom Practice.</p>':'')}
   </div>
   ${selected?renderConfig(selected):''}`
  }else if(tab==='lessons'){
   body=`
   <p class="source-note">${I('sparkles')} <b>Short 2-minute drills</b> with finger guidance diagram. Daily practice builds both speed and accuracy.</p>
   <div class="lesson-grid">
    ${LESSONS.map(l=>`<article class="card lesson-card">
     <div class="row spread"><span class="preset-group">${l.lang==='hi'?'HINDI · MANGAL':'ENGLISH'}</span><span class="fine">${l.minutes} min</span></div>
     <h3>${esc(l.title)}</h3>
     <p>${esc(l.hi)}</p>
     <button class="primary" data-lesson="${l.id}">${I('play')} Start Drill</button>
    </article>`).join('')}
   </div>`
  }else{
   const topKeys=Object.entries(store.weakKeys).sort((a,b)=>b[1]-a[1]).slice(0,8)
   const topWords=Object.entries(store.weakWords).sort((a,b)=>b[1]-a[1]).slice(0,6)
   body=`
   <div class="columns">
    <section class="card">
     <h3>${I('target')} Daily Target & Streak</h3>
     <p>Today: <b>${minsToday} / ${store.dailyTarget} min</b> · Streak: <b>${store.streak.count} ${store.streak.count===1?'day':'days'}</b></p>
     <div class="prog-bar"><span style="width:${pct}%"></span></div>
     <label class="target-edit">Daily target (minutes) <input id="t-target" type="number" min="2" max="180" value="${store.dailyTarget}"></label>
     <h3 style="margin-top:22px">${I('trending-up')} Last 10 Results (WPM & Accuracy)</h3>
     ${resultsChart(store.results)}
    </section>
    <section class="card">
     <h3>${I('zap')} Weak-Key Report</h3>
     <p class="fine">Your most frequently mistyped keys and words:</p>
     ${topKeys.length?`<div class="weak-chips">${topKeys.map(([k,v])=>`<span><b>${esc(k)}</b> ×${v}</span>`).join('')}</div><button class="primary" id="drill-weak">${I('play')} Drill these keys</button>`:'<p class="fine">No data yet. Complete at least one typing test.</p>'}
     ${topWords.length?`<h4>Weak Words</h4><div class="weak-chips">${topWords.map(([w,v])=>`<span>${esc(w)} ×${v}</span>`).join('')}</div>`:''}
    </section>
   </div>
   <section class="card">
    <div class="row spread"><h3>Best Speed per Preset</h3><button id="t-clear-hist">${I('trash-2')} Clear history</button></div>
    <div class="best-grid">${PRESETS.map(p=>`<div><span>${esc(p.name)}</span><b>${store.bestByPreset[p.id]?store.bestByPreset[p.id].toFixed(1)+' WPM':'—'}</b></div>`).join('')}</div>
   </section>
   <section class="card">
    <h3>Recent Attempts (Saved on this device only)</h3>
    ${store.results.slice(0,15).map(r=>`<div class="hist-row"><span class="pf-pill ${r.pass?'is-pass':'is-fail'}">${r.pass?'PASS':'FAIL'}</span><div><b>${esc(r.presetName)}</b><small>${esc(r.date)} · ${r.lang==='hi'?'Hindi':'English'} · ${r.mode}</small></div><strong>${r.netWpm.toFixed(1)} WPM · ${r.accuracy.toFixed(1)}%</strong></div>`).join('')||'<p class="fine">No typing tests yet.</p>'}
   </section>`
  }

  show(`
   <div class="typing-head">
    <div><small>SKILL TEST · TYPING</small><h1>Typing Test</h1></div>
    <div class="typing-kpis">
     <div><span>${I('flame')} Streak</span><b>${store.streak.count} ${store.streak.count===1?'day':'days'}</b></div>
     <div><span>${I('target')} Today</span><b>${minsToday}/${store.dailyTarget}m</b></div>
     <div><span>${I('award')} Best</span><b>${bestOverall?bestOverall.toFixed(1):'—'} WPM</b></div>
    </div>
   </div>
   ${mobileNote()}
   <div class="t-tabs" role="tablist">
    <button role="tab" aria-selected="${tab==='presets'}" data-tab="presets">${I('keyboard')} Exam Presets</button>
    <button role="tab" aria-selected="${tab==='lessons'}" data-tab="lessons">${I('book-open')} Lessons (2 min)</button>
    <button role="tab" aria-selected="${tab==='progress'}" data-tab="progress">${I('trending-up')} Progress & Weak Keys</button>
   </div>
   <div id="t-body">${body}</div>
   <p class="trust">${I('shield-check')} Typing history, streak and custom passages are saved only on this device. Nothing is uploaded.</p>
  `)

  document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;renderLobby()})
  const si=document.querySelector('#t-search')
  if(si){
   si.oninput=()=>{
    search=si.value
    const pos=si.selectionStart
    renderLobby()
    const next=document.querySelector('#t-search')
    if(next){next.focus();next.setSelectionRange(pos,pos)}
   }
  }
  document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{
   selected=PRESETS.find(p=>p.id===b.dataset.preset)
   config.lang=selected.languages.includes(config.lang)?config.lang:selected.languages[0]
   config.layout=selected.hindiLayouts?.includes(config.layout)?config.layout:(selected.hindiLayouts?.[0]||'mangal')
   config.categoryIdx=0
   config.variantIdx=selected.variants?1:0
   config.duration=selected.durations?config.duration:selected.minutes
   renderLobby()
   document.querySelector('#t-config')?.scrollIntoView({behavior:'smooth',block:'nearest'})
  })
  document.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>{
   const l=LESSONS.find(x=>x.id===b.dataset.lesson)
   startSession({
    id:'lesson-'+l.id,name:'Lesson: '+l.title,lang:l.lang,layout:'mangal',
    mode:'practice',duration:l.minutes,targetWpm:l.lang==='hi'?15:20,
    errorLimit:10,backspaceAllowed:true,scoring:'standard',
    passage:{id:l.id,title:l.title,text:l.text},isLesson:true,showKb:true
   })
  })
  const tg=document.querySelector('#t-target')
  if(tg)tg.onchange=()=>{store.dailyTarget=Math.max(2,Math.min(180,+tg.value||15));saveStore(store);renderLobby()}
  const dw=document.querySelector('#drill-weak')
  if(dw)dw.onclick=()=>{
   const keys=Object.entries(store.weakKeys).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0])
   const words=Object.entries(store.weakWords).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0])
   const lang=keys.some(k=>/[\u0900-\u097F]/.test(k))?'hi':'en'
   const drill=(words.length?words.concat(words,words):[]).concat(keys.map(k=>k+k+k+k),keys.map(k=>k+' '+k)).join(' ')
   startSession({
    id:'weak-drill',name:'Weak-Key Drill',lang,layout:'mangal',mode:'practice',
    duration:2,targetWpm:lang==='hi'?15:20,errorLimit:10,backspaceAllowed:true,
    scoring:'standard',passage:{id:'weak',title:'Your Weak Keys: '+keys.join(' '),text:drill},isLesson:true,showKb:lang==='en'
   })
  }
  const ch=document.querySelector('#t-clear-hist')
  if(ch)ch.onclick=()=>{
   if(confirm('Delete all typing history and weak-key data?')){
    store={results:[],streak:{count:0,lastDate:''},dailyTarget:store.dailyTarget,weakKeys:{},weakWords:{},bestByPreset:{},lastPassageId:{},studentName:store.studentName}
    saveStore(store);renderLobby()
   }
  }
  if(selected)bindConfig(selected)
 }

 function renderConfig(p){
  const isHi=config.lang==='hi'
  const variant=p.variants?p.variants[config.variantIdx]||p.variants[0]:null
  const cat=p.categories[config.categoryIdx]||p.categories[0]
  const targetText=p.metric==='kdph'
   ?`${(variant?.targetKdph||p.targetKdph).toLocaleString('en-IN')} KDPH (~${(variant?.targetKd||p.targetKd).toLocaleString('en-IN')} KD in ${p.minutes} min)`
   :`${p.targetWpm[config.lang]||p.targetWpm.en} WPM`
  const bsAllowed=config.mode==='practice'?true:p.backspaceInExam
  return `<section class="card" id="t-config">
   <div class="row spread">
    <div><small>SETUP · ${p.group}</small><h2>${esc(p.name)}</h2></div>
    <button type="button" id="t-cfg-close" aria-label="Close setup">${I('x')}</button>
   </div>
   ${p.honestNotice?`<p class="honest-line">${I('info')} <b>${esc(p.honestNotice)}</b></p>`:''}
   <div class="cfg-grid">
    ${p.languages.length>1?`<label>Language<select id="cfg-lang">${p.languages.map(l=>`<option value="${l}" ${config.lang===l?'selected':''}>${l==='en'?'English':'Hindi'}</option>`).join('')}</select></label>`:''}
    ${isHi&&p.hindiLayouts.length?`<label>Hindi Layout<select id="cfg-layout">${p.hindiLayouts.map(l=>`<option value="${l}" ${config.layout===l?'selected':''}>${l==='mangal'?'Mangal (Unicode)':'Kruti Dev 010 (Remington)'}</option>`).join('')}</select></label>`:''}
    ${p.variants?`<label>DEO Target<select id="cfg-var">${p.variants.map((v,i)=>`<option value="${i}" ${config.variantIdx===i?'selected':''}>${esc(v.label)}</option>`).join('')}</select></label>`:''}
    ${p.categories.length>1?`<label>Category / Error Limit<select id="cfg-cat">${p.categories.map((c,i)=>`<option value="${i}" ${config.categoryIdx===i?'selected':''}>${esc(c.label)}</option>`).join('')}</select></label>`:''}
    ${p.durations?`<label>Duration (minutes)<select id="cfg-dur">${p.durations.map(d=>`<option value="${d}" ${config.duration===d?'selected':''}>${d} min</option>`).join('')}</select></label>`:''}
    <label>Mode<select id="cfg-mode">
     <option value="practice" ${config.mode==='practice'?'selected':''}>Practice (Backspace allowed)</option>
     <option value="exam" ${config.mode==='exam'?'selected':''}>Exam Mode (${p.backspaceInExam?'Backspace allowed':'Backspace disabled'})</option>
    </select></label>
    ${p.id!=='custom'?`<label>Difficulty<select id="cfg-diff">
     <option value="beginner" ${config.diff==='beginner'?'selected':''}>Beginner (simple words)</option>
     <option value="exam" ${config.diff==='exam'?'selected':''}>Exam Level</option>
     <option value="hard" ${config.diff==='hard'?'selected':''}>Hard (numbers + punctuation)</option>
    </select></label>`:''}
   </div>
   ${isHi&&p.layoutNotes?.[config.layout]?`<p class="fine">${I('info')} ${esc(p.layoutNotes[config.layout])}</p>`:''}
   ${isHi&&config.layout==='krutidev'?`<label class="kd-mode-row">Kruti Dev input: <select id="cfg-kd-input">
    <option value="remington" ${config.kdInputMode==='remington'?'selected':''}>Built-in Remington mapper (type with English keyboard → Hindi)</option>
    <option value="direct" ${config.kdInputMode==='direct'?'selected':''}>Direct Hindi IME / keyboard (already typing Devanagari)</option>
   </select></label>`:''}
   ${p.id==='custom'?`<div class="custom-passage">
    <label for="cfg-custom">Paste your own passage or upload a .txt file (leave blank for a random passage):</label>
    <textarea id="cfg-custom" rows="4" placeholder="Paste your passage here…">${esc(config.customText)}</textarea>
    <label class="btn">${I('upload')} Upload .txt file (browser only)<input type="file" id="cfg-file" accept=".txt,text/plain" hidden></label>
   </div>`:''}
   <div class="cfg-summary">
    <span><b>Target:</b> ${targetText}</span>
    <span><b>Error limit:</b> ${cat.errorLimit}%</span>
    <span><b>Backspace:</b> ${bsAllowed?'Allowed':'Disabled (Exam rule)'}</span>
   </div>
   <p class="fine">${I('info')} ${esc(p.backspaceNote)}<br><b>Source:</b> ${esc(p.source)} — <b>Please confirm in your official notification.</b></p>
   <div class="row"><button class="primary ribbon" id="t-start">${I('play')} Start Test</button></div>
  </section>`
 }

 function bindConfig(p){
  const $=s=>document.querySelector(s)
  $('#t-cfg-close').onclick=()=>{selected=null;renderLobby()}
  if($('#cfg-lang'))$('#cfg-lang').onchange=e=>{config.lang=e.target.value;if(config.lang==='hi'&&!p.hindiLayouts.includes(config.layout))config.layout=p.hindiLayouts[0]||'mangal';renderLobby()}
  if($('#cfg-layout'))$('#cfg-layout').onchange=e=>{config.layout=e.target.value;renderLobby()}
  if($('#cfg-var'))$('#cfg-var').onchange=e=>{config.variantIdx=+e.target.value;renderLobby()}
  if($('#cfg-cat'))$('#cfg-cat').onchange=e=>{config.categoryIdx=+e.target.value;renderLobby()}
  if($('#cfg-dur'))$('#cfg-dur').onchange=e=>{config.duration=+e.target.value;renderLobby()}
  if($('#cfg-mode'))$('#cfg-mode').onchange=e=>{config.mode=e.target.value;renderLobby()}
  if($('#cfg-diff'))$('#cfg-diff').onchange=e=>{config.diff=e.target.value;renderLobby()}
  if($('#cfg-kd-input'))$('#cfg-kd-input').onchange=e=>{config.kdInputMode=e.target.value}
  if($('#cfg-custom'))$('#cfg-custom').oninput=e=>{config.customText=e.target.value}
  if($('#cfg-file'))$('#cfg-file').onchange=async e=>{
   const f=e.target.files[0];if(!f)return
   const txt=(await f.text()).replace(/\s+/g,' ').trim()
   if(txt){config.customText=txt;renderLobby()}
  }
  $('#t-start').onclick=()=>launchPreset(p)
 }

 function launchPreset(p){
  const variant=p.variants?p.variants[config.variantIdx]||p.variants[0]:null
  const cat=p.categories[config.categoryIdx]||p.categories[0]
  const lastKey=`${p.id}-${config.lang}-${config.diff}-${variant?.id||''}`
  let passage
  if(p.id==='custom'&&config.customText.trim().length>=10){
   passage={id:'custom-'+Date.now(),title:'Custom Passage',text:config.customText.replace(/\s+/g,' ').trim()}
  }else{
   passage=pickPassage(p.passagePool,config.lang,config.diff,store.lastPassageId[lastKey],variant?.id)
   store.lastPassageId[lastKey]=passage.id
   saveStore(store)
  }
  startSession({
   id:p.id,preset:p,name:p.name,
   lang:config.lang,layout:config.lang==='hi'?config.layout:'en',
   kdInputMode:config.kdInputMode,
   mode:config.mode,
   duration:p.durations?config.duration:p.minutes,
   targetWpm:variant?.targetWpm||p.targetWpm?.[config.lang]||p.targetWpm?.en||27,
   targetKdph:variant?.targetKdph||p.targetKdph||0,
   targetKd:variant?.targetKd||p.targetKd||0,
   errorLimit:cat.errorLimit,
   backspaceAllowed:config.mode==='practice'?true:p.backspaceInExam,
   scoring:p.scoring,
   passage,showKb:false
  })
 }

 function startSession(meta){
  stopTimer()
  active={
   meta,started:false,finished:false,startTime:0,elapsedSec:0,
   rawKd:'',typedText:'',kbVisible:Boolean(meta.showKb),warnMsg:''
  }
  renderTest()
 }

 function renderPassageHtml(ref,typed){
  // Word-synced character-by-character colouring so one extra/missing letter in a word
  // does NOT cascade red across the entire rest of the passage.
  const rWords=ref.split(' ')
  const tWords=typed.split(' ')
  const activeIdx=Math.min(Math.max(0,tWords.length-1),rWords.length-1)
  return rWords.map((rw,wi)=>{
   const rChars=Array.from(rw)
   const isCurrent=wi===activeIdx
   let inner=''
   if(wi<tWords.length-1){
    // Completed word
    const tChars=Array.from(tWords[wi])
    inner=rChars.map((ch,ci)=>tChars[ci]===ch?`<span class="ch-ok">${esc(ch)}</span>`:`<span class="ch-bad">${esc(ch)}</span>`).join('')
   }else if(isCurrent){
    // Word being typed right now
    const tChars=Array.from(tWords[wi]||'')
    inner=rChars.map((ch,ci)=>{
     if(ci<tChars.length)return tChars[ci]===ch?`<span class="ch-ok">${esc(ch)}</span>`:`<span class="ch-bad">${esc(ch)}</span>`
     if(ci===tChars.length)return `<span class="ch-cur">${esc(ch)}</span>`
     return esc(ch)
    }).join('')
   }else{
    inner=esc(rw)
   }
   return isCurrent?`<span class="cur-word" id="cur-word">${inner}</span>`:inner
  }).join(' ')
 }

 function currentWord(ref,typed){
  const rWords=ref.split(' ')
  const tCount=typed?typed.split(' ').length-1:0
  return rWords[Math.min(tCount,rWords.length-1)]||''
 }

 function renderTest(){
  const m=active.meta,isKd=m.lang==='hi'&&m.layout==='krutidev'
  const durSec=m.duration*60
  show(`
   <div class="t-test-bar">
    <div class="t-test-title">
     <b>${esc(m.name)}</b>
     <span>${m.lang==='hi'?(isKd?'Hindi · Kruti Dev 010':'Hindi · Mangal (Unicode)'):'English'} · ${m.mode==='exam'?'Exam Mode':'Practice'} · ${m.backspaceAllowed?'Backspace ON':'Backspace OFF'}</span>
    </div>
    <div class="t-stats">
     <div class="t-stat"><span>TIME</span><b id="t-timer">${String(m.duration).padStart(2,'0')}:00</b></div>
     <div class="t-stat"><span>WPM</span><b id="t-wpm">0</b></div>
     <div class="t-stat"><span>ACC</span><b id="t-acc">100%</b></div>
     <div class="t-stat"><span>${m.targetKdph?'KD':'WORDS'}</span><b id="t-cnt">${m.targetKdph?'0/'+m.targetKd:'0'}</b></div>
    </div>
   </div>
   ${mobileNote()}
   ${isKd?`<div class="kd-hint-bar">
    <span><b>Kruti Dev Key Hint</b> (${m.kdInputMode==='remington'?'English keys → auto Hindi':'Direct Hindi IME'}):</span>
    <code id="kd-word-hint">${esc(unicodeToKruti(currentWord(m.passage.text,'')))}</code>
    <small id="kd-word-uni">${esc(currentWord(m.passage.text,''))}</small>
   </div>`:''}
   <div class="t-passage ${m.lang==='hi'?'hi-font':''}" id="t-passage" aria-label="Typing passage">${renderPassageHtml(m.passage.text,'')}</div>
   <div id="t-warn" class="t-inline-warn" role="status" aria-live="polite" hidden></div>
   <textarea id="t-input" class="t-input ${m.lang==='hi'?'hi-font':''}" rows="4"
    placeholder="${m.lang==='hi'?(isKd&&m.kdInputMode==='remington'?'Start typing here (Remington keys → Hindi; timer starts on first keystroke)…':'Start typing here using your Hindi keyboard (timer starts on first keystroke)…'):'Start typing here… (Timer starts on your first keystroke)'}"
    autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea>
   ${isKd&&m.kdInputMode==='remington'?`<div class="kd-preview"><span>Remington keys pressed:</span> <b id="kd-raw-info"></b></div>`:''}
   <div id="t-kb-slot">${active.kbVisible?keyboardSvg(Array.from(m.passage.text)[0]):''}</div>
   <div class="t-controls">
    <button class="primary ribbon" id="t-finish">${I('circle-check')} Submit &amp; View Result</button>
    <button id="t-restart">${I('rotate-ccw')} Restart</button>
    ${m.preset&&m.preset.id!=='custom'?`<button id="t-new">${I('shuffle')} New Passage</button>`:''}
    ${m.lang==='en'?`<button id="t-toggle-kb">${I('keyboard')} Finger Guide</button>`:''}
    <button id="t-back">${I('arrow-left')} Presets</button>
   </div>
   <p class="fine" style="margin-top:10px">${I('shield-check')} Copy-paste is blocked. ${m.backspaceAllowed?'Backspace is allowed.':'Exam rule: Backspace is disabled.'} Passage: <b>${esc(m.passage.title)}</b></p>
  `)

  const input=document.querySelector('#t-input')
  const passageEl=document.querySelector('#t-passage')
  const warnEl=document.querySelector('#t-warn')
  let warnTimeout

  function flashWarn(msg){
   warnEl.textContent=msg;warnEl.hidden=false
   clearTimeout(warnTimeout)
   warnTimeout=setTimeout(()=>{if(warnEl.isConnected)warnEl.hidden=true},2800)
  }

  function updateLive(){
   const typed=active.typedText
   passageEl.innerHTML=renderPassageHtml(m.passage.text,typed)
   // Auto-scroll active word into view
   const cur=passageEl.querySelector('#cur-word')
   if(cur){
    const pr=passageEl.getBoundingClientRect(),cr=cur.getBoundingClientRect()
    if(cr.bottom>pr.bottom-14)passageEl.scrollTop+=cr.bottom-pr.bottom+24
    else if(cr.top<pr.top+8)passageEl.scrollTop-=pr.top-cr.top+12
   }
   if(isKd){
    const w=currentWord(m.passage.text,typed)
    document.querySelector('#kd-word-hint').textContent=unicodeToKruti(w)
    document.querySelector('#kd-word-uni').textContent=w
    const ri=document.querySelector('#kd-raw-info')
    if(ri)ri.textContent=active.rawKd.slice(-28)
   }
   if(active.kbVisible){
    const next=Array.from(m.passage.text)[Array.from(typed).length]||''
    document.querySelector('#t-kb-slot').innerHTML=keyboardSvg(next)
   }
   // Live stats
   const elapsed=active.started?(Date.now()-active.startTime)/1000:0
   const rem=Math.max(0,durSec-elapsed)
   document.querySelector('#t-timer').textContent=`${String(Math.floor(rem/60)).padStart(2,'0')}:${String(Math.floor(rem%60)).padStart(2,'0')}`
   const r=evaluateTyping(m.passage.text,typed,{lang:m.lang,elapsedSeconds:Math.max(elapsed,1),targetWpm:m.targetWpm,targetKdph:m.targetKdph,targetKd:m.targetKd,errorLimit:m.errorLimit,scoring:m.scoring})
   document.querySelector('#t-wpm').textContent=active.started?r.grossWpm.toFixed(0):'0'
   document.querySelector('#t-acc').textContent=(active.started?r.accuracy.toFixed(0):'100')+'%'
   document.querySelector('#t-cnt').textContent=m.targetKdph?`${r.keyDepressions}/${m.targetKd}`:String(r.wordsTyped)
  }

  function ensureStarted(){
   if(!active.started){
    active.started=true
    active.startTime=Date.now()
    timerId=setInterval(()=>{
     if(!active||active.finished)return stopTimer()
     const elapsed=(Date.now()-active.startTime)/1000
     if(elapsed>=durSec){finishSession();return}
     const rem=Math.max(0,durSec-elapsed)
     const el=document.querySelector('#t-timer')
     if(el)el.textContent=`${String(Math.floor(rem/60)).padStart(2,'0')}:${String(Math.floor(rem%60)).padStart(2,'0')}`
    },250)
   }
  }

  // Block paste, drop, and copy/cut inside typing box
  input.addEventListener('paste',e=>{e.preventDefault();flashWarn('Paste is blocked in the typing box.')})
  input.addEventListener('drop',e=>{e.preventDefault();flashWarn('Drag & drop paste is blocked.')})
  passageEl.addEventListener('copy',e=>{e.preventDefault();flashWarn('Copying the passage is disabled.')})

  input.addEventListener('keydown',e=>{
   if(!m.backspaceAllowed&&(e.key==='Backspace'||e.key==='Delete')){
    e.preventDefault()
    flashWarn('Backspace is disabled in Exam mode (preset rule).')
    return
   }
   if((e.ctrlKey||e.metaKey)&&['v','V'].includes(e.key)){
    e.preventDefault()
    flashWarn('Paste is blocked in the typing box.')
    return
   }
   // Built-in Kruti Dev Remington mapper: converts English keys into Devanagari Unicode live
   if(isKd&&m.kdInputMode==='remington'){
    if(e.key==='Backspace'){
     e.preventDefault()
     active.rawKd=active.rawKd.slice(0,-1)
     active.typedText=krutiToUnicode(active.rawKd)
     input.value=active.typedText
     updateLive()
     return
    }
    if(e.key==='Enter'){
     e.preventDefault()
     ensureStarted()
     active.rawKd+=' '
     active.typedText=krutiToUnicode(active.rawKd)
     input.value=active.typedText
     updateLive()
     return
    }
    if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
     e.preventDefault()
     ensureStarted()
     active.rawKd+=e.key
     active.typedText=krutiToUnicode(active.rawKd)
     input.value=active.typedText
     updateLive()
    }
   }
  })

  input.addEventListener('input',()=>{
   if(isKd&&m.kdInputMode==='remington'){
    input.value=active.typedText
    return
   }
   ensureStarted()
   active.typedText=input.value
   updateLive()
  })

  document.querySelector('#t-finish').onclick=()=>finishSession()
  document.querySelector('#t-restart').onclick=()=>startSession(m)
  if(document.querySelector('#t-new'))document.querySelector('#t-new').onclick=()=>launchPreset(m.preset)
  if(document.querySelector('#t-toggle-kb'))document.querySelector('#t-toggle-kb').onclick=()=>{active.kbVisible=!active.kbVisible;updateLive()}
  document.querySelector('#t-back').onclick=()=>{
   if(active.started&&!confirm('Leave the active test and return to presets?'))return
   renderLobby()
  }
  input.focus()
 }

 function finishSession(){
  if(!active||active.finished)return
  stopTimer()
  active.finished=true
  const m=active.meta
  const elapsedSec=active.started?Math.min(m.duration*60,(Date.now()-active.startTime)/1000):0
  const r=evaluateTyping(m.passage.text,active.typedText,{
   lang:m.lang,elapsedSeconds:Math.max(elapsedSec,1),
   targetWpm:m.targetWpm,targetKdph:m.targetKdph,targetKd:m.targetKd,
   errorLimit:m.errorLimit,scoring:m.scoring
  })
  const saved=recordResult(r,m)
  active=null
  renderResult(r,saved,m)
 }

 function renderResult(r,saved,m){
  const isPartial=r.elapsedSec<m.duration*60-5
  show(`
   <div class="result-banner ${r.pass?'is-pass':'is-fail'}">
    <span class="pf-big">${r.pass?'PASS · QUALIFIED':'FAIL · PRACTICE MORE'}</span>
    <h1>${r.isKdph?`${r.kdph.toLocaleString('en-IN')} KDPH`:`${r.netWpm.toFixed(1)} WPM`}</h1>
    <p class="verdict-line">${esc(r.verdict)}</p>
    ${isPartial?`<small>Note: Test submitted at ${Math.floor(r.elapsedSec/60)}m ${r.elapsedSec%60}s (full duration is ${m.duration} min). Complete the full duration for an exact exam benchmark.</small>`:''}
   </div>
   <div class="stat-grid">
    <div class="card stat-card"><small>NET WPM</small><b>${r.netWpm.toFixed(2)}</b><span>${m.scoring==='rrb'?`RRB penalty: −${r.rrbPenaltyWords} words`:'After mistake deduction'}</span></div>
    <div class="card stat-card"><small>GROSS WPM</small><b>${r.grossWpm.toFixed(2)}</b><span>5 key dep. = 1 word</span></div>
    <div class="card stat-card"><small>ACCURACY</small><b>${r.accuracy.toFixed(2)}%</b><span>Error ${r.errorPct.toFixed(2)}% (limit ${r.errorLimit.toFixed(2)}%)</span></div>
    <div class="card stat-card"><small>${r.isKdph?'KEY DEPRESSIONS / KDPH':'KEY DEPRESSIONS'}</small><b>${r.keyDepressions.toLocaleString('en-IN')}</b><span>${r.isKdph?`${r.kdph.toLocaleString('en-IN')} KDPH (target ${r.targetKdph.toLocaleString('en-IN')})`:`${r.wordsTyped} words typed`}</span></div>
    <div class="card stat-card"><small>FULL MISTAKES</small><b>${r.fullMistakes}</b><span>Omit / add / wrong / repeat</span></div>
    <div class="card stat-card"><small>HALF MISTAKES</small><b>${r.halfMistakes}</b><span>Spacing / case / punct / swap</span></div>
   </div>
   <div class="row" style="margin:18px 0">
    <button class="primary ribbon" id="r-again">${I('rotate-ccw')} Try Again</button>
    ${m.preset&&m.preset.id!=='custom'?`<button id="r-new">${I('shuffle')} New Passage</button>`:''}
    <button id="r-presets">${I('keyboard')} All Presets</button>
    <button id="r-progress">${I('trending-up')} Progress & Weak Keys</button>
   </div>
   <section class="card">
    <h3>${I('award')} Shareable Result Card</h3>
    <div class="cert-controls">
     <input id="cert-name" placeholder="Your name (optional)" value="${esc(store.studentName)}">
     <button class="primary" id="cert-dl">${I('download')} Download PNG</button>
     <button id="cert-share">${I('share-2')} Share</button>
    </div>
    <canvas id="cert-canvas" class="cert-canvas"></canvas>
   </section>
   ${r.issues.length?`<section class="card"><h3>Mistake Breakdown (${r.totalIssues} found)</h3><div class="issue-list">${r.issues.map(it=>`<div class="issue-row"><span class="issue-tag ${it.kind==='Full'?'full-tag':'half-tag'}">${it.kind}</span><b>${esc(it.label)}</b><span>${esc(it.detail)}</span></div>`).join('')}</div></section>`:'<section class="card"><p class="good" style="padding:12px;border-radius:10px;margin:0">Great job! Zero mistakes detected.</p></section>'}
  `)

  const canvas=document.querySelector('#cert-canvas')
  const nameInput=document.querySelector('#cert-name')
  const paint=()=>drawCertificate(canvas,saved,nameInput.value.trim())
  paint()
  nameInput.oninput=()=>{store.studentName=nameInput.value;saveStore(store);paint()}
  document.querySelector('#cert-dl').onclick=()=>{
   const a=document.createElement('a')
   a.download=`typing-result-${m.id}.png`
   a.href=canvas.toDataURL('image/png')
   a.click()
  }
  document.querySelector('#cert-share').onclick=()=>{
   canvas.toBlob(async blob=>{
    if(!blob)return
    const file=new File([blob],`typing-result-${m.id}.png`,{type:'image/png'})
    if(navigator.canShare?.({files:[file]})){
     try{await navigator.share({title:'Typing Test Result',text:r.verdict,files:[file]})}catch{}
    }else{
     document.querySelector('#cert-dl').click()
    }
   },'image/png')
  }
  document.querySelector('#r-again').onclick=()=>startSession(m)
  if(document.querySelector('#r-new'))document.querySelector('#r-new').onclick=()=>launchPreset(m.preset)
  document.querySelector('#r-presets').onclick=()=>{tab='presets';renderLobby()}
  document.querySelector('#r-progress').onclick=()=>{tab='progress';renderLobby()}
 }

 renderLobby()
}
