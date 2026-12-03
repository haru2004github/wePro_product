import base64, hashlib, hmac, json, os, secrets, time
from http.cookies import SimpleCookie

def configured():
 return bool(os.environ.get('SITE_PASSCODE_HASH') and os.environ.get('SESSION_SECRET'))

def verify_passcode(password):
 try:
  salt,expected=os.environ.get('SITE_PASSCODE_HASH','').split(':',1)
  actual=hashlib.pbkdf2_hmac('sha256',password.encode(),bytes.fromhex(salt),600000).hex()
  return hmac.compare_digest(actual,expected)
 except (ValueError, TypeError): return False

def make_session():
 expires=str(int(time.time())+8*60*60)
 nonce=secrets.token_urlsafe(16)
 payload=expires+'.'+nonce
 sig=hmac.new(os.environ['SESSION_SECRET'].encode(),payload.encode(),hashlib.sha256).hexdigest()
 return payload+'.'+sig

def authorized(headers):
 if not configured(): return False
 try:
  jar=SimpleCookie(); jar.load(headers.get('Cookie',''))
  expires,nonce,sig=jar['wepro_session'].value.split('.')
  payload=expires+'.'+nonce
  valid=hmac.new(os.environ['SESSION_SECRET'].encode(),payload.encode(),hashlib.sha256).hexdigest()
  return int(expires)>int(time.time()) and hmac.compare_digest(sig,valid)
 except (KeyError,ValueError,TypeError): return False

def same_origin(headers):
 origin=headers.get('Origin','')
 host=headers.get('Host','')
 return bool(origin and host and origin in ('https://'+host,'http://'+host))

def login_request(handler):
 if not same_origin(handler.headers): return 403,{'error':'Request denied.'},None
 try:
  length=int(handler.headers.get('Content-Length','0'))
  if length<1 or length>1024: raise ValueError()
  data=json.loads(handler.rfile.read(length))
  password=data.get('passcode')
  if not isinstance(password,str) or len(password)>256: raise ValueError()
 except (ValueError,TypeError,json.JSONDecodeError):
  return 400,{'error':'Invalid request.'},None
 if not configured(): return 503,{'error':'Access is not configured yet.'},None
 if not verify_passcode(password): return 401,{'error':'Passcode မမှန်ပါ။'},None
 secure='; Secure' if handler.headers.get('X-Forwarded-Proto')=='https' else ''
 cookie='wepro_session='+make_session()+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800'+secure
 return 200,{'ok':True},cookie
