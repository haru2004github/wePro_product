let features={};
const root=document.querySelector('#detail');
const params=new URLSearchParams(location.search);
const brand=params.get('brand'), name=params.get('product');
function featureList(items){
 return '<ul class="feature-grid">'+items.map(item=>'<li><span class="feature-check" aria-hidden="true">✓</span><span class="feature-text">'+esc(item)+'</span></li>').join('')+'</ul>';
}
function featurePanel(items){
 const first=items.slice(0,8), rest=items.slice(8);
 return '<div class="feature-panel"><div class="feature-panel-header"><span class="feature-panel-title">Included features</span><span class="feature-total">'+items.length+' features</span></div>'+featureList(first)+(rest.length?'<details class="more-features"><summary><span class="show-more">ကျန် features '+rest.length+' ခု ကြည့်ရန်</span><span class="show-less">Features အချို့သာ ပြရန်</span><span class="feature-chevron" aria-hidden="true">⌄</span></summary>'+featureList(rest)+'</details>':'')+'</div>';
}
async function loadDetail(){
 if(!brand||!name){showMessage('Product ကို ရွေးချယ်ပါ','Product စာရင်းမှ မိမိကြည့်လိုသော product ကို ရွေးချယ်ပါ။');return}
 try{
  const response=await fetch('/api/products',{cache:'no-store'});
  if(response.status===401){pricingAuth.gate(root);return}
  if(!response.ok)throw Error('network');
  const data=await response.json();features=data.features||{};
  const options=data.products.filter(p=>p.brand===brand&&p.name===name);
  if(!options.length){showMessage('Product ကို ရှာမတွေ့ပါ','Product စာရင်းကို ပြန်သွားပြီး ထပ်ရွေးချယ်ပါ။');return}
  const p=options[0], rate=data.rate, feats=featureRows(p), image=imageFor(p);
  document.title=p.brand+' '+p.name+' | wePro';
  root.innerHTML='<div class="detail-hero"><div class="detail-image">'+(image?'<img src="'+esc(image)+'" alt="'+esc(p.brand+' '+p.name)+'">':'<span>Product image unavailable</span>')+'</div><div class="detail-intro"><p class="detail-eyebrow">'+esc(p.brand)+' · PRODUCT DETAILS</p><h1>'+esc(p.name)+'</h1><p class="detail-description">Device အရေအတွက်နှင့် အသုံးပြုနိုင်သည့် သက်တမ်းအလိုက် သင့်အတွက် သင့်တော်သော plan ကို နှိုင်းယှဉ်ကြည့်ရှုပါ။</p><div class="detail-highlights"><span>'+options.length+' '+(options.length===1?'plan':'plans')+'</span><span>Available pricing</span></div><a class="plans-button" href="#plans">ဈေးနှုန်းများကြည့်ရန်</a></div></div><section class="detail-section" id="plans"><div class="detail-section-heading"><div><p class="detail-eyebrow">PRICING OPTIONS</p><h2>Available plans<span>.</span></h2><p>Device နှင့် သက်တမ်းအလိုက် ဈေးနှုန်းများ</p></div><span class="sheet-label">PRICE LIST</span></div><div class="detail-plans">'+options.map(o=>'<article class="detail-plan"><div class="detail-plan-header"><span>DEVICE PLAN</span><strong>'+esc(o.devices)+' '+(Number(o.devices)===1?'device':'devices')+'</strong></div><p class="duration">'+esc(o.duration)+(String(o.duration_label).toLowerCase().includes('year')?' year':'')+'</p><div class="detail-plan-price"><span>'+(o.currency?'RETAIL PRICE':'SELLING PRICE')+'</span><strong>'+(o.currency?'$':'')+esc(number(o.price))+'</strong>'+(o.currency&&rate?'<small>≈ '+esc(number(o.price*rate))+' MMK</small>':'')+'</div>'+(o.extra.length?'<div class="detail-extra">'+o.extra.map(d=>'<div><span>'+esc(d.label)+'</span><strong>'+esc(number(d.value))+'</strong></div>').join('')+'</div>':'')+'</article>').join('')+'</div>'+(p.currency&&rate?'<p class="detail-rate">1 USD = '+esc(number(rate))+' MMK · MMK ဈေးနှုန်းသည် သတ်မှတ် exchange rate ဖြင့် တွက်ထားသော ခန့်မှန်းတန်ဖိုးဖြစ်ပါသည်။</p>':'')+'</section>'+(feats.length?'<section class="detail-section detail-features"><div class="detail-section-heading"><div><p class="detail-eyebrow">WHAT’S INCLUDED</p><h2>Product features<span>.</span></h2><p>ဤ product တွင် ပါဝင်သည့် features များ</p></div></div>'+featurePanel(feats)+'</section>':'<section class="detail-section detail-features"><p class="detail-eyebrow">PRODUCT FEATURES</p><h2>Product information<span>.</span></h2><p class="feature-empty">ဤ product အတွက် အသေးစိတ် features များ မရှိသေးပါ။</p></section>');
 }catch(error){showMessage('Product data ကို ဖတ်လို့မရသေးပါ','Internet connection ကို စစ်ဆေးပြီး စာမျက်နှာကို ပြန်ဖွင့်ကြည့်ပါ။')}
}
function showMessage(title,message){root.innerHTML='<div class="detail-message"><h1>'+esc(title)+'</h1><p>'+esc(message)+'</p><a class="plans-button" href="/#catalog">Product အားလုံး</a></div>'}
loadDetail();
