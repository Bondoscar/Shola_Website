from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import uuid
import base64
import logging
from datetime import datetime, timezone, timedelta
from typing import List, Optional

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, UploadFile, File, Form, BackgroundTasks
from fastapi.responses import StreamingResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr
import io
import re

# ---------------------- Setup ----------------------
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_ALGORITHM = "HS256"
MAX_FAILED = 5
LOCK_MINUTES = 15

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("atlantech")

app = FastAPI(title="Atlantech Inc. API")
api_router = APIRouter(prefix="/api")


# ---------------------- Helpers ----------------------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def get_jwt_secret() -> str:
    return os.environ["JWT_SECRET"]


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=8),
        "type": "access",
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


def slugify(text: str) -> str:
    s = text.lower().strip()
    s = re.sub(r"[^a-z0-9\s-]", "", s)
    s = re.sub(r"[\s-]+", "-", s)
    return s.strip("-")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


# ---------------------- Models ----------------------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class JobBase(BaseModel):
    title: str
    department: str
    location: str
    employment_type: str  # Full-time, Part-time, Contract, Internship
    experience_level: str  # Entry, Mid, Senior, Lead
    description: str
    responsibilities: List[str] = []
    requirements: List[str] = []
    benefits: List[str] = []
    salary_range: Optional[str] = None
    is_active: bool = True


class JobCreate(JobBase):
    pass


class JobUpdate(BaseModel):
    title: Optional[str] = None
    department: Optional[str] = None
    location: Optional[str] = None
    employment_type: Optional[str] = None
    experience_level: Optional[str] = None
    description: Optional[str] = None
    responsibilities: Optional[List[str]] = None
    requirements: Optional[List[str]] = None
    benefits: Optional[List[str]] = None
    salary_range: Optional[str] = None
    is_active: Optional[bool] = None


class Job(JobBase):
    id: str
    slug: str
    created_at: str
    updated_at: str


class ContactCreate(BaseModel):
    name: str
    email: EmailStr
    company: Optional[str] = None
    phone: Optional[str] = None
    subject: str
    message: str
    service_interest: Optional[str] = None


class ContactStatusUpdate(BaseModel):
    status: str  # new, in_review, responded, archived


class ApplicationStatusUpdate(BaseModel):
    status: str  # new, in_review, shortlisted, rejected, hired


# ---------------------- Auth Endpoints ----------------------
@api_router.post("/auth/login")
async def login(body: LoginRequest, request: Request, response: Response):
    email = body.email.lower().strip()
    fwd = request.headers.get("x-forwarded-for", "")
    ip = fwd.split(",")[0].strip() if fwd else (request.client.host if request.client else "unknown")
    # Key lockout by email primarily so that proxy-rotated client IPs cannot bypass it.
    identifier = f"email:{email}"

    # brute force check
    attempts = await db.login_attempts.find_one({"identifier": identifier})
    if attempts and attempts.get("locked_until"):
        locked_until = datetime.fromisoformat(attempts["locked_until"])
        if locked_until > datetime.now(timezone.utc):
            raise HTTPException(status_code=429, detail="Too many failed attempts. Try again later.")

    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        # increment failed attempts
        new_count = (attempts.get("count", 0) if attempts else 0) + 1
        update = {"identifier": identifier, "count": new_count, "last_attempt": now_iso(), "last_ip": ip}
        if new_count >= MAX_FAILED:
            update["locked_until"] = (datetime.now(timezone.utc) + timedelta(minutes=LOCK_MINUTES)).isoformat()
            update["count"] = 0
        await db.login_attempts.update_one({"identifier": identifier}, {"$set": update}, upsert=True)
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # success - clear attempts
    await db.login_attempts.delete_one({"identifier": identifier})

    token = create_access_token(user["id"], user["email"])
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=8 * 3600,
        path="/",
    )
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user.get("name", ""),
            "role": user.get("role", "admin"),
        },
    }


@api_router.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return user


@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"message": "Logged out"}


# ---------------------- Public: Jobs ----------------------
@api_router.get("/jobs")
async def list_public_jobs(department: Optional[str] = None, location: Optional[str] = None):
    query = {"is_active": True}
    if department:
        query["department"] = department
    if location:
        query["location"] = location
    jobs = await db.jobs.find(query, {"_id": 0}).sort("created_at", -1).to_list(500)
    return jobs


@api_router.get("/jobs/{slug}")
async def get_public_job(slug: str):
    job = await db.jobs.find_one({"slug": slug, "is_active": True}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


# ---------------------- Public: Applications ----------------------
@api_router.post("/applications")
async def create_application(
    background_tasks: BackgroundTasks,
    job_id: str = Form(...),
    full_name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(...),
    cover_letter: str = Form(""),
    linkedin_url: str = Form(""),
    portfolio_url: str = Form(""),
    years_experience: str = Form(""),
    resume: UploadFile = File(...),
):
    job = await db.jobs.find_one({"id": job_id, "is_active": True}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    # Validate file
    allowed_types = {"application/pdf", "application/msword",
                     "application/vnd.openxmlformats-officedocument.wordprocessingml.document"}
    if resume.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Resume must be PDF or DOCX")

    content = await resume.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Resume must be under 5MB")

    application = {
        "id": str(uuid.uuid4()),
        "job_id": job_id,
        "job_title": job["title"],
        "full_name": full_name,
        "email": email.lower().strip(),
        "phone": phone,
        "cover_letter": cover_letter,
        "linkedin_url": linkedin_url,
        "portfolio_url": portfolio_url,
        "years_experience": years_experience,
        "resume_filename": resume.filename,
        "resume_content_type": resume.content_type,
        "resume_data": base64.b64encode(content).decode("utf-8"),
        "status": "new",
        "created_at": now_iso(),
    }
    await db.applications.insert_one(application)
    # Fire-and-forget email notifications (don't block submission on failures)
    background_tasks.add_task(notify_new_application, application)
    return {"message": "Application submitted successfully", "id": application["id"]}


# ---------------------- Public: Contact ----------------------
@api_router.post("/contact")
async def create_contact(body: ContactCreate, background_tasks: BackgroundTasks):
    doc = {
        "id": str(uuid.uuid4()),
        "name": body.name,
        "email": body.email.lower().strip(),
        "company": body.company,
        "phone": body.phone,
        "subject": body.subject,
        "message": body.message,
        "service_interest": body.service_interest,
        "status": "new",
        "created_at": now_iso(),
    }
    await db.contacts.insert_one(doc)
    background_tasks.add_task(notify_new_contact, doc)
    return {"message": "Thanks! We'll be in touch shortly.", "id": doc["id"]}


# ---------------------- Admin: Jobs CRUD ----------------------
@api_router.get("/admin/jobs")
async def admin_list_jobs(_: dict = Depends(require_admin)):
    jobs = await db.jobs.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return jobs


@api_router.post("/admin/jobs")
async def admin_create_job(body: JobCreate, _: dict = Depends(require_admin)):
    job_id = str(uuid.uuid4())
    base_slug = slugify(body.title)
    slug = base_slug
    n = 1
    while await db.jobs.find_one({"slug": slug}):
        n += 1
        slug = f"{base_slug}-{n}"
    doc = body.model_dump()
    doc.update({
        "id": job_id,
        "slug": slug,
        "created_at": now_iso(),
        "updated_at": now_iso(),
    })
    await db.jobs.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api_router.put("/admin/jobs/{job_id}")
async def admin_update_job(job_id: str, body: JobUpdate, _: dict = Depends(require_admin)):
    update = {k: v for k, v in body.model_dump().items() if v is not None}
    if not update:
        raise HTTPException(status_code=400, detail="No fields to update")
    update["updated_at"] = now_iso()
    if "title" in update:
        base_slug = slugify(update["title"])
        slug = base_slug
        n = 1
        while await db.jobs.find_one({"slug": slug, "id": {"$ne": job_id}}):
            n += 1
            slug = f"{base_slug}-{n}"
        update["slug"] = slug
    result = await db.jobs.update_one({"id": job_id}, {"$set": update})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Job not found")
    job = await db.jobs.find_one({"id": job_id}, {"_id": 0})
    return job


@api_router.delete("/admin/jobs/{job_id}")
async def admin_delete_job(job_id: str, _: dict = Depends(require_admin)):
    result = await db.jobs.delete_one({"id": job_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"message": "Deleted"}


# ---------------------- Admin: Applications ----------------------
@api_router.get("/admin/applications")
async def admin_list_applications(job_id: Optional[str] = None, status: Optional[str] = None,
                                  _: dict = Depends(require_admin)):
    query = {}
    if job_id:
        query["job_id"] = job_id
    if status:
        query["status"] = status
    apps = await db.applications.find(query, {"_id": 0, "resume_data": 0}).sort("created_at", -1).to_list(1000)
    return apps


@api_router.get("/admin/applications/{app_id}")
async def admin_get_application(app_id: str, _: dict = Depends(require_admin)):
    app_doc = await db.applications.find_one({"id": app_id}, {"_id": 0, "resume_data": 0})
    if not app_doc:
        raise HTTPException(status_code=404, detail="Application not found")
    return app_doc


@api_router.patch("/admin/applications/{app_id}")
async def admin_update_application(app_id: str, body: ApplicationStatusUpdate,
                                   _: dict = Depends(require_admin)):
    result = await db.applications.update_one({"id": app_id}, {"$set": {"status": body.status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Application not found")
    return {"message": "Updated"}


@api_router.delete("/admin/applications/{app_id}")
async def admin_delete_application(app_id: str, _: dict = Depends(require_admin)):
    result = await db.applications.delete_one({"id": app_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Application not found")
    return {"message": "Deleted"}


@api_router.get("/admin/applications/{app_id}/resume")
async def admin_download_resume(app_id: str, _: dict = Depends(require_admin)):
    app_doc = await db.applications.find_one({"id": app_id}, {"_id": 0})
    if not app_doc:
        raise HTTPException(status_code=404, detail="Application not found")
    if not app_doc.get("resume_data"):
        raise HTTPException(status_code=404, detail="Resume not available")
    data = base64.b64decode(app_doc["resume_data"])
    return StreamingResponse(
        io.BytesIO(data),
        media_type=app_doc.get("resume_content_type", "application/pdf"),
        headers={"Content-Disposition": f'attachment; filename="{app_doc["resume_filename"]}"'},
    )


# ---------------------- Admin: Contacts ----------------------
@api_router.get("/admin/contacts")
async def admin_list_contacts(status: Optional[str] = None, _: dict = Depends(require_admin)):
    query = {}
    if status:
        query["status"] = status
    contacts = await db.contacts.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return contacts


@api_router.patch("/admin/contacts/{contact_id}")
async def admin_update_contact(contact_id: str, body: ContactStatusUpdate,
                               _: dict = Depends(require_admin)):
    result = await db.contacts.update_one({"id": contact_id}, {"$set": {"status": body.status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Contact not found")
    return {"message": "Updated"}


@api_router.delete("/admin/contacts/{contact_id}")
async def admin_delete_contact(contact_id: str, _: dict = Depends(require_admin)):
    result = await db.contacts.delete_one({"id": contact_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Contact not found")
    return {"message": "Deleted"}


# ---------------------- Admin: Stats ----------------------
@api_router.get("/admin/stats")
async def admin_stats(_: dict = Depends(require_admin)):
    total_jobs = await db.jobs.count_documents({})
    active_jobs = await db.jobs.count_documents({"is_active": True})
    total_apps = await db.applications.count_documents({})
    new_apps = await db.applications.count_documents({"status": "new"})
    total_contacts = await db.contacts.count_documents({})
    new_contacts = await db.contacts.count_documents({"status": "new"})
    return {
        "total_jobs": total_jobs,
        "active_jobs": active_jobs,
        "total_applications": total_apps,
        "new_applications": new_apps,
        "total_contacts": total_contacts,
        "new_contacts": new_contacts,
    }


# ---------------------- Health ----------------------
@api_router.get("/")
async def root():
    return {"service": "Atlantech Inc. API", "status": "ok"}


# ---------------------- Public: Settings ----------------------
DEFAULT_SETTINGS = {
    "brand_name": "Atlantech Inc.",
    "brand_short": "Atlantech",
    "tagline": "Engineering trust in technology",
    "hero_headline": "Modern engineering for the next decade of enterprise.",
    "hero_subline": "We design, build, secure, and operate the software, cloud, and infrastructure that ambitious organizations depend on.",
    "logo_url": "",
    "hero_image_url": "https://images.unsplash.com/photo-1504297050568-910d24c426d3",
    "about_image_url": "https://images.unsplash.com/photo-1678716263232-4fb4eed2d6dd",
    "careers_image_url": "https://images.pexels.com/photos/5511098/pexels-photo-5511098.jpeg",
    "contact_email": "contact@atlantech.inc",
    "contact_phone": "+1 (415) 555-0142",
    "contact_address": "221 Mission Street, Suite 1200\nSan Francisco, CA 94105",
    # Email / SendGrid configuration
    "sendgrid_api_key": "",
    "sender_email": "noreply@atlantech.inc",
    "sender_name": "Atlantech Inc.",
    "notify_email": "",  # falls back to contact_email when blank
    "enable_application_notifications": True,
    "enable_contact_notifications": True,
    "enable_applicant_autoreply": False,
    "enable_contact_autoreply": False,
}

SECRET_FIELDS = {"sendgrid_api_key"}


def mask_secret(val: str) -> str:
    if not val:
        return ""
    if len(val) <= 8:
        return "•" * len(val)
    return f"{val[:4]}{'•' * 8}{val[-4:]}"


async def get_settings_raw() -> dict:
    """Return full settings doc with secrets in clear (server-side use only)."""
    doc = await db.settings.find_one({"_id": "site"})
    if not doc:
        doc = {**DEFAULT_SETTINGS, "_id": "site", "updated_at": now_iso()}
        await db.settings.insert_one(doc)
    return {**DEFAULT_SETTINGS, **{k: v for k, v in doc.items() if k != "_id"}}


async def get_settings_doc(mask_secrets: bool = True) -> dict:
    """Return settings safe to send to clients (API key masked or removed)."""
    raw = await get_settings_raw()
    out = {**raw}
    if mask_secrets:
        for k in SECRET_FIELDS:
            out[k] = mask_secret(raw.get(k, ""))
    return out


@api_router.get("/settings")
async def public_settings():
    """Public endpoint — strips secret fields entirely."""
    raw = await get_settings_raw()
    return {k: v for k, v in raw.items() if k not in SECRET_FIELDS}


@api_router.get("/admin/settings")
async def admin_get_settings(_: dict = Depends(require_admin)):
    """Admin endpoint — returns settings with API key masked."""
    return await get_settings_doc(mask_secrets=True)


class SettingsUpdate(BaseModel):
    brand_name: Optional[str] = None
    brand_short: Optional[str] = None
    tagline: Optional[str] = None
    hero_headline: Optional[str] = None
    hero_subline: Optional[str] = None
    logo_url: Optional[str] = None
    hero_image_url: Optional[str] = None
    about_image_url: Optional[str] = None
    careers_image_url: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    contact_address: Optional[str] = None
    # Email config
    sendgrid_api_key: Optional[str] = None
    sender_email: Optional[str] = None
    sender_name: Optional[str] = None
    notify_email: Optional[str] = None
    enable_application_notifications: Optional[bool] = None
    enable_contact_notifications: Optional[bool] = None
    enable_applicant_autoreply: Optional[bool] = None
    enable_contact_autoreply: Optional[bool] = None


@api_router.put("/admin/settings")
async def admin_update_settings(body: SettingsUpdate, _: dict = Depends(require_admin)):
    update = {k: v for k, v in body.model_dump().items() if v is not None}
    if not update:
        raise HTTPException(status_code=400, detail="No fields to update")
    # Don't overwrite the real api key with the masked placeholder if user didn't change it.
    if "sendgrid_api_key" in update:
        new_key = update["sendgrid_api_key"]
        if "•" in new_key:
            # Looks like the masked value was sent back unchanged — keep the existing key.
            update.pop("sendgrid_api_key")
    update["updated_at"] = now_iso()
    await db.settings.update_one({"_id": "site"}, {"$set": update}, upsert=True)
    return await get_settings_doc(mask_secrets=True)


@api_router.post("/admin/settings/image")
async def admin_upload_settings_image(
    field: str = Form(...),
    image: UploadFile = File(...),
    _: dict = Depends(require_admin),
):
    allowed_fields = {"logo_url", "hero_image_url", "about_image_url", "careers_image_url"}
    if field not in allowed_fields:
        raise HTTPException(status_code=400, detail="Invalid field")
    allowed_types = {"image/png", "image/jpeg", "image/jpg", "image/webp", "image/svg+xml"}
    if image.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Image must be PNG, JPEG, WEBP, or SVG")
    content = await image.read()
    if len(content) > 4 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image must be under 4MB")
    data_url = f"data:{image.content_type};base64,{base64.b64encode(content).decode('utf-8')}"
    await db.settings.update_one(
        {"_id": "site"},
        {"$set": {field: data_url, "updated_at": now_iso()}},
        upsert=True,
    )
    return {field: data_url}


# ---------------------- Email Service (SendGrid) ----------------------
def _send_email_sync(api_key: str, sender_email: str, sender_name: str,
                     to_email: str, subject: str, html: str, plain: str = "") -> tuple:
    """Synchronous SendGrid send. Returns (ok: bool, info: str)."""
    try:
        from sendgrid import SendGridAPIClient
        from sendgrid.helpers.mail import Mail, From, To
    except Exception as e:
        return False, f"SendGrid library not available: {e}"
    if not api_key:
        return False, "SendGrid API key not configured"
    if not sender_email:
        return False, "Sender email not configured"
    try:
        message = Mail(
            from_email=From(sender_email, sender_name or sender_email),
            to_emails=To(to_email),
            subject=subject,
            html_content=html or None,
            plain_text_content=plain or None,
        )
        sg = SendGridAPIClient(api_key)
        resp = sg.send(message)
        ok = 200 <= resp.status_code < 300
        return ok, f"SendGrid status {resp.status_code}"
    except Exception as e:
        return False, f"SendGrid error: {str(e)[:200]}"


async def send_email(to_email: str, subject: str, html: str, plain: str = "") -> tuple:
    """Send via SendGrid using current settings. Non-throwing."""
    s = await get_settings_raw()
    api_key = (s.get("sendgrid_api_key") or "").strip()
    sender_email = (s.get("sender_email") or "").strip()
    sender_name = (s.get("sender_name") or s.get("brand_name") or "").strip()
    return _send_email_sync(api_key, sender_email, sender_name, to_email, subject, html, plain)


def _wrap_html(brand: str, accent: str, body_html: str) -> str:
    return f"""<!DOCTYPE html>
<html><body style="margin:0;padding:0;background:#f8fafc;font-family:'Helvetica Neue',Arial,sans-serif;color:#0f172a;">
  <div style="max-width:560px;margin:32px auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
    <div style="padding:24px 32px;border-bottom:1px solid #e2e8f0;background:#0f172a;color:#fff;">
      <div style="font-size:14px;letter-spacing:0.18em;text-transform:uppercase;color:#34d399;font-weight:700;">{brand}</div>
    </div>
    <div style="padding:32px;line-height:1.6;font-size:15px;">{body_html}</div>
    <div style="padding:18px 32px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;background:#f8fafc;">
      Sent automatically from {brand}.
    </div>
  </div>
</body></html>"""


async def notify_new_application(application: dict):
    s = await get_settings_raw()
    if not s.get("enable_application_notifications"):
        return
    notify_to = (s.get("notify_email") or s.get("contact_email") or "").strip()
    brand = s.get("brand_name") or "Atlantech Inc."
    if notify_to:
        body = f"""
        <h2 style="margin:0 0 16px 0;font-size:20px;">New job application received</h2>
        <p><strong>Position:</strong> {application['job_title']}</p>
        <p><strong>Candidate:</strong> {application['full_name']}<br/>
           <strong>Email:</strong> <a href="mailto:{application['email']}">{application['email']}</a><br/>
           <strong>Phone:</strong> {application.get('phone', '')}<br/>
           <strong>Experience:</strong> {application.get('years_experience', '—')}</p>
        {f"<p><strong>LinkedIn:</strong> <a href='{application['linkedin_url']}'>{application['linkedin_url']}</a></p>" if application.get('linkedin_url') else ""}
        {f"<p><strong>Portfolio:</strong> <a href='{application['portfolio_url']}'>{application['portfolio_url']}</a></p>" if application.get('portfolio_url') else ""}
        {f"<p><strong>Cover letter:</strong><br/>{(application.get('cover_letter') or '').replace(chr(10), '<br/>')}</p>" if application.get('cover_letter') else ""}
        <p style="color:#64748b;font-size:13px;">Open the admin console to download the resume and update status.</p>
        """
        await send_email(notify_to, f"New application: {application['full_name']} → {application['job_title']}",
                         _wrap_html(brand, "#10b981", body))
    if s.get("enable_applicant_autoreply"):
        body = f"""
        <h2 style="margin:0 0 16px 0;font-size:20px;">We received your application</h2>
        <p>Hi {application['full_name'].split(' ')[0]},</p>
        <p>Thanks for applying to <strong>{application['job_title']}</strong> at {brand}. Our team is reviewing your application and will be in touch within 7 business days.</p>
        <p>— The {brand} team</p>
        """
        await send_email(application["email"], f"Application received — {brand}",
                         _wrap_html(brand, "#10b981", body))


async def notify_new_contact(contact: dict):
    s = await get_settings_raw()
    if not s.get("enable_contact_notifications"):
        return
    notify_to = (s.get("notify_email") or s.get("contact_email") or "").strip()
    brand = s.get("brand_name") or "Atlantech Inc."
    if notify_to:
        body = f"""
        <h2 style="margin:0 0 16px 0;font-size:20px;">New contact enquiry</h2>
        <p><strong>From:</strong> {contact['name']} &lt;{contact['email']}&gt;<br/>
           <strong>Company:</strong> {contact.get('company') or '—'}<br/>
           <strong>Phone:</strong> {contact.get('phone') or '—'}<br/>
           <strong>Service:</strong> {contact.get('service_interest') or '—'}</p>
        <p><strong>Subject:</strong> {contact['subject']}</p>
        <p><strong>Message:</strong><br/>{contact['message'].replace(chr(10), '<br/>')}</p>
        """
        await send_email(notify_to, f"New enquiry: {contact['subject']}",
                         _wrap_html(brand, "#10b981", body))
    if s.get("enable_contact_autoreply"):
        body = f"""
        <h2 style="margin:0 0 16px 0;font-size:20px;">Thanks for reaching out</h2>
        <p>Hi {contact['name'].split(' ')[0]},</p>
        <p>We got your message and a senior member of our team will be in touch within 1 business day.</p>
        <p>— The {brand} team</p>
        """
        await send_email(contact["email"], f"We received your message — {brand}",
                         _wrap_html(brand, "#10b981", body))


class TestEmailRequest(BaseModel):
    to_email: EmailStr


@api_router.post("/admin/settings/test-email")
async def admin_test_email(body: TestEmailRequest, _: dict = Depends(require_admin)):
    s = await get_settings_raw()
    brand = s.get("brand_name") or "Atlantech Inc."
    html = _wrap_html(
        brand,
        "#10b981",
        f"<h2 style='margin:0 0 16px 0;font-size:20px;'>SendGrid is configured ✅</h2>"
        f"<p>This is a test email from your {brand} admin console.</p>"
        f"<p>If you received this, your email integration is working.</p>",
    )
    ok, info = await send_email(body.to_email, f"Test email from {brand}", html,
                                "SendGrid test email — your configuration is working.")
    if not ok:
        raise HTTPException(status_code=400, detail=info)
    return {"message": "Test email sent", "info": info}



# ---------------------- Startup ----------------------
async def seed_admin():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@atlantech.inc").lower().strip()
    admin_password = os.environ.get("ADMIN_PASSWORD", "Admin@2026!")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "name": "Atlantech Admin",
            "role": "admin",
            "created_at": now_iso(),
        })
        logger.info(f"Admin user seeded: {admin_email}")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}}
        )
        logger.info(f"Admin password updated: {admin_email}")


async def seed_default_jobs():
    if await db.jobs.count_documents({}) > 0:
        return
    defaults = [
        {
            "title": "Senior Full-Stack Engineer",
            "department": "Software Engineering",
            "location": "Remote / Hybrid",
            "employment_type": "Full-time",
            "experience_level": "Senior",
            "description": "Build scalable enterprise applications for fortune-500 clients across cloud-native stacks. You'll architect solutions, mentor engineers, and own delivery end-to-end.",
            "responsibilities": [
                "Design and implement scalable web applications",
                "Lead architecture decisions for client projects",
                "Mentor mid-level engineers and conduct code reviews",
                "Collaborate with product and design teams",
            ],
            "requirements": [
                "6+ years experience in full-stack development",
                "Expertise in React, Node.js / Python, PostgreSQL",
                "Experience with AWS/GCP/Azure",
                "Strong CS fundamentals and system design",
            ],
            "benefits": ["Competitive salary", "Remote flexibility", "Health insurance", "Annual learning budget"],
            "salary_range": "$110K - $150K",
            "is_active": True,
        },
        {
            "title": "Cloud Security Consultant",
            "department": "Cloud & Security",
            "location": "On-site / Remote",
            "employment_type": "Full-time",
            "experience_level": "Mid",
            "description": "Help enterprise clients secure their cloud workloads. Conduct security audits, implement zero-trust architectures, and respond to security incidents.",
            "responsibilities": [
                "Conduct cloud security assessments",
                "Implement IAM and zero-trust frameworks",
                "Lead incident response engagements",
                "Author security playbooks for clients",
            ],
            "requirements": [
                "4+ years in cloud security",
                "AWS / Azure security certifications",
                "Experience with SIEM, EDR, IAM tooling",
                "Strong communication skills",
            ],
            "benefits": ["Certification reimbursement", "Flexible hours", "Health insurance"],
            "salary_range": "$95K - $130K",
            "is_active": True,
        },
        {
            "title": "Mobile Application Developer (iOS/Android)",
            "department": "Mobile Engineering",
            "location": "Remote",
            "employment_type": "Full-time",
            "experience_level": "Mid",
            "description": "Build polished cross-platform mobile experiences using React Native and Flutter for client products and internal tools.",
            "responsibilities": [
                "Develop cross-platform apps with React Native / Flutter",
                "Integrate native modules and third-party SDKs",
                "Optimize performance and offline behavior",
                "Ship to App Store and Google Play",
            ],
            "requirements": [
                "3+ years mobile development",
                "React Native and/or Flutter expertise",
                "Native iOS/Android familiarity",
                "Published apps on stores",
            ],
            "benefits": ["Remote flexibility", "Device allowance", "Health insurance"],
            "salary_range": "$80K - $115K",
            "is_active": True,
        },
        {
            "title": "IT Infrastructure Engineer",
            "department": "Infrastructure",
            "location": "On-site",
            "employment_type": "Full-time",
            "experience_level": "Senior",
            "description": "Design and run resilient infrastructure for enterprise clients. Deep work across networking, virtualization, and observability.",
            "responsibilities": [
                "Architect on-prem and hybrid infrastructure",
                "Manage Kubernetes clusters and CI/CD pipelines",
                "Implement monitoring and alerting",
                "Lead capacity planning",
            ],
            "requirements": [
                "5+ years infrastructure / DevOps experience",
                "Kubernetes, Terraform, Ansible expertise",
                "Strong networking fundamentals",
                "Linux administration",
            ],
            "benefits": ["On-site meals", "Health insurance", "Career progression"],
            "salary_range": "$100K - $140K",
            "is_active": True,
        },
        {
            "title": "Technical Support Specialist",
            "department": "System Support",
            "location": "Hybrid",
            "employment_type": "Full-time",
            "experience_level": "Entry",
            "description": "Be the first line of defense for our enterprise support clients. Resolve issues, document fixes, and escalate complex incidents.",
            "responsibilities": [
                "Triage and resolve client support tickets",
                "Document recurring issues and KB articles",
                "Escalate complex incidents",
                "Participate in on-call rotation",
            ],
            "requirements": [
                "1+ years in technical support",
                "Strong troubleshooting mindset",
                "Familiarity with Windows / Linux / Mac",
                "Excellent written communication",
            ],
            "benefits": ["Career growth path", "Health insurance", "Training budget"],
            "salary_range": "$50K - $70K",
            "is_active": True,
        },
    ]
    for j in defaults:
        slug = slugify(j["title"])
        await db.jobs.insert_one({
            **j,
            "id": str(uuid.uuid4()),
            "slug": slug,
            "created_at": now_iso(),
            "updated_at": now_iso(),
        })
    logger.info("Seeded default jobs")


@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await db.jobs.create_index("id", unique=True)
    await db.jobs.create_index("slug", unique=True)
    await db.applications.create_index("id", unique=True)
    await db.contacts.create_index("id", unique=True)
    await db.login_attempts.create_index("identifier")
    await seed_admin()
    await seed_default_jobs()
    await get_settings_raw()  # ensure settings doc exists with defaults


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


# Include routes
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)
