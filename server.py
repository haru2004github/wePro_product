from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import Request, urlopen
from html.parser import HTMLParser
from pathlib import Path
import base64, json, os
from security import authorized, login_request
ROOT = Path(__file__).resolve().parent
URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSkNvAi8LAuIxawnKH47-cxYvu9dx7GWhx56yJJVtfaLpaBAyNoLjNr_C8pQMyk4kBzYERu0221JFoI/pubhtml?gid=1823919378&single=true'
class Payload(HTMLParser):
 def __init__(self): super().__init__(); self.value = None
 def handle_starttag(self, tag, attrs):
  d = dict(attrs)
  if d.get('id') == 'canvas-data-payload': self.value = d.get('data-backing-base64')
def load_data():
 with urlopen(Request(URL, headers={'User-Agent':'Mozilla/5.0'}), timeout=25) as r: html = r.read().decode('utf-8')
 parser=Payload(); parser.feed(html)
 if not parser.value: raise ValueError('Published sheet data was not found')
 sources=json.loads(base64.b64decode(parser.value))
 price=next(s for s in sources if any('Exchange rate:' in r.get('row',[]) for r in s['data']))
 rows=[r['row'] for r in price['data']]
 rate=next((r[4] for r in rows if len(r)>4 and 'Exchange rate:' in r),None)
 products=[]; brand=None; name=None; image=None; headers=None
 for r in rows:
  r=(r+[None]*7)[:7]
  if r[1] and all(v is None for v in r[2:]) and not r[0]:
   brand=str(r[1]); name=None; headers=None; continue
  if str(r[1] or '').lower() in ('product','prodct') and str(r[2] or '').lower()=='device':
   headers=r; name=None; continue
  if not brand or not headers or r[2] is None or r[4] is None: continue
  if r[1]: name=str(r[1]); image=r[0]
  if not name: continue
  is_usd='USD' in str(headers[4] or '')
  extra=[]
  for i in (5,6):
   if headers[i] and r[i] is not None: extra.append({'label':str(headers[i]).replace('\n',' '),'value':round(r[i],2) if isinstance(r[i],float) else r[i]})
  products.append({'brand':brand,'name':name,'image':image,'devices':r[2],'duration':r[3], 'duration_label':str(headers[3] or 'Duration').replace('\n',' '),'price':r[4],'currency':'USD' if is_usd else '', 'extra':extra})
 features={}
 for source in sources:
  name=str(source.get('name',''))
  features[name]=[r['row'] for r in source.get('data',[])]
 return {'products':products,'rate':rate,'features':features}
class Handler(BaseHTTPRequestHandler):
 def do_GET(self):
  if self.path.split('?')[0]=='/api/products':
   if not authorized(self.headers): self.json(401,{'error':'Authentication required.'}); return
   try: self.json(200,load_data())
   except Exception as e:
    print('Sheet error:',repr(e),flush=True)
    self.json(503,{'error':'Google Sheet ကို ယခုအချိန်တွင် ဖတ်လို့မရပါ။ Refresh ပြန်လုပ်ကြည့်ပါ။'})
   return
  files={'/':('index.html','text/html; charset=utf-8'),'/style.css':('style.css','text/css; charset=utf-8'),'/app.js':('app.js','text/javascript; charset=utf-8'),'/shared.js':('shared.js','text/javascript; charset=utf-8'),'/product-detail.html':('product-detail.html','text/html; charset=utf-8'),'/detail.js':('detail.js','text/javascript; charset=utf-8'),'/auth.js':('auth.js','text/javascript; charset=utf-8')}
  path=self.path.split('?')[0]
  if path.startswith('/assets/'):
   asset=(ROOT / path.lstrip('/')).resolve()
   if asset.is_file() and (ROOT / 'assets').resolve() in asset.parents:
    import mimetypes
    data=asset.read_bytes(); self.send_response(200); self.send_header('Content-Type',mimetypes.guess_type(str(asset))[0] or 'application/octet-stream'); self.send_header('Content-Length',str(len(data))); self.end_headers(); self.wfile.write(data); return
  entry=files.get(path)
  if not entry: self.send_error(404); return
  data=(ROOT/entry[0]).read_bytes(); self.send_response(200); self.send_header('Content-Type',entry[1]); self.send_header('Content-Length',str(len(data))); self.end_headers(); self.wfile.write(data)
 def do_POST(self):
  if self.path.split('?')[0]!='/api/login': self.send_error(404); return
  status,payload,cookie=login_request(self); data=json.dumps(payload,ensure_ascii=False).encode()
  self.send_response(status); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Cache-Control','no-store')
  if cookie: self.send_header('Set-Cookie',cookie)
  self.send_header('Content-Length',str(len(data))); self.end_headers(); self.wfile.write(data)
 def json(self,status,payload):
  data=json.dumps(payload,ensure_ascii=False).encode()
  self.send_response(status); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Cache-Control','no-store'); self.send_header('Content-Length',str(len(data))); self.end_headers(); self.wfile.write(data)
if __name__=='__main__':
 port=int(os.environ.get('PORT','8000')); print(f'http://localhost:{port}',flush=True); ThreadingHTTPServer(('127.0.0.1',port),Handler).serve_forever()
