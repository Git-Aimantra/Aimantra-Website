"""Site content: the seed defaults, the shape check that keeps a bad save from breaking the site, revisions."""
import json

from django.conf import settings

from content.models import ContentRevision, ContentSection

DEFAULTS = json.loads((settings.BASE_DIR / "seed" / "content.json").read_text(encoding="utf-8"))["sections"]
SECTION_KEYS = list(DEFAULTS)  # admin display order
REVISIONS_KEPT = 20


def kind(value):
    if isinstance(value, list):
        return "array"
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "boolean"
    if isinstance(value, (int, float)):
        return "number"
    if isinstance(value, str):
        return "string"
    return "object"


def check_shape(reference, value, path="data", errors=None):
    """
    Wherever the original content has a value, the new value must be the same kind (text, number, list,
    group of fields). New keys are allowed; list items are checked against the original item at the same
    position, or the first one. Returns a list of problems.
    """
    errors = [] if errors is None else errors
    if len(errors) > 20:
        return errors
    expected, actual = kind(reference), kind(value)
    if expected == "null" or (expected == "string" and actual == "null"):
        return errors
    if expected != actual:
        errors.append(f"{path} should be " + {"array": "a list", "object": "a group of fields", "string": "text"}.get(expected, expected))
    elif expected == "array" and reference:
        for i, item in enumerate(value):
            check_shape(reference[i] if i < len(reference) else reference[0], item, f"{path}.{i}", errors)
    elif expected == "object":
        for key, item in value.items():
            if key in reference:
                check_shape(reference[key], item, f"{path}.{key}", errors)
    return errors


def with_defaults(key, stored=None):
    """The stored section plus any top-level fields added to the site since it was saved."""
    default = DEFAULTS[key]
    if stored is None:
        return default
    if isinstance(default, dict):
        return {**default, **stored} if isinstance(stored, dict) else default
    return stored


def get_site():
    """The "site" section (contact details), used in emails."""
    row = ContentSection.objects.filter(key="site").first()
    return (row.data if row and row.data else DEFAULTS.get("site")) or {}


def save_revision(key, data, admin_id):
    """Keeps the version being replaced, then trims the history to the newest REVISIONS_KEPT."""
    ContentRevision.objects.create(key=key, data=data, created_by=admin_id)
    history = ContentRevision.objects.filter(key=key)
    keep = list(history.order_by("-created_at", "-id").values_list("id", flat=True)[:REVISIONS_KEPT])
    history.exclude(id__in=keep).delete()
