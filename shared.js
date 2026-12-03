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
 const images={'kaspersky|standard':'kaspersky-standard.png','kaspersky|plus':'kaspersky-plus.png','kaspersky|premium':'kaspersky-premium-transparent.png','bitdefender|antivirus plus':'bitdefender-antivirus-plus.png','bitdefender|internet security':'bitdefender-internet-security.png','bitdefender|antivirus for mac':'bitdefender-mac.png','bitdefender|total security':'bitdefender-total-security.png','dr. web|security space (pc)':'drweb-security-space.png','dr. web|security space (android)':'drweb-security-space.png'};
 return '/assets/products/'+(images[key]||(p.brand.toLowerCase().includes('windows')?'windows-transparent.png':''));
};
