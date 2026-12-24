"""Local demo only. Run the Django development server on loopback."""
import secrets
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DIST = BASE_DIR / "frontend" / "dist"
SECRET_KEY = secrets.token_urlsafe(48)
DEBUG = True
ALLOWED_HOSTS = ["localhost", "127.0.0.1", "[::1]"]
ROOT_URLCONF = "sales.urls"
INSTALLED_APPS = ["django.contrib.staticfiles", "sales"]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "dealnest.sqlite3",
    }
}
STATIC_URL = "/assets/"
STATICFILES_DIRS = [DIST / "assets"] if (DIST / "assets").exists() else []
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
