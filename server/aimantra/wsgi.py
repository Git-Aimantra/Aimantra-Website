"""WSGI entry point (used by api/index.py on Vercel and by any WSGI server)."""
import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "aimantra.settings")

application = app = get_wsgi_application()
