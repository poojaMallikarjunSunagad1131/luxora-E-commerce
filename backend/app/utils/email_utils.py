import os
from typing import Optional
from email.message import EmailMessage
import smtplib
from dotenv import load_dotenv, find_dotenv


# Load environment
dotenv_path = find_dotenv()
if dotenv_path:
    load_dotenv(dotenv_path)


SMTP_HOST = os.getenv("SMTP_HOST")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER")
SMTP_PASS = os.getenv("SMTP_PASS")
MAIL_FROM = os.getenv("MAIL_FROM", SMTP_USER)


def send_email(
    subject: str,
    recipient: str,
    body: str,
    html: Optional[str] = None,
):
    # If SMTP is not configured, just log email to a file for development
    if not SMTP_HOST or not SMTP_USER or not SMTP_PASS:
        with open("sent_emails.log", "a", encoding="utf-8") as f:
            f.write(f"To: {recipient}\nSubject: {subject}\n{body}\n---\n")
        return True

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = MAIL_FROM
    msg["To"] = recipient
    msg.set_content(body)
    if html:
        msg.add_alternative(html, subtype="html")

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as smtp:
        smtp.starttls()
        smtp.login(SMTP_USER, SMTP_PASS)
        smtp.send_message(msg)

    return True
