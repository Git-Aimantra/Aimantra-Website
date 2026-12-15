"""Per-IP request limits (counted in Django's cache) that answer 429 with a friendly message."""
from rest_framework.throttling import SimpleRateThrottle


class WindowThrottle(SimpleRateThrottle):
    """At most "limit" requests per "minutes" for each client IP."""

    rate = "custom"  # unused: parse_rate returns the limit below
    limit = 0
    minutes = 0
    message = ""

    def parse_rate(self, rate):
        return self.limit, self.minutes * 60

    def get_cache_key(self, request, view):
        return f"throttle_{type(self).__name__}_{self.get_ident(request)}"


class ContactThrottle(WindowThrottle):
    limit, minutes = 8, 10
    message = "Too many inquiries from this connection. Please wait a little and try again."


class CareersThrottle(WindowThrottle):
    limit, minutes = 5, 10
    message = "Too many attempts from this connection. Please wait a little and try again."


class LoginThrottle(WindowThrottle):
    """Counts failed sign-ins only: call record_failure() after a wrong password."""

    limit, minutes = 10, 15
    message = "Too many sign-in attempts. Try again in 15 minutes."

    def throttle_success(self):
        return True

    def record_failure(self):
        self.history.insert(0, self.now)
        self.cache.set(self.key, self.history, self.duration)
