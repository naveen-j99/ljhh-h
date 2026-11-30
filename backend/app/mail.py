"""Transactional email for account registration (REQ-SERVICES: SMTP).

SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASSWORD configure the real server a
deployment sends through; the platform sets all four there. Locally and in tests, where
none of them is set, sending is a no-op and the message that would have gone out is only
logged, so nothing here waits on a mailbox that does not exist.
"""

import logging
import os
import smtplib
from email.message import EmailMessage

logger = logging.getLogger(__name__)


def send_confirmation_email(to: str, token: str) -> None:
    """Send the "confirm your account" link carrying `token`. A no-op unless SMTP_HOST is set."""
    host = os.getenv("SMTP_HOST")
    body = f"Confirm your account with this token: {token}"
    if not host:
        logger.info("Confirmation email to %s not sent: SMTP_HOST is not set.", to)
        return

    message = EmailMessage()
    message["Subject"] = "Confirm your account"
    message["From"] = os.getenv("SMTP_USER") or "no-reply@example.com"
    message["To"] = to
    message.set_content(body)

    port = int(os.getenv("SMTP_PORT", "587"))
    user = os.getenv("SMTP_USER")
    passphrase = os.getenv("SMTP_PASSWORD")
    with smtplib.SMTP(host, port) as smtp:
        smtp.starttls()
        if user and passphrase:
            smtp.login(user, passphrase)
        smtp.send_message(message)
