from http.server import BaseHTTPRequestHandler
import json
from server import load_data

class handler(BaseHTTPRequestHandler):
 def do_GET(self):
  try:
   status, data = 200, load_data()
  except Exception as exc:
   print('Sheet error:', repr(exc), flush=True)
   status, data = 503, {'error': 'Google Sheet data is temporarily unavailable.'}
  body = json.dumps(data, ensure_ascii=False).encode('utf-8')
  self.send_response(status)
  self.send_header('Content-Type', 'application/json; charset=utf-8')
  self.send_header('Cache-Control', 'no-store')
  self.send_header('Content-Length', str(len(body)))
  self.end_headers()
  self.wfile.write(body)
