"""
python manage.py db_migrate
Applies the SQL files in server/sql/ that the database has not run yet. Applied files are recorded one row each
in drizzle.__drizzle_migrations (the table the database already has), so the files run in order, once.
"""
import hashlib
import time

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import connection, transaction


class Command(BaseCommand):
    help = "Apply pending SQL migrations from server/sql/."

    def handle(self, *args, **options):
        files = sorted((settings.BASE_DIR / "sql").glob("*.sql"))
        with transaction.atomic(), connection.cursor() as cursor:
            cursor.execute("CREATE SCHEMA IF NOT EXISTS drizzle")
            cursor.execute(
                "CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations "
                "(id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint)"
            )
            cursor.execute("SELECT count(*) FROM drizzle.__drizzle_migrations")
            applied = cursor.fetchone()[0]
            for path in files[applied:]:
                sql = path.read_text(encoding="utf-8")
                cursor.execute(sql)
                cursor.execute(
                    "INSERT INTO drizzle.__drizzle_migrations (hash, created_at) VALUES (%s, %s)",
                    [hashlib.sha256(sql.encode()).hexdigest(), int(time.time() * 1000)],
                )
                self.stdout.write(f"applied {path.name}")
        if not files[applied:]:
            self.stdout.write("database is up to date")
