const scripts={},blobs={}
export function loadScript(src){
 return scripts[src]||=new Promise((resolve,reject)=>{
  const el=document.createElement('script')
  el.src=src
  el.onload=resolve
  el.onerror=()=>{delete scripts[src];reject(Error('Could not load '+src))}
  document.head.appendChild(el)
 })
}
export async function asset(k){
 if(!blobs[k])blobs[k]=URL.createObjectURL(new Blob([await (await fetch(k)).arrayBuffer()],{type:'text/javascript'}))
 return blobs[k]
}
