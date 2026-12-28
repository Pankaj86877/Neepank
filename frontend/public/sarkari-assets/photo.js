import {loadScript} from './lazy.js'
const specs={
 SSC:['CGL / CHSL / GD / MTS 2026',{Photo:'Take a live photo in the application form. Use a plain background and good lighting. Remove your cap, mask and glasses. Do not photograph an existing photo.',Signature:[709,236,10,20,300,'6.0 × 2.0 cm approx. Blurry or very small signatures may be rejected.']}],
 IBPS:['CRP PO/MT-XVI & CSA-XVI 2026',{Photo:[200,230,20,50,0,'Preferred 200 × 230 px (4.5 × 3.5 cm). Use a light or white background. Remove your cap and dark glasses.'],Signature:[140,60,10,20,0,'Use black ink on white paper. Avoid block capitals.'],'Left thumb':[240,240,20,50,200,'Left thumb impression.'],'Handwritten declaration':[800,400,50,100,0,'Write in English using black ink. Avoid block capitals.']}],
 UPSC:['CSE 2026 notice + portal instructions',{Photo:[500,500,20,200,0,'Use a plain white background. Your face should cover at least 75% of the photo, with both ears visible. Do not sign the photo. Also take a live photo in the form. This tool outputs 500 × 500 px.'],Signature:[450,450,20,100,0,'Each side must be 350–500 px. Sign three times, one below the other, in black ink on white paper. Upload all three signatures in one image.']}],
 'RRB NTPC':['CEN 06/2026 & 07/2026',{Photo:'Take a live photo in the form. Use a plain white background, wear dark clothes and centre your face.',Signature:[420,240,30,49,305,'Minimum 140 × 60 px, 35 × 20 mm box. Scan ≥100 DPI. Sign in black ink using cursive handwriting. Avoid block capitals. Minimum 30 KB.']}],
 'Indian Passport':['Print presets · File size is a guideline only',{'2 × 2 inch':[600,600,20,200,300,'51 × 51 mm approx. White background.'],'35 × 45 mm':[413,531,20,200,300,'White background.']}]
}
const ntaPhoto=[420,540,10,200,0,'Use a recent passport photo on white, with 80% face coverage, ears visible and no mask. Also capture a live photo in the form. Check coverage manually.']
const ntaSignature=[540,180,10,100,0,'Scan a clear handwritten signature.']
const proofId=[1200,900,10,200,0,'Only if the portal requests an identity image for your authentication method. Keep all edges and text visible.']
const nta={Photo:ntaPhoto,Signature:ntaSignature,'Identity proof':proofId}
const custom='Custom JPG'
Object.assign(specs,{
 'India Post GDS':['July 2026 · Schedule II, p. 23',{Photo:[320,400,30,100,100,'Recommended 4:5 photo, 72–150 DPI. Light or white background, 70–80% face. Avoid selfies, scanned photos, shadows and red-eye.'],Signature:[300,120,20,100,100,'Recommended 5:2 image, 72–150 DPI. Use black or blue ink on white paper. Check that your signature fills 70–80% of the image without clipping.']},'https://www.indiapost.gov.in/gdsonlineengagement/pdf/descriptive-notification.pdf#page=23'],
 'CTET':['February 2026 · CBSE bulletin',{Photo:[350,450,10,100,254,'3.5 × 4.5 cm. White background recommended here.'],Signature:[350,150,3,30,254,'3.5 × 1.5 cm. Use a clear scan.']},'https://cdnbbsr.s3waas.gov.in/s3443dec3062d0286986e21dc0631734c9/uploads/2025/11/202511271651651092.pdf'],
 'JEE Main':['2026 · NTA bulletin',{...nta},'https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2025/11/202511021649722475.pdf'],
 'NEET UG':['2026 · NTA bulletin',{...nta,Photo:[...ntaPhoto.slice(0,5),ntaPhoto[5]+' Colour or black and white.'],'Finger and thumb impressions':[1200,1500,10,200,0,'Use the official layout for both hands. Check every finger and thumb impression for clarity.']},'https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf'],
 'CUET UG':['2026 · NTA bulletin',{...nta,Signature:[540,180,10,50,0,ntaSignature[5]]},'https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf'],
 GATE:['2026 · IIT Guwahati',{Photo:[420,540,5,600,305,'White background, 3.5 × 4.5 cm. Face 60–70%. Allowed 200 × 260 to 530 × 690 px, width/height 0.66–0.89.'],Signature:[540,180,3,300,0,'Black or dark blue ink. Check 70–80% signature coverage. Allowed 250 × 80 to 580 × 180 px, width/height 2.75–3.75.']},'https://gate2026.iitg.ac.in/photograph-and-signature.html'],
 'Indian e-Visa':['Government of India · sample form',{Photo:[600,600,10,1000,0,'Square JPG, minimum 350 × 350 px, maximum 1 MB. Use a recent front-facing photo on white. Do not crop a passport scan.']},'https://www.indianvisaonline.gov.in/evisa/images/SampleForm.pdf#page=5'],
 'OCI':['OCI Services · FAQ',{Photo:[612,612,0,200,300,'Square, at least 51 × 51 mm, 200–900 px per side. Use a plain light, non-white background. Check 80% face coverage. No border.'],Signature:[600,200,0,200,0,'The FAQ specifies a maximum of 200 KB. Confirm the signature ratio with your portal.']},'https://ociservices.gov.in/onlineOCI/faq'],
 'Voter ID (Form 6)':['Election Commission · Form 6',{Photo:[350,450,10,200,254,'Print at 3.5 cm wide × 4.5 cm high. Use an unsigned, recent colour photo facing forward on white. The KB range is a suggestion for preparation only.']},'https://ceoelection.bihar.gov.in/forms_new/Form_6_E.pdf'],
 [custom]:['Your form instructions',{Photo:[350,450,0,100,0,'Use a plain light background.'],Signature:[300,120,0,50,0,'Keep the full signature visible.'],'Other image':[800,600,0,200,0,'Check clarity and all four edges manually.']}]
})
const groups={'Recruitment & teaching':['UPSC','SSC','IBPS','RRB NTPC','India Post GDS','CTET'],'Entrance exams':['JEE Main','NEET UG','CUET UG','GATE'],'Government services':['Indian Passport','Voter ID (Form 6)','Indian e-Visa','OCI'],'Other forms':[custom]}
const coverage={'JEE Main':[.8,1],'NEET UG':[.8,1],'CUET UG':[.8,1],OCI:[.8,1],GATE:[.6,.7],'India Post GDS':[.7,.8],UPSC:[.75,1]}

let modelsReady
export function models(){
 return modelsReady||=(async()=>{
  await loadScript('/sarkari-assets/face.js')
  try{await faceapi.tf.setBackend('webgl');await faceapi.tf.ready()}
  catch{await faceapi.tf.setBackend('cpu');await faceapi.tf.ready()}
  await Promise.all([faceapi.nets.ssdMobilenetv1.loadFromUri('/sarkari-assets'),faceapi.nets.faceLandmark68Net.loadFromUri('/sarkari-assets')])
 })()
}
async function detect(c){
 try{
  return await faceapi.detectAllFaces(c,new faceapi.SsdMobilenetv1Options({minConfidence:.55})).withFaceLandmarks()
 }catch(e){
  if(faceapi.tf.getBackend()!=='cpu'){
   await faceapi.tf.setBackend('cpu');await faceapi.tf.ready()
   return faceapi.detectAllFaces(c,new faceapi.SsdMobilenetv1Options({minConfidence:.55})).withFaceLandmarks()
  }
  throw e
 }
}
async function encode(c,min,max,dpi){
 const jpg=q=>new Promise(resolve=>c.toBlob(resolve,'image/jpeg',q))
 let lo=.1,hi=1,b=await jpg(hi)
 if(b.size>max*1000){
 b=await jpg(lo)
 for(let i=0;i<10;i++){let mid=(lo+hi)/2,t=await jpg(mid);if(t.size<=max*1000){lo=mid;b=t}else hi=mid}
 }
 if(!b||b.size>max*1000)throw Error('The JPG is too large. Try a clearer image with a simpler background.')
 let bytes=new Uint8Array(await b.arrayBuffer())
 if(dpi&&bytes[3]===224){bytes[13]=1;bytes[14]=bytes[16]=dpi>>8;bytes[15]=bytes[17]=dpi&255}
 let extra=min*1024-bytes.length,comment=[]
 if(extra>0){
 while(extra>0){let pad=new Uint8Array(Math.max(4,Math.min(65000,extra))).fill(32)
 pad.set([255,254,(pad.length-2)>>8,(pad.length-2)&255]);comment.push(pad);extra-=pad.length}
 }
 return new Blob([bytes.slice(0,2),...comment,bytes.slice(2)],{type:'image/jpeg'})
}
function pixels(c){
 let w=c.width,h=c.height,ctx=c.getContext('2d',{willReadFrequently:true}),data=ctx.getImageData(0,0,w,h),p=data.data
 let bo=4*((2<h?2:0)*w+(2<w?2:0)),b0=p[bo],b1=p[bo+1],b2=p[bo+2]
 const near=(x,y)=>{
  let o=4*(y*w+x)
  let d0=p[o]-b0,d1=p[o+1]-b1,d2=p[o+2]-b2
  return (d0<0?-d0:d0)<35&&(d1<0?-d1:d1)<35&&(d2<0?-d2:d2)<35
 }
 return {w,h,ctx,data,p,near}
}
function change(c,color){
 let {w,h,ctx,data,p,near}=pixels(c),n=w*h
 if(!n||!near(0,0))return
 let seen=new Uint8Array(n),stack=new Int32Array(n),sp=0
 let cr=color==='white'?255:192,cg=color==='white'?255:221,cb=color==='white'?255:249
 seen[0]=1;stack[sp++]=0
 while(sp>0){
  let k=stack[--sp],o=k*4,x=k%w,y=(k-x)/w
  p[o]=cr;p[o+1]=cg;p[o+2]=cb
  if(x>0){let nk=k-1;if(!seen[nk]&&near(x-1,y)){seen[nk]=1;stack[sp++]=nk}}
  if(x+1<w){let nk=k+1;if(!seen[nk]&&near(x+1,y)){seen[nk]=1;stack[sp++]=nk}}
  if(y>0){let nk=k-w;if(!seen[nk]&&near(x,y-1)){seen[nk]=1;stack[sp++]=nk}}
  if(y+1<h){let nk=k+w;if(!seen[nk]&&near(x,y+1)){seen[nk]=1;stack[sp++]=nk}}
 }
 ctx.putImageData(data,0,0)
}
async function verify(c,exam,isPhoto,type){
 let {w,h,p,near}=pixels(c),errors=[],notes=[]
 if(isPhoto){
 const light=['IBPS','India Post GDS',custom].includes(exam)
 const [low,high]=coverage[exam]||[.45,1]
 let good=0,count=0,top=h,bottom=0,edge=false
 let yMax=h*.65,xMin=w*.05,xMax=w*.95,yTop=h*.02,yCorner=h*.20,xL=w*.15,xR=w*.85,yHair=h*.45,xHairL=w*.32,xHairR=w*.68
 for(let y=0;y<yMax;y++)for(let x=0;x<w;x++){
  let isNear=near(x,y)
  if(x<xMin||x>xMax||y<yTop||(y<yCorner&&(x<xL||x>xR))){
   count++
   if(isNear){
    let o=4*(y*w+x),r=p[o],g=p[o+1],b=p[o+2]
    let mn=r<g?(r<b?r:b):(g<b?g:b)
    let mx=r>g?(r>b?r:b):(g>b?g:b)
    if(exam==='OCI'?mn>170&&mn<230:light?mn>180:mn>228&&mx-mn<19)good++
   }
  }
  if(!isNear&&y<yHair&&x>xHairL&&x<xHairR&&y<top)top=y
  if((x===0||x===w-1)&&!isNear)edge=true
 }
 if(good/count<.97)errors.push('Use a plain '+(exam==='OCI'?'light, non-white (try Light blue)':light?'light':'white')+' background. The current background does not meet this requirement.')
 else notes.push('Background samples PASS')
 let faces=await detect(c)
 if(faces.length!==1)errors.push('We couldn’t detect a single clear face. Face the camera directly.')
 else{
 let jaw=faces[0].landmarks.getJawOutline(),chin=jaw[8]
 bottom=chin.y
 let cover=(bottom-top)/h
 if(cover>high)errors.push('Your face appears too large. Zoom out to fit the requested range.')
 if(edge||top<h*.02||top>h*.35||bottom>h*.94||jaw.some(pt=>pt.x<w*.04||pt.x>w*.96||pt.y>h*.95))errors.push('Your hair or chin may be cut off. Adjust the position or zoom to show your entire head.')
 else notes.push('Head margins PASS (estimate)')
 if(Math.abs(chin.x/w-.5)>.09)errors.push('Centre your face in the frame.')
 else notes.push('Centre PASS')
 notes.push('Hair to chin ≈ '+Math.round(cover*100)+'% height');if(!errors.some(e=>e.includes('chin may be cut'))&&cover<low)errors.push('Your face looks too small or unclear. Zoom in while keeping your hair and chin in the frame.')
 }
 }else{
 let bands=0,last=-100,ink=0
 for(let y=0;y<h;y++){
  let dark=0
  for(let x=0;x<w;x++){
   let o=4*(y*w+x),r=p[o],g=p[o+1],b=p[o+2]
   if((r>g?(r>b?r:b):(g>b?g:b))<155)dark++
  }
  if(dark>w*.01){if(y-last>h*.035)bands++;last=y;ink+=dark}
 }
 if(!['Other image','Identity proof'].includes(type)&&ink<w*h*.004)errors.push('The ink is hard to see. Try a closer scan.')
 if(exam==='UPSC'&&type==='Signature'){
 if(bands!==3)errors.push('We couldn’t detect three separate rows. Leave space between each signature.')
 else notes.push('3 ink rows detected')
 }
 }
 return {errors,notes}
}
let lastURL
let activeStream=null
export function stopCamera(){
 if(activeStream){
  try{activeStream.getTracks().forEach(t=>t.stop())}catch{}
  activeStream=null
 }
 const v=document.querySelector('#camVideo')
 if(v&&'srcObject' in v)v.srcObject=null
}
export function photo(show){
 stopCamera()
 const $=s=>document.querySelector(s)
 show(`<small>FORM TOOLS</small><h1>Photo & Signature</h1><p>Choose from 14 exams and government services, or <button id="customLink">set your own JPG size</button>.</p><div class="columns"><section class="card"><div id="selectors"><label>Exam or service<select id="exam"></select></label><label>Document<select id="kind"></select></label></div>
 <div id="manual" hidden>${['Width (px)','Height (px)','Minimum KB','Maximum KB','DPI (0 = default)'].map((t,i)=>`<label>${t}<input type="number" required min="${[32,32,0,1,0][i]}" max="${[3000,3000,2000,2500,1200][i]}"></label>`).join('')}</div><div id="rules"></div><div id="editor"><div class="row photo-source-row"><label class="btn primary">${icons.upload} Choose image<input hidden type="file" accept="image/*" id="image"></label><button type="button" id="camBtn">${icons.camera} Take photo</button></div>
 <div id="camBox" hidden><div class="cam-stage"><video id="camVideo" autoplay playsinline muted></video><svg viewBox="0 0 100 100" preserveAspectRatio="none" class="cam-guide" aria-hidden="true"><path d="M12 100 Q15 90 36 86 M64 86 Q85 90 88 100 M50 10 C18 10 24 84 50 84 S82 10 50 10Z" stroke="#7ceb8a" stroke-width="1.4" fill="none" stroke-dasharray="3 2"/></svg></div><p id="camErr" class="warn" hidden></p><div class="cam-actions"><button type="button" class="primary" id="snapBtn">${icons.camera} Capture photo</button><button type="button" id="flipCam">Switch camera</button><button type="button" id="stopCam">${icons.x} Close</button></div></div>
 <div id="adjust" hidden><label>Zoom<input id="zoom" type="range" min="60" max="240"></label><label>Left / Right<input id="x" type="range" min="-80" max="80"></label><label>Up / Down<input id="y" type="range" min="-80" max="80"></label><label id="colors">Background<select id="bg"><option value="">Original</option><option value="white">White</option><option value="blue">Light blue</option></select></label><div class="row"><button id="reset">Reset</button><button class="primary" id="make"></button></div></div></div></section>
 <section class="card center" id="panel"><small>JPG PREVIEW</small><div id="frame"><canvas></canvas><svg viewBox="0 0 100 100" preserveAspectRatio="none" id="guide"><path d="M8 100 Q10 91 34 88 M66 88 Q90 91 92 100 M50 6 C8 6 15 86 50 86 S92 6 50 6Z" stroke="#15ac98" fill="none" stroke-dasharray="3 2"/></svg></div><div id="output" aria-live="polite"></div></section></div><p>Your file stays on your device. Face checks are estimates. Check ear visibility, clothing, ink, sharpness, handwriting and the final crop yourself. To meet the minimum file size, the tool may add a JPEG comment. This does not improve image detail.</p>`)
 let exam=$('#exam'),kind=$('#kind'),c=$('canvas'),out=$('#output'),image=$('#image'),camBtn=$('#camBtn'),camBox=$('#camBox'),camVideo=$('#camVideo'),camErr=$('#camErr'),facing='user',version=0,source=null,center=null,isPhoto,settings,timer,rafId=0,category
 const options=o=>Object.keys(o).map(k=>'<option>'+k+'</option>').join('')
 exam.innerHTML=Object.entries(groups).map(([g,list])=>`<optgroup label="${g}">${list.map(k=>'<option>'+k+'</option>').join('')}</optgroup>`).join('')
 exam.value='UPSC'
 const fields=[...document.querySelectorAll('#manual input')]
 $('#customLink').onclick=()=>{exam.value=custom;exam.onchange();exam.focus()}
 $('#manual').oninput=()=>preset(true)
 function closeCam(){
  stopCamera()
  if(camBox)camBox.hidden=true
  if(camErr){camErr.hidden=true;camErr.textContent=''}
  if(camBtn)camBtn.textContent=''
  if(camBtn)camBtn.innerHTML=`${icons.camera} Take photo`
 }
 async function startCam(mode){
  if(!navigator.mediaDevices?.getUserMedia){
   camBox.hidden=false;camErr.hidden=false
   camErr.textContent='Camera access is not available in this browser or context. Use Choose image instead.'
   return
  }
  stopCamera()
  camBox.hidden=false;camErr.hidden=true;camErr.textContent=''
  try{
   const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:mode},width:{ideal:1280},height:{ideal:960}},audio:false})
   if(!camVideo.isConnected||!isPhoto){stream.getTracks().forEach(t=>t.stop());return}
   activeStream=stream
   camVideo.srcObject=stream
   await camVideo.play().catch(()=>{})
   camBtn.innerHTML=`${icons.camera} Camera on`
  }catch(err){
   console.warn(err)
   camErr.hidden=false
   camErr.textContent='Could not open the camera (permission denied or no camera detected). You can allow access or use Choose image.'
  }
 }
 async function loadSource(bitmapOrInput){
  clear();let id=version;source=center=null;$('#adjust').hidden=true
  try{
   let im=bitmapOrInput instanceof ImageBitmap?bitmapOrInput:await createImageBitmap(bitmapOrInput)
   let tmp=document.createElement('canvas'),scale=Math.min(1,900/Math.max(im.width,im.height))
   tmp.width=im.width*scale;tmp.height=im.height*scale;tmp.getContext('2d').drawImage(im,0,0,tmp.width,tmp.height)
   let faces=isPhoto?await detect(tmp):[]
   if(id!==version)return
   source=im
   if(faces.length===1){let jaw=faces[0].landmarks.getJawOutline();center=[jaw[8].x/scale,jaw[8].y/scale]}
   reset()
  }catch(e){console.error(e);if(id===version)out.textContent='Couldn’t open this image. Try a JPG or PNG.'}
 }
 function preset(edit=false){
 let [note,types,url]=specs[exam.value]
 settings=types[kind.value];let live=typeof settings==='string'
 isPhoto=kind.value==='Photo'||exam.value==='Indian Passport'
 let next=isPhoto?'Photo':kind.value
 $('#manual').hidden=exam.value!==custom
 if(exam.value===custom){
 if(edit!==true)fields.forEach((el,i)=>el.value=settings[i])
 settings=[...fields.map(el=>+el.value),settings[5]]
 if(fields.some(el=>!el.checkValidity())||settings[2]*1024>settings[3]*1000){
 clear();settings=null;$('#rules').innerHTML='<p class="warn">Enter whole pixels (32–3000) and a valid KB range. The maximum must allow room for the minimum.</p>';out.textContent='Update the settings to preview.';return
 }
 }
 if(next!==category){source=center=null;image.value='';category=next}
 $('#rules').innerHTML=`<p>${live?settings:'<b>Output · JPG · '+settings[0]+' × '+settings[1]+' px · '+(settings[2]?settings[2]+'–':'up to ')+settings[3]+' KB'+(settings[4]?' · '+settings[4]+' DPI':'')+'</b><br>'+settings[5]}</p><p>${url?`<a href="${url}" target="_blank" rel="noopener noreferrer">Official instructions ↗</a> · `:''}${note}<br><strong>Confirm the requirements in your official notice.</strong></p>`
 if(url&&!live)$('#rules').insertAdjacentHTML('beforeend','<p class="fine">The output dimensions are our conversion settings unless specified by the form. Official links require internet.</p>')
 $('#editor').hidden=$('#panel').hidden=live
 camBtn.hidden=!isPhoto
 if(live||!isPhoto)closeCam()
 $('#guide').style.display=isPhoto?'':'none';$('#colors').hidden=!isPhoto
 $('#make').textContent=isPhoto?'Prepare photo':'Create JPG'
 if(edit===true)generate();else reset()
 }
 exam.onchange=()=>{kind.innerHTML=options(specs[exam.value][1]);kind.value=Object.hasOwn(specs[exam.value][1],category)?category:kind.options[0].value;preset()}
 kind.onchange=()=>preset()
 function reset(){
 const target=coverage[exam.value]
 $('#zoom').value=(isPhoto&&exam.value==='UPSC'&&center&&center[1]/source.height<.83)?106:100;$('#x').value=$('#y').value=0;$('#bg').value=''
 if(settings&&isPhoto&&center&&target&&exam.value!=='UPSC'){
 const [w,h]=settings
 const estimate=center[1]*.91*Math.max(w/source.width,h/source.height)/h
 const aim=target[1]===1 ? .805 : (target[0]+target[1])/2
 $('#zoom').value=Math.round(100*aim/estimate)
 }
 generate()
 }
 function clear(resetCanvas=true){
 version++;clearTimeout(timer);if(rafId){cancelAnimationFrame(rafId);rafId=0}
 if(lastURL)URL.revokeObjectURL(lastURL)
 out.textContent='Checking your image…'
 if(resetCanvas){c.width=1;c.height=1}
 }
 image.onchange=async()=>{
 let f=image.files[0];if(!f)return
 closeCam()
 try{await loadSource(f)}finally{image.value=''}
 }
 camBtn.onclick=()=>{
 if(camBox.hidden)startCam(facing)
 else closeCam()
 }
 $('#stopCam').onclick=closeCam
 $('#flipCam').onclick=()=>{
 facing=facing==='user'?'environment':'user'
 startCam(facing)
 }
 $('#snapBtn').onclick=async()=>{
 if(!camVideo.videoWidth||!camVideo.videoHeight){
 camErr.hidden=false;camErr.textContent='Camera frame not ready yet. Wait a second and try again.';return
 }
 const snap=document.createElement('canvas')
 snap.width=camVideo.videoWidth;snap.height=camVideo.videoHeight
 snap.getContext('2d').drawImage(camVideo,0,0,snap.width,snap.height)
 closeCam()
 await loadSource(snap)
 }
 function drawCanvas(){
 if(!settings||typeof settings==='string'||!source)return
 let [w,h]=settings
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 let ctx=c.getContext('2d'),s=(isPhoto?Math.max:Math.min)(w/source.width,h/source.height)*$('#zoom').value/100
 let dx=(w-source.width*s)/2,dy=(h-source.height*s)/2
 if(center&&coverage[exam.value]&&exam.value!=='UPSC'){
 dx=w/2-center[0]*s
 dy=h*.90-center[1]*s
 }else if(center){
 dx=Math.min(0,Math.max(w-source.width*s,w/2-center[0]*s))
 dy=Math.min(0,Math.max(h-source.height*s,h*.855-center[1]*s))
 }
 dx+=w*$('#x').value/100;dy+=h*$('#y').value/100
 ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(source,dx,dy,source.width*s,source.height*s)
 if(isPhoto&&$('#bg').value)change(c,$('#bg').value)
 }
 async function runVerify(id){
 if(id!==version||!c.isConnected||!settings||typeof settings==='string'||!source)return
 let [w,h,min,max,dpi]=settings
 try{
 let blob=await encode(c,min,max,dpi),im=await createImageBitmap(blob)
 if(id!==version)return
 let check=document.createElement('canvas');check.width=im.width;check.height=im.height;check.getContext('2d').drawImage(im,0,0)
 let {notes,errors}=await verify(check,exam.value,isPhoto,kind.value)
 if(id!==version||!c.isConnected)return
 if(im.width!==w||im.height!==h||blob.size<min*1024||blob.size>max*1000||blob.type!=='image/jpeg')throw Error('The file size or dimensions do not match. Try another image.')
 let name=(isPhoto?'photo':kind.value.toLowerCase().replaceAll(' ','-'))+'.jpg'
 out.innerHTML=`<h3>${name} · ${w} × ${h} · ${(blob.size/1024).toFixed(1)} KB</h3><p>JPG, pixels, KB PASS ${notes.length?'· '+notes.join(' · '):''}</p>${errors.length?'<p class="warn">FAIL — '+errors.join(' ')+'</p>':'<a class="btn primary" download="'+name+'">Download JPG</a>'}`
 if(!errors.length)out.querySelector('a').href=lastURL=URL.createObjectURL(blob)
 }catch(e){console.error(e);if(id===version)out.textContent='Verification failed. '+e.message}
 }
 function generate(delay=40){
 let hasSource=Boolean(settings&&typeof settings!=='string'&&source)
 clear(!hasSource);let id=version
 $('#adjust').hidden=!source
 if(!settings){out.textContent='Update the settings to preview.';return}
 if(typeof settings==='string')return
 if(!source){out.textContent='Choose an image to preview it here.';return}
 rafId=requestAnimationFrame(()=>{
  rafId=0
  if(id!==version)return
  drawCanvas()
  timer=setTimeout(()=>runVerify(id),delay)
 })
 }
 $('#adjust').oninput=e=>{
  if(e.target&&e.target.id==='bg'){generate(40);return}
  generate(420)
 }
 $('#adjust').onchange=()=>generate(25)
 $('#reset').onclick=reset;$('#make').onclick=()=>generate(10);exam.onchange()
}
