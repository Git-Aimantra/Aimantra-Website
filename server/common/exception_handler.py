"""Error responses: DRF's defaults, plus a logged 500 for anything unexpected."""
import logging

from rest_framework.response import Response
from rest_framework.views import exception_handler

log = logging.getLogger("aimantra")


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is None:
        log.exception("Unhandled error")
        return Response({"detail": "Something went wrong on our side."}, status=500)
    return response
