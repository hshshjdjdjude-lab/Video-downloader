import http.server
import socketserver
import os
import sys

PORT = 8080

# تغییر پوشه کار به پوشه پروژه
os.chdir(os.path.dirname(os.path.abspath(__file__)))

# هندلر سفارشی برای HTML/CSS/JS
class MyHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        # تنظیم header برای UTF-8
        self.send_response(200)
        
        if self.path.endswith('.css'):
            self.send_header('Content-type', 'text/css; charset=utf-8')
        elif self.path.endswith('.js'):
            self.send_header('Content-type', 'application/javascript; charset=utf-8')
        elif self.path.endswith('.html') or self.path == '/':
            self.send_header('Content-type', 'text/html; charset=utf-8')
        else:
            self.send_header('Content-type', 'text/plain; charset=utf-8')
        
        self.end_headers()
        
        # ارسال فایل
        if self.path == '/':
            self.path = '/index.html'
        
        try:
            with open(self.path[1:], 'rb') as file:
                self.wfile.write(file.read())
        except FileNotFoundError:
            self.send_error(404, "File not found")

# اجرای سرور
try:
    print("🚀 سرور در حال راه‌اندازی...")
    print(f"🌐 باز کردن مرورگر و رفتن به آدرس: http://localhost:{PORT}")
    print("📱 برای تست روی موبایل: http://YOUR-IP:{PORT}")
    print("⏰ برای توقف سرور: Ctrl + C")
    
    with socketserver.TCPServer(("", PORT), MyHandler) as httpd:
        httpd.serve_forever()
        
except KeyboardInterrupt:
    print("\n\n❌ سرور متوقف شد")
    sys.exit(0)
except Exception as e:
    print(f"❌ خطا: {e}")
    sys.exit(1)

