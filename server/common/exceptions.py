from rest_framework.exceptions import APIException


class ApiError(APIException):
    """An error answered as {"detail": message} with the given HTTP status."""

    def __init__(self, status_code, detail):
        super().__init__(detail)
        self.status_code = status_code
