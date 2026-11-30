# wePro product pricing

Published Google Sheet မှ product ဈေးနှုန်းနှင့် features များကို ရယူပြသသော responsive web app ဖြစ်သည်။

## Localhost

Python 3 ဖြင့် project folder တွင် run လုပ်ပါ။

```sh
python3 server.py
```

[http://localhost:8000](http://localhost:8000) ကိုဖွင့်ပါ။ Internet connection လိုအပ်ပါသည်။

## Vercel

Repository ကို Vercel တွင် import လုပ်ပြီး framework preset ကို Other အဖြစ် သတ်မှတ်ပါ။ Static frontend နှင့် `api/products.py` Python Function ကို Vercel က အသုံးပြုသည်။ Environment variables မလိုပါ။ Published Sheet data ကို load နှင့် Refresh လုပ်တိုင်း ဖတ်သည်။

USD ဈေးများ၏ ခန့်မှန်း MMK တန်ဖိုးကို Sheet ထဲရှိ exchange rate ဖြင့် တွက်ထားသည်။ Windows ဈေးများတွင် Sheet က currency မဖော်ပြထားသောကြောင့် မခန့်မှန်းဘဲ မူရင်းတန်ဖိုးကိုသာ ပြထားသည်။ Sheet ၏ published canvas format သို့မဟုတ် layout ပြောင်းပါက parser ကို ပြင်ရန်လိုနိုင်သည်။
