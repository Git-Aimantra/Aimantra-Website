"""Site content: the seed defaults, the shape check that keeps a bad save from breaking the site, revisions."""
import json
import re

from django.conf import settings
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.validators import validate_email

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


def list_reference(reference, item, positional):
    """Choose the reference for a list item independently of its position."""
    if isinstance(item, dict):
        # A slide's layout is defined by its kind; other items are identified by id.
        for field in ("kind", "id", "key"):
            identity = item.get(field)
            if isinstance(identity, str) and identity:
                for candidate in reference:
                    if isinstance(candidate, dict) and candidate.get(field) == identity:
                        return candidate
        # New items: use the reference sharing the most fields, preferring the current position.
        def score(candidate):
            if not isinstance(candidate, dict):
                return -1
            return sum(
                1 for key, value in item.items()
                if key in candidate and kind(candidate[key]) == kind(value)
            ) + sum(
                1 for key, value in item.items()
                if isinstance(value, list) and value and isinstance(candidate.get(key), list)
                and candidate[key] and kind(candidate[key][0]) == kind(value[0])
            )
        best = positional
        for candidate in reference:
            if score(candidate) > score(best):
                best = candidate
        return best
    return positional


def check_shape(reference, value, path="data", errors=None):
    """
    Wherever the original content has a value, the new value must be the same kind (text, number, list,
    group of fields). New keys are allowed; list items are checked against the matching original item, so reordering
    doesn't change the expected structure. Returns a list of problems.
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
            item_path = f"{path}.{i}"
            positional = reference[i] if i < len(reference) else reference[0]
            chosen = list_reference(reference, item, positional)
            check_shape(chosen, item, item_path, errors)
    elif expected == "object":
        for key, item in value.items():
            if key in reference:
                check_shape(reference[key], item, f"{path}.{key}", errors)
    return errors


# Sections whose main items need a stable identity on the public website.
REQUIRED_ITEMS = {
    "projects": ("items", "name", ("desktop",)),
    "servicesPage": ("details", "title", ()),
    "servicesOverview": ("cards", "title", ()),
    "careers": ("openings", "title", ()),
}
JOB_TEMPLATE = {
    "id": "", "title": "", "department": "", "experience": "", "type": "", "location": "", "description": "",
}
LINK_FIELDS = {
    "to", "href", "url", "ctaTo", "secondaryTo", "mapsUrl", "caseStudy",
    "image", "src", "desktop", "mobile", "reel", "poster", "previewImage",
    "posterJpg", "posterSmall", "posterSmallJpg", "posterAvif",
}
UNSAFE_SCHEME = re.compile(r"^(javascript|vbscript|data):", re.I)
ID_PATTERN = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]*$")


def check_content(key, data):
    """Shape checks plus the values the public website needs to render and link content."""
    if not isinstance(data, dict):
        return ["data should be a group of fields."]
    errors = check_shape(DEFAULTS[key], data)

    if key in REQUIRED_ITEMS:
        field, title, extra = REQUIRED_ITEMS[key]
        items = data.get(field)
        if field not in data:
            errors.append(f"data.{field} is required.")
        elif isinstance(items, list):
            seen = set()
            for i, item in enumerate(items):
                path = f"data.{field}.{i}"
                if not isinstance(item, dict):
                    errors.append(f"{path} should be a group of fields.")
                    continue
                if key == "careers":
                    check_shape(JOB_TEMPLATE, item, path, errors)
                for name in ("id", title, *extra):
                    value = item.get(name)
                    if not isinstance(value, str) or not value.strip():
                        errors.append(f"{path}.{name} is required.")
                identity = item.get("id")
                if isinstance(identity, str) and identity.strip():
                    if not ID_PATTERN.fullmatch(identity):
                        errors.append(f"{path}.id may contain only letters, numbers, hyphens and underscores.")
                    if identity in seen:
                        errors.append(f"{path}.id \"{identity}\" is already used.")
                    seen.add(identity)

    if key == "legal" and isinstance(data.get("pages"), list):
        seen = set()
        for i, page in enumerate(data["pages"]):
            if isinstance(page, dict):
                identity = page.get("key")
                if identity not in ("privacy", "terms", "cookies"):
                    errors.append(f"data.pages.{i}.key should be privacy, terms or cookies.")
                elif identity in seen:
                    errors.append(f"data.pages.{i}.key \"{identity}\" is already used.")
                else:
                    seen.add(identity)

    if key == "site":
        email = data.get("email")
        if isinstance(email, str) and email.strip():
            try:
                validate_email(email)
            except DjangoValidationError:
                errors.append("data.email should be a valid email address.")

    def walk(value, path, name=""):
        if len(errors) > 20:
            return
        if isinstance(value, dict):
            for child, item in value.items():
                walk(item, f"{path}.{child}", child)
        elif isinstance(value, list):
            for i, item in enumerate(value):
                walk(item, f"{path}.{i}", name)
        elif isinstance(value, str):
            social = key == "site" and path.startswith("data.social.")
            if name in LINK_FIELDS or social:
                normalized = re.sub(r"[\x00-\x20\x7f]+", "", value)
                if UNSAFE_SCHEME.match(normalized):
                    errors.append(f"{path} contains an unsupported link.")

    walk(data, "data")
    return list(dict.fromkeys(errors))[:21]


def with_defaults(key, stored=None):
    """The stored section plus any top-level fields added to the site since it was saved."""
    default = DEFAULTS[key]
    if stored is None:
        data = default
    elif isinstance(default, dict):
        data = {**default, **stored} if isinstance(stored, dict) else default
    else:
        data = stored
    if not isinstance(data, dict):
        return data
    data = {**data, "visible": data["visible"] if isinstance(data.get("visible"), bool) else True}
    if key == "projects" and isinstance(data.get("items"), list):
        data["items"] = [
            {**item, "visible": item["visible"] if isinstance(item.get("visible"), bool) else True}
            if isinstance(item, dict) else item
            for item in data["items"]
        ]
    return data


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
