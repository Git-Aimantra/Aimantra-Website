"""
python manage.py content_export
Rebuilds seed/content.json from client/src/data/defaults.js (the site's built-in content), which the seed and the
API's shape checks use. Run it after changing the content bundled in client/src/data.
Needs Node.js (already needed for the React site); esbuild is fetched by npx on first use.
"""
import json
import re
import shutil
import subprocess
import sys
from datetime import datetime, timezone

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

# Reads the bundled module from stdin and prints its DEFAULT_SECTIONS export as JSON.
PRINT_SECTIONS = (
    "const m={exports:{}};"
    "new Function('module','exports','require',require('fs').readFileSync(0,'utf8'))(m,m.exports,require);"
    "process.stdout.write(JSON.stringify(m.exports.DEFAULT_SECTIONS));"
)


class Command(BaseCommand):
    help = "Rebuild server/seed/content.json from client/src/data/defaults.js."

    def handle(self, *args, **options):
        client = settings.BASE_DIR.parent / "client"
        defines = ['--define:process.env.NODE_ENV="production"']
        env_file = client / ".env"
        if env_file.exists():
            for line in env_file.read_text(encoding="utf-8").splitlines():
                match = re.match(r"^\s*(REACT_APP_[A-Z0-9_]+)\s*=\s*(.*?)\s*$", line)
                if match:
                    defines.append(f"--define:process.env.{match.group(1)}={json.dumps(match.group(2).strip(chr(34) + chr(39)))}")
        windows = sys.platform == "win32"
        bundle = subprocess.run(
            [shutil.which("npx") or "npx", "--yes", "esbuild@^0.28", str(client / "src" / "data" / "defaults.js"),
             "--bundle", "--platform=node", "--format=cjs", "--log-level=error", *defines],
            capture_output=True, text=True, encoding="utf-8", cwd=client, shell=windows,
        )
        if bundle.returncode:
            raise CommandError(bundle.stderr)
        printed = subprocess.run(
            [shutil.which("node") or "node", "-e", PRINT_SECTIONS],
            input=bundle.stdout, capture_output=True, text=True, encoding="utf-8", cwd=client,
        )
        if printed.returncode or not printed.stdout.startswith("{"):
            raise CommandError(printed.stderr or "defaults.js did not export DEFAULT_SECTIONS")
        sections = json.loads(printed.stdout)
        document = {"generatedAt": datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z"), "sections": sections}
        out = settings.BASE_DIR / "seed" / "content.json"
        out.write_text(json.dumps(document, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        self.stdout.write(f"wrote {len(sections)} sections to {out}")
