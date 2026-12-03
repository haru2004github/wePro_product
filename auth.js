const pricingAuth={
 gate(target){
  target.innerHTML='<div class="state"><div class="state-icon">🔒</div><h3>Passcode ဖြင့် ဝင်ရောက်ပါ</h3><p>Product ဈေးနှုန်းများကို ကြည့်ရှုရန် passcode ထည့်ပါ။</p><form class="auth-form"><label for="site-passcode">Passcode</label><input id="site-passcode" type="password" autocomplete="current-password" required maxlength="256"><button type="submit">Unlock price list</button><p class="auth-error" role="alert"></p></form></div>';
  const form=target.querySelector('form');
  form.addEventListener('submit',async e=>{
   e.preventDefault();const button=form.querySelector('button'), error=form.querySelector('.auth-error');button.disabled=true;error.textContent='';
   try{const response=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({passcode:form.querySelector('input').value}),cache:'no-store'});const data=await response.json();if(!response.ok)throw Error(data.error||'ဝင်ရောက်၍မရပါ။');location.reload()}
   catch(err){error.textContent=err.message||'ချိတ်ဆက်၍ မရပါ။';button.disabled=false}
  });
 }
};
