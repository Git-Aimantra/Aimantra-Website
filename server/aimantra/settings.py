"""
Django settings for the AiMantra API.

Values come from server/.env (python-decouple) or, on Vercel, from the environment.
See .env.example for every variable.
"""
import re
from pathlib import Path
from zoneinfo import ZoneInfo
import certifi
from decouple import config
from corsheaders.defaults import default_headers
from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent


def env(key, default=""):
    """An environment value; an empty one counts as unset."""
    return config(key, default="") or default


def env_list(key):
    return [item.strip().rstrip("/") for item in env(key).split(",") if item.strip().rstrip("/")]


def duration_seconds(value):
    match = re.fullmatch(r"(\d+)\s*([smhd])", value.strip())
    if not match:
        raise ImproperlyConfigured("JWT_TTL must look like 30m, 12h or 7d")
    return int(match.group(1)) * {"s": 1, "m": 60, "h": 3600, "d": 86400}[match.group(2)]


# --- Core -------------------------------------------------------------------
JWT_SECRET = env("JWT_SECRET")
if len(JWT_SECRET) < 32:
    raise ImproperlyConfigured("JWT_SECRET must be set to a random string of 32+ characters")
SECRET_KEY = JWT_SECRET
DEBUG = False
ALLOWED_HOSTS = ["*"]
ON_VERCEL = bool(env("VERCEL"))

INSTALLED_APPS = [
    "common",
    "accounts",
    "content",
    "dashboard",
    "analytics",
    "enquiries",
    "careers",
    "media_library",
    "site_settings",
    "rest_framework",
    "corsheaders",
]
MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.middleware.http.ConditionalGetMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "accounts.middleware.PartitionedAdminCookieMiddleware",
]
ROOT_URLCONF = "aimantra.urls"
WSGI_APPLICATION = "aimantra.wsgi.application"
DEFAULT_AUTO_FIELD = "django.db.models.AutoField"
APPEND_SLASH = False
USE_TZ = True
USE_I18N = False

# --- Security headers and CORS ----------------------------------------------
SECURE_HSTS_SECONDS = 31536000 if ON_VERCEL else 0
SECURE_REFERRER_POLICY = "no-referrer"
if ON_VERCEL:
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

SITE_ORIGINS = env_list("SITE_ORIGIN")
if not SITE_ORIGINS:
    raise ImproperlyConfigured("SITE_ORIGIN must list the website origins (see .env.example)")
PUBLIC_SITE_URL = (env("PUBLIC_SITE_URL") or SITE_ORIGINS[0]).rstrip("/")
# Credentials stay on. Allow-all is a local/dev switch only; production uses SITE_ORIGIN.
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_ALL_ORIGINS = env("CORS_ALLOW_ALL_ORIGINS", "false" if ON_VERCEL else "true").lower() == "true"
if CORS_ALLOW_ALL_ORIGINS:
    CORS_ALLOWED_ORIGINS = []
    CORS_ALLOWED_ORIGIN_REGEXES = []
else:
    CORS_ALLOWED_ORIGINS = env_list("CORS_ALLOWED_ORIGINS") or SITE_ORIGINS
    CORS_ALLOWED_ORIGIN_REGEXES = env_list("CORS_ALLOWED_ORIGIN_REGEXES")
CORS_ALLOW_HEADERS = (
    *default_headers,
    "x-cron-secret",
    "x-razorpay-signature",
    "x-personal-test-secret",
    "ngrok-skip-browser-warning",
)
CORS_URLS_REGEX = r"^/api/"
CORS_PREFLIGHT_MAX_AGE = 0 if not ON_VERCEL else 600

# --- Database (PostgreSQL) ---------------------------------------------------
# DB_SSLMODE is a libpq sslmode: disable, require, verify-ca or verify-full.
# Empty = "disable" for localhost, "require" for any other host.
def database_settings():
    name, user, host = env("DB_NAME"), env("DB_USER"), env("DB_HOST", "localhost")
    if not (name and user):
        raise ImproperlyConfigured("DB_NAME and DB_USER are not set (see .env.example)")
    sslmode = env("DB_SSLMODE").lower() or ("disable" if host in ("localhost", "127.0.0.1") else "require")
    options = {"sslmode": sslmode, "connect_timeout": env("DB_CONNECT_TIMEOUT", "10")}
    if sslmode in ("verify-ca", "verify-full"):
        options["sslrootcert"] = env("DB_SSLROOTCERT") or certifi.where()
    return {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": name,
        "USER": user,
        "PASSWORD": env("DB_PASSWORD"),
        "HOST": host,
        "PORT": env("DB_PORT", "5432"),
        "CONN_MAX_AGE": int(env("DB_CONN_MAX_AGE", "0" if ON_VERCEL else "60")),
        "CONN_HEALTH_CHECKS": True,
        "OPTIONS": options,
    }


DATABASES = {"default": database_settings()}

# --- REST framework ----------------------------------------------------------
REST_FRAMEWORK = {
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_PARSER_CLASSES": ["rest_framework.parsers.JSONParser", "rest_framework.parsers.MultiPartParser"],
    "DEFAULT_AUTHENTICATION_CLASSES": [],
    "DEFAULT_PERMISSION_CLASSES": [],
    "UNAUTHENTICATED_USER": None,
    "NUM_PROXIES": 1,
    "EXCEPTION_HANDLER": "common.exception_handler.custom_exception_handler",
}

# --- Admin session (JWT in an httpOnly cookie) --------------------------------
ADMIN_COOKIE_NAME = "am_admin"
JWT_TTL_SECONDS = duration_seconds(env("JWT_TTL", "12h"))
COOKIE_SECURE = (env("COOKIE_SECURE") == "true") if env("COOKIE_SECURE") else ON_VERCEL
SUPERADMIN_EMAIL = env("SUPERADMIN_EMAIL").strip().lower()
SUPERADMIN_PASSWORD = env("SUPERADMIN_PASSWORD")

# --- Mail: MAIL_TRANSPORT = ses (AWS SES), gmail (SMTP app password) or console (only logs, for tests) -------
MAIL_ENABLED = env("MAIL_ENABLED", "true").lower() != "false"
MAIL_TRANSPORT = env("MAIL_TRANSPORT", "gmail").lower()
GMAIL_USER = env("GMAIL_USER")
GMAIL_APP_PASSWORD = re.sub(r"\s+", "", env("GMAIL_APP_PASSWORD"))
ADMIN_NOTIFY_EMAIL = env("ADMIN_NOTIFY_EMAIL")
# Optional absolute https URL for the logo in HTML emails (defaults to S3 site/logo-horizontal.png).
MAIL_LOGO_URL = env("MAIL_LOGO_URL")
# SES only sends from a verified address or domain; Gmail sends from GMAIL_USER.
# EMAIL_BACKEND and DEFAULT_FROM_EMAIL can be set directly in the environment; they win over the values derived below.
MAIL_FROM_EMAIL = env("MAIL_FROM_EMAIL") or env("DEFAULT_FROM_EMAIL") or GMAIL_USER
EMAIL_BACKEND = env("EMAIL_BACKEND") or {
    "console": "django.core.mail.backends.console.EmailBackend",
    "ses": "django_ses.SESBackend",
}.get(MAIL_TRANSPORT, "django.core.mail.backends.smtp.EmailBackend")
EMAIL_HOST = "smtp.gmail.com"
EMAIL_PORT = 465
EMAIL_USE_SSL = True
EMAIL_HOST_USER = GMAIL_USER
EMAIL_HOST_PASSWORD = GMAIL_APP_PASSWORD
EMAIL_TIMEOUT = int(env("MAIL_TIMEOUT_MS", "10000")) / 1000
DEFAULT_FROM_EMAIL = env("DEFAULT_FROM_EMAIL") or f"{env('MAIL_FROM_NAME', 'AiMantra')} <{MAIL_FROM_EMAIL or 'no-reply@localhost'}>"
# django-ses signs in with AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY (the S3 keys below).
AWS_SES_REGION_NAME = env("AWS_SES_REGION_NAME", "ap-south-1")
AWS_SES_REGION_ENDPOINT = f"email.{AWS_SES_REGION_NAME}.amazonaws.com"

# --- File storage (AWS S3 when USE_S3=true, otherwise local disk or Supabase) ----
USE_S3 = env("USE_S3", "false").lower() == "true"
STORAGE_DRIVER = "s3" if USE_S3 else env("STORAGE_DRIVER", "local").lower()
AWS_ACCESS_KEY_ID = env("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = env("AWS_SECRET_ACCESS_KEY")
AWS_STORAGE_BUCKET_NAME = env("AWS_STORAGE_BUCKET_NAME")
AWS_S3_REGION_NAME = env("AWS_S3_REGION_NAME", "ap-south-1")
AWS_S3_SIGNATURE_NAME = env("AWS_S3_SIGNATURE_NAME", "s3v4")
# Public file host: the bucket's own address, or a CloudFront domain set in AWS_S3_CUSTOM_DOMAIN.
AWS_S3_CUSTOM_DOMAIN = env("AWS_S3_CUSTOM_DOMAIN") or f"{AWS_STORAGE_BUCKET_NAME}.s3.{AWS_S3_REGION_NAME}.amazonaws.com"
AWS_DEFAULT_ACL = None if env("AWS_DEFAULT_ACL").lower() in ("", "none") else env("AWS_DEFAULT_ACL")
AWS_S3_FILE_OVERWRITE = env("AWS_S3_FILE_OVERWRITE", "true").lower() != "false"
UPLOAD_DIR = Path(env("UPLOAD_DIR", str(BASE_DIR / "uploads")))
MAX_UPLOAD_BYTES = int(float(env("MAX_UPLOAD_MB", "4")) * 1024 * 1024)
SUPABASE_URL = env("SUPABASE_URL").rstrip("/")
SUPABASE_SERVICE_ROLE_KEY = env("SUPABASE_SERVICE_ROLE_KEY")
SUPABASE_BUCKET = env("SUPABASE_BUCKET", "site-media")
SUPABASE_PRIVATE_BUCKET = env("SUPABASE_PRIVATE_BUCKET")

# --- Website analytics (GA4 Data API is server-only; public IDs mirror the CRA build) ----
ANALYTICS_TZ = ZoneInfo("Asia/Kolkata")
GA4_PROPERTY_ID = env("GA4_PROPERTY_ID")
GA4_SERVICE_ACCOUNT_JSON = env("GA4_SERVICE_ACCOUNT_JSON")
GA4_CREDENTIALS_FILE = env("GA4_CREDENTIALS_FILE")
# Mirrored for admin status checks (browser scripts use REACT_APP_* on the client build).
PUBLIC_GA_MEASUREMENT_ID = env("PUBLIC_GA_MEASUREMENT_ID") or env("REACT_APP_GA_MEASUREMENT_ID")
PUBLIC_GTM_ID = env("PUBLIC_GTM_ID") or env("REACT_APP_GTM_ID")
CLARITY_PROJECT_ID = env("CLARITY_PROJECT_ID") or env("REACT_APP_CLARITY_PROJECT_ID")
