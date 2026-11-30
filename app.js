const content=document.querySelector('#content'), search=document.querySelector('#search'), category=document.querySelector('#category'), result=document.querySelector('#resultLabel'), count=document.querySelector('#count'), sync=document.querySelector('#syncLabel');
let products=[],rate=null,features={};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brandClass=brand=>brand.toLowerCase().includes('kaspersky')?'kaspersky':brand.toLowerCase().includes('bitdefender')?'bitdefender':brand.toLowerCase().includes('dr.')?'drweb':'windows';
const number=n=>typeof n==='number'?new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n):n;
function featureRows(p){
 const sources=Object.entries(features); const match=sources.find(([name])=>name.toLowerCase().includes(p.brand.toLowerCase().replace('. ','.'))); if(!match)return [];
 const rows=match[1], brand=p.brand.toLowerCase();
 if(brand.includes('kaspersky')) {const col={'Standard':2,'Plus':6,'Premium':10}[p.name]; return col===undefined?[]:rows.slice(2).map(r=>r[col]).filter(Boolean).map(x=>String(x).replace(/^[-\s]+/,''));}
 if(brand.includes('bitdefender')) {const cols={'Total Security':[1,2,3,4],'Antivirus Plus':[7],'Internet Security':[10],'Antivirus for mac':[13]}[p.name]; if(!cols)return [];return rows.slice(3).flatMap(r=>cols.filter(c=>r[c]).map(c=>(cols.length>1?(rows[2][c]+': '):'')+String(r[c]).replace(/^[-\s]+/,'')));}
 if(brand.includes('dr. web')||brand.includes('dr.web')) {if(p.name.includes('Android'))return rows.slice(3).map(r=>r[5]).filter(Boolean); return rows.slice(3).filter(r=>r[0]&&(r[1]||r[2]||r[3])).map(r=>r[0]+' ('+['Windows','MacOS','Linux'].filter((_,i)=>r[i+1]).join(', ')+')');}
 return [];
}
function render(){
 let q=search.value.trim().toLowerCase(), cat=category.value;
 let filtered=products.filter(p=>(!cat||p.brand===cat)&&[p.name,p.brand,p.devices,p.duration,...p.extra.map(d=>d.value)].join(' ').toLowerCase().includes(q));
 result.textContent=filtered.length+' PRICE OPTIONS'; count.textContent=products.length+' PRICE OPTIONS';
 if(!filtered.length){content.innerHTML='<div class="state"><div class="state-icon">⌕</div><h3>Product ရှာမတွေ့ပါ</h3><p>အခြားစာလုံးဖြင့် ရှာကြည့်ပါ သို့မဟုတ် category ကို ပြောင်းကြည့်ပါ။</p></div>';return}
 content.innerHTML='<div class="grid">'+filtered.map(p=>{
  const feats=featureRows(p);
  return '<article class="card '+brandClass(p.brand)+'"><div class="card-top"><div class="icon" aria-hidden="true">'+esc(p.brand.charAt(0))+'</div><span class="tag">'+esc(p.brand)+'</span></div><h3>'+esc(p.name)+'</h3><div class="details"><div><strong>Devices:</strong> '+esc(p.devices)+'</div><div><strong>'+esc(p.duration_label)+':</strong> '+esc(p.duration)+'</div>'+p.extra.map(d=>'<div><strong>'+esc(d.label)+':</strong> '+esc(number(d.value))+'</div>').join('')+'</div><div class="price"><small>'+ (p.currency?'RETAIL PRICE · USD':'SELLING PRICE · SHEET VALUE') +'</small><strong>'+(p.currency?'$':'')+esc(number(p.price))+'</strong>'+(p.currency&&rate?'<div class="converted">≈ '+esc(number(p.price*rate))+' MMK <span>at '+esc(number(rate))+' MMK / USD</span></div>':'')+'</div>'+(feats.length?'<details class="features"><summary>Product features <span>('+feats.length+')</span></summary><ul>'+feats.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul></details>':'')+'</article>'
 }).join('')+'</div>';
}
async function load(){
 content.innerHTML='<div class="state">Product အချက်အလက်များ ရယူနေပါတယ်...</div>'; result.textContent='LOADING...';
 try{
  const response=await fetch('/api/products',{cache:'no-store'}), data=await response.json(); if(!response.ok) throw Error('access');
  products=data.products;rate=data.rate;features=data.features;
  if(!products.length)throw Error('empty');
  const old=category.value; category.innerHTML='<option value="">All categories</option>'+[...new Set(products.map(p=>p.brand).filter(Boolean))].map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join(''); category.value=old;
  sync.textContent='GOOGLE SHEETS · LIVE'; render();
 }catch(e){result.textContent='DATA UNAVAILABLE';count.textContent='PRODUCT CATALOG';sync.textContent='CONNECTION NEEDED';
 content.innerHTML='<div class="state"><div class="state-icon">!</div><h3>Product data ချိတ်ဆက်လို့မရသေးပါ</h3><p>Internet connection ကို စစ်ဆေးပြီး Refresh ပြန်လုပ်ကြည့်ပါ။</p></div>';
 }
}
search.addEventListener('input',render);category.addEventListener('change',render);document.querySelector('#refresh').addEventListener('click',load);document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search.focus()}});load();
