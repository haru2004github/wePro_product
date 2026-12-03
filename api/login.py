from http.server import BaseHTTPRequestHandler
from security import login_request
import json
class handler(BaseHTTPRequestHandler):
 def do_POST(self):
  status,data,cookie=login_request(self); body=json.dumps(data,ensure_ascii=False).encode()
  self.send_response(status); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Cache-Control','no-store')
  if cookie:self.send_header('Set-Cookie',cookie)
  self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
