"""
python manage.py create_superadmin
Creates the superadmin from SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD (server/.env or the shell),
or resets that admin's password if it already exists (which also signs out old sessions).
"""
from django.core.management.base import BaseCommand, CommandError

from accounts.services.superadmin_service import ensure_superadmin, superadmin_configured


class Command(BaseCommand):
    help = "Create the superadmin, or reset its password, from SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD."

    def handle(self, *args, **options):
        if not superadmin_configured():
            raise CommandError("Set SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD in server/.env and run again.")
        try:
            result = ensure_superadmin(reset_password=True)
        except ValueError as err:
            raise CommandError(str(err))
        self.stdout.write(f"superadmin {result}")
