const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement,D=JSON.parse($('#data').textContent)
let current=0
function show(i){
 current=i;const l=root.lang,v=D.views[i],im=$('#photo img')
 $$('#picks button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 im.src=`images/${l}-${v.file}.webp`;im.alt=v.name[l]+' · '+v.text[l]
 $('#caption').textContent=v.text[l];$('#screen').textContent=v.name[l]
}
function speak(l){
 l=['fr','en','de'].includes(l)?l:'en';root.lang=l;$('#language').value=l
 document.title=D.title[l];$('meta[name=description]').content=D.text[l]
 for(const e of $$('[data-aria]'))e.setAttribute('aria-label',D.aria[e.dataset.aria][l])
 if(D.views)show(current)
}
let wanted=(navigator.languages?.[0]||navigator.language||'en').toLowerCase().split(/[-_]/)[0]
try{wanted=localStorage.getItem('weave.lang')||wanted}catch{}
const asked=new URLSearchParams(location.search).get('lang');speak(asked||wanted)
$('#language').onchange=e=>{speak(e.target.value);try{localStorage.setItem('weave.lang',root.lang)}catch{}}
if(D.views){
 $$('#picks button').forEach((b,i)=>b.onclick=()=>show(i))
 const box=$('dialog');$('#zoom').onclick=$('#photo').onclick=()=>{const im=$('dialog img');im.src=$('#photo img').src;im.alt=$('#photo img').alt;box.showModal()}
 $('#close').onclick=()=>box.close();box.onclick=e=>{if(e.target===box)box.close()}
}
for(const b of $$('[data-copy]'))b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);b.classList.add('done');setTimeout(()=>b.classList.remove('done'),2500)}catch{getSelection().selectAllChildren($(b.dataset.from))}}
// threads of the hero
D.threads.forEach(([colour,turned,shift],k)=>{
 let p='';for(let i=0;i<D.lines;i++)p+=`<path d="M-40 ${80+shift+i*7} C150 ${470-i*12} 245 ${80+shift+i*3} 402 ${182+shift+i*6}" stroke="${colour}" opacity=".34" fill="none"/>`
 $('#threads').insertAdjacentHTML('beforeend',`<g${turned?' transform="translate(1440 485) rotate(180)"':''}>${p}</g>`)
})
// the newest version, asked to GitHub; without an answer, the links written in the page are used
const stage=t=>t.replace(/^v/,'').replace(/-alpha\.(\d+)$/,' · Alpha $1').replace(/-beta\.(\d+)$/,root.lang==='fr'?' · Bêta $1':' · Beta $1').replace(/-rc\.(\d+)$/,' · RC $1')
for(const name of D.programs)(async()=>{
 let r;const key='weave.release.'+name
 try{r=JSON.parse(sessionStorage.getItem(key));if(!(Date.now()-r.at<6e5))r=null}catch{r=null}
 if(!r){
  const a=await fetch(`https://api.github.com/repos/Rootcaster/${name}/releases${D.stable?.includes(name)?'/latest':'?per_page=1'}`);if(!a.ok)return
  const n=[await a.json()].flat()[0];if(!n||!/^v\d+\.\d+\.\d+(\.\d+)?(-(alpha|beta|rc)\.\d+)?$/.test(n.tag_name))return
  r={tag:n.tag_name,files:n.assets.map(x=>x.name),at:Date.now()};try{sessionStorage.setItem(key,JSON.stringify(r))}catch{}
 }
 for(const e of $$(`a[data-of="${name}"]`)){const f=e.dataset.file;if(!f)e.href=`https://github.com/Rootcaster/${name}/releases/tag/${r.tag}`;else if(r.files.includes(f))e.href=`https://github.com/Rootcaster/${name}/releases/download/${r.tag}/${f}`}
 for(const e of $$(`[data-version="${name}"]`))e.textContent=stage(r.tag)
})().catch(()=>{})
