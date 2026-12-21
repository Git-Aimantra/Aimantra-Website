"""
Vercel serverless entry: every /api/* request is rewritten here (see vercel.json)
and handled by the Django REST Framework app in server/.
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SERVER = os.path.join(ROOT, "server")
if SERVER not in sys.path:
    sys.path.insert(0, SERVER)
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "aimantra.settings")

from django.core.wsgi import get_wsgi_application  # noqa: E402

app = get_wsgi_application()
