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
const imageFor=p=>{
 const key=p.brand.toLowerCase()+'|'+p.name.toLowerCase();
 const images={'kaspersky|standard':'kaspersky-standard.png','kaspersky|plus':'kaspersky-plus.png','kaspersky|premium':'kaspersky-premium.webp','bitdefender|antivirus plus':'bitdefender-antivirus-plus.png','bitdefender|internet security':'bitdefender-internet-security.png','bitdefender|antivirus for mac':'bitdefender-mac.png','bitdefender|total security':'bitdefender-total-security.png','dr. web|security space (pc)':'drweb-security-space.png','dr. web|security space (android)':'drweb-security-space.png'};
 return '/assets/products/'+(images[key]||(p.brand.toLowerCase().includes('windows')?'windows.avif':''));
};
function render(){
 const q=search.value.trim().toLowerCase(), cat=category.value;
 const grouped=new Map();
 for(const p of products){
  if(cat&&p.brand!==cat)continue;
  const key=p.brand+'|'+p.name;
  if(!grouped.has(key))grouped.set(key,[]);
  grouped.get(key).push(p);
 }
 const groups=[...grouped.values()].filter(options=>!q||options.some(p=>[p.name,p.brand,p.devices,p.duration,...p.extra.map(d=>d.value)].join(' ').toLowerCase().includes(q)));
 const optionsCount=groups.reduce((n,g)=>n+g.length,0);
 result.textContent=groups.length+' PRODUCTS · '+optionsCount+' PLANS'; count.textContent=new Set(products.map(p=>p.brand+'|'+p.name)).size+' PRODUCTS';
 if(!groups.length){content.innerHTML='<div class="state"><div class="state-icon">⌕</div><h3>Product ရှာမတွေ့ပါ</h3><p>အခြားစာလုံးဖြင့် ရှာကြည့်ပါ သို့မဟုတ် category ကို ပြောင်းကြည့်ပါ။</p></div>';return}
 const byBrand=new Map();
 groups.forEach(group=>{const brand=group[0].brand;if(!byBrand.has(brand))byBrand.set(brand,[]);byBrand.get(brand).push(group)});
 content.innerHTML=[...byBrand.entries()].map(([brand, items])=>'<section class="brand-section '+brandClass(brand)+'"><div class="brand-heading"><div><span class="brand-kicker">PRODUCT COLLECTION</span><h3>'+esc(brand)+'</h3></div><span class="brand-count">'+items.length+' products</span></div><div class="grid">'+items.map(options=>{
  const p=options[0], feats=featureRows(p), img=imageFor(p);
  return '<article class="card '+brandClass(p.brand)+'"><div class="product-head"><div class="product-image"><img src="'+esc(img)+'" alt="'+esc(p.brand+' '+p.name)+'" loading="lazy"></div><div><span class="product-brand">'+esc(p.brand)+'</span><h4>'+esc(p.name)+'</h4><span class="plan-count">'+options.length+' '+(options.length===1?'plan':'plans')+'</span></div></div><div class="price-panel"><div class="price-heading"><span>DEVICE / DURATION</span><span>PRICE</span></div>'+options.map(o=>{
   const unit=o.currency?'$':'';
   return '<div class="plan-row"><div class="plan-meta"><strong>'+esc(o.devices)+' '+(Number(o.devices)===1?'device':'devices')+'</strong><span>'+esc(o.duration)+(o.duration_label.toLowerCase().includes('year')?' year':'')+'</span>'+o.extra.map(d=>'<span class="extra">'+esc(d.label)+': '+esc(number(d.value))+'</span>').join('')+'</div><div class="plan-price"><strong>'+unit+esc(number(o.price))+'</strong>'+(o.currency&&rate?'<span>≈ '+esc(number(o.price*rate))+' MMK</span>':(!o.currency?'<span>Sheet value</span>':''))+'</div></div>';
  }).join('')+'</div>'+(p.currency&&rate?'<p class="rate-note">1 USD = '+esc(number(rate))+' MMK · ခန့်မှန်းတန်ဖိုး</p>':'')+(feats.length?'<details class="features"><summary>Product features <span>('+feats.length+')</span></summary><ul>'+feats.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul></details>':'')+'</article>';
 }).join('')+'</div></section>').join('');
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
