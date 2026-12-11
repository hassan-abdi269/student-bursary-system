import re

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PHONE_RE = re.compile(r"^\+?[0-9]{7,15}$")
PASSWORD_MIN = 8

EDUCATION_LEVELS = {"High School", "College", "TVET", "University"}
APPLICATION_STATUSES = {
    "Submitted", "Under Review", "Additional Information Required",
    "Approved", "Rejected",
}


def is_valid_email(v: str) -> bool:
    return bool(v and EMAIL_RE.match(v.strip()))


def is_valid_phone(v: str) -> bool:
    return bool(v and PHONE_RE.match(v.replace(" ", "")))


def validate_password(pw: str) -> list[str]:
    errors = []
    if not pw or len(pw) < PASSWORD_MIN:
        errors.append(f"Password must be at least {PASSWORD_MIN} characters.")
    if not re.search(r"[A-Z]", pw or ""):
        errors.append("Password must contain an uppercase letter.")
    if not re.search(r"[a-z]", pw or ""):
        errors.append("Password must contain a lowercase letter.")
    if not re.search(r"[0-9]", pw or ""):
        errors.append("Password must contain a number.")
    return errors