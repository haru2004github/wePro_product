from http.server import BaseHTTPRequestHandler
import json
from server import load_data
from security import authorized

class handler(BaseHTTPRequestHandler):
 def do_GET(self):
  if not authorized(self.headers):
   body=b'{"error":"Authentication required."}'
   self.send_response(401); self.send_header('Content-Type','application/json'); self.send_header('Cache-Control','private, no-store'); self.send_header('Content-Length',str(len(body))); self.end_headers(); self.wfile.write(body); return
  try:
   status, data = 200, load_data()
  except Exception as exc:
   print('Sheet error:', repr(exc), flush=True)
   status, data = 503, {'error': 'Google Sheet data is temporarily unavailable.'}
  body = json.dumps(data, ensure_ascii=False).encode('utf-8')
  self.send_response(status)
  self.send_header('Content-Type', 'application/json; charset=utf-8')
  self.send_header('Cache-Control', 'private, no-store')
  self.send_header('Content-Length', str(len(body)))
  self.end_headers()
  self.wfile.write(body)
