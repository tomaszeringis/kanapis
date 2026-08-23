import azure.functions as func
import json
import re
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime, timedelta
from collections import defaultdict

app = func.FunctionApp()

RATE_LIMIT_WINDOW = timedelta(minutes=5)
RATE_LIMIT_MAX = 3
ip_submissions = defaultdict(list)

def check_rate_limit(ip: str) -> bool:
    now = datetime.utcnow()
    ip_submissions[ip] = [ts for ts in ip_submissions[ip] if now - ts < RATE_LIMIT_WINDOW]
    return len(ip_submissions[ip]) >= RATE_LIMIT_MAX

def record_submission(ip: str):
    ip_submissions[ip].append(datetime.utcnow())

def validate_recaptcha(token: str, remote_ip: str) -> bool:
    import urllib.request
    import urllib.parse
    
    secret = os.environ.get("RECAPTCHA_SECRET_KEY")
    if not secret:
        return True
    
    data = urllib.parse.urlencode({
        "secret": secret,
        "response": token,
        "remoteip": remote_ip
    }).encode()
    
    req = urllib.request.Request(
        "https://www.google.com/recaptcha/api/siteverify",
        data=data,
        method="POST"
    )
    
    try:
        with urllib.request.urlopen(req, timeout=10) as response:
            result = json.loads(response.read().decode())
            return result.get("success", False) and result.get("score", 0) >= 0.5
    except Exception:
        return False

def send_email(name: str, email: str, subject: str, message: str):
    smtp_host = os.environ.get("SMTP_HOST")
    smtp_port = int(os.environ.get("SMTP_PORT", "587"))
    smtp_user = os.environ.get("SMTP_USER")
    smtp_pass = os.environ.get("SMTP_PASSWORD")
    to_email = os.environ.get("CONTACT_EMAIL", smtp_user)
    
    if not all([smtp_host, smtp_user, smtp_pass]):
        print("Email not configured - contact form submission received but not emailed")
        return True
    
    msg = MIMEMultipart()
    msg["From"] = smtp_user
    msg["To"] = to_email
    msg["Subject"] = f"[Kanapis Contact] {subject}"
    
    body = f"""
    New contact form submission:
    
    Name: {name}
    Email: {email}
    Subject: {subject}
    
    Message:
    {message}
    
    ---
    Submitted at: {datetime.utcnow().isoformat()} UTC
    IP: {os.environ.get('REMOTE_ADDR', 'unknown')}
    """
    
    msg.attach(MIMEText(body, "plain"))
    
    try:
        with smtplib.SMTP(smtp_host, smtp_port) as server:
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.send_message(msg)
        return True
    except Exception as e:
        print(f"Failed to send email: {e}")
        return False

@app.route(route="contact", methods=["POST"], auth_level=func.AuthLevel.ANONYMOUS)
def contact(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body = req.get_json()
    except ValueError:
        return func.HttpResponse(
            json.dumps({"error": "Invalid JSON"}),
            status_code=400,
            mimetype="application/json"
        )
    
    honeypot = req_body.get("website", "")
    if honeypot:
        return func.HttpResponse(
            json.dumps({"success": True}),
            status_code=200,
            mimetype="application/json"
        )
    
    remote_ip = req.headers.get("X-Forwarded-For", req.headers.get("X-Real-IP", "unknown"))
    if check_rate_limit(remote_ip):
        return func.HttpResponse(
            json.dumps({"error": "Too many submissions. Please try again later."}),
            status_code=429,
            mimetype="application/json"
        )
    
    recaptcha_token = req_body.get("recaptchaToken", "")
    if not validate_recaptcha(recaptcha_token, remote_ip):
        return func.HttpResponse(
            json.dumps({"error": "Spam check failed. Please try again."}),
            status_code=403,
            mimetype="application/json"
        )
    
    name = (req_body.get("name") or "").strip()
    email = (req_body.get("email") or "").strip()
    subject = (req_body.get("subject") or "").strip()
    message = (req_body.get("message") or "").strip()
    
    if not all([name, email, subject, message]):
        return func.HttpResponse(
            json.dumps({"error": "All fields are required"}),
            status_code=400,
            mimetype="application/json"
        )
    
    email_regex = re.compile(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
    if not email_regex.match(email):
        return func.HttpResponse(
            json.dumps({"error": "Invalid email address"}),
            status_code=400,
            mimetype="application/json"
        )
    
    if len(message) > 5000:
        return func.HttpResponse(
            json.dumps({"error": "Message too long"}),
            status_code=400,
            mimetype="application/json"
        )
    
    record_submission(remote_ip)
    success = send_email(name, email, subject, message)
    
    if not success:
        return func.HttpResponse(
            json.dumps({"error": "Failed to send message. Please try again later."}),
            status_code=500,
            mimetype="application/json"
        )
    
    return func.HttpResponse(
        json.dumps({"success": True, "message": "Message sent successfully"}),
        status_code=200,
        mimetype="application/json"
    )

@app.route(route="health", auth_level=func.AuthLevel.ANONYMOUS)
def health(req: func.HttpRequest) -> func.HttpResponse:
    return func.HttpResponse(
        '{"status": "ok", "service": "kanapis-configurator"}',
        status_code=200,
        mimetype="application/json",
    )
