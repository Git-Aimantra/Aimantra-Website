def body(request):
    """The JSON request body as a dict (an empty dict when the client sent something else)."""
    return request.data if isinstance(request.data, dict) else {}


def flatten_errors(errors, prefix=""):
    """{"autoReply": {"subject": [...]}} -> {"autoReply.subject": [...]} (the keys the admin forms look up)."""
    flat = {}
    for key, value in errors.items():
        path = f"{prefix}.{key}" if prefix else key
        if isinstance(value, dict):
            flat.update(flatten_errors(value, path))
        else:
            flat[path] = value
    return flat
