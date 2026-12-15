"""
python manage.py db_seed            adds any content section that is missing (keeps your CMS edits)
python manage.py db_seed --reset    overwrites every section with the original site content

The content comes from seed/content.json (rebuild it with "python manage.py content_export").
Also stores the default mail templates and, if SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD are set,
creates the superadmin (an existing one is left unchanged).
"""
from django.core.management.base import BaseCommand, CommandError

from accounts.services.superadmin_service import ensure_superadmin, superadmin_configured
from content.models import ContentSection
from content.services.content_service import DEFAULTS
from site_settings.models import Setting
from site_settings.services.settings_service import DEFAULT_MAIL


class Command(BaseCommand):
    help = "Insert missing content sections, the default mail templates and the superadmin."

    def add_arguments(self, parser):
        parser.add_argument("--reset", action="store_true", help="Overwrite every section with the original content")

    def handle(self, *args, **options):
        added = 0
        for key, data in DEFAULTS.items():
            if options["reset"]:
                ContentSection.objects.update_or_create(key=key, defaults={"data": data})
                added += 1
            else:
                added += ContentSection.objects.get_or_create(key=key, defaults={"data": data})[1]
        Setting.objects.get_or_create(key="mail", defaults={"value": DEFAULT_MAIL})
        verb = "reset" if options["reset"] else "added"
        self.stdout.write(f"{verb} {added} of {len(DEFAULTS)} content sections")
        if not superadmin_configured():
            self.stdout.write("superadmin: SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD not set (run create_superadmin later)")
            return
        try:
            self.stdout.write(f"superadmin {ensure_superadmin()}")
        except ValueError as err:
            raise CommandError(str(err))
