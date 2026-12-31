import zipfile

from django.conf import settings
from rest_framework import serializers

from careers.models import JobApplication

CV_EXTENSIONS = ("pdf", "doc", "docx")
CV_TYPES = ("application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document")
MAX_CV_BYTES = 5 * 1024 * 1024
NO_CV = "Please attach your CV (PDF, DOC or DOCX)."
NO_CONSENT = "Please confirm we may store your details."


class ApplySerializer(serializers.Serializer):
    full_name = serializers.CharField(
        max_length=120, error_messages={"required": "Please enter your name.", "blank": "Please enter your name."}
    )
    email = serializers.EmailField(
        max_length=200,
        error_messages={
            "required": "Please enter a valid email address.",
            "blank": "Please enter a valid email address.",
            "invalid": "Please enter a valid email address.",
        },
    )
    phone = serializers.CharField(
        min_length=6,
        max_length=40,
        error_messages={"required": "Please enter a phone number.", "blank": "Please enter a phone number.", "min_length": "Please enter a phone number."},
    )
    position = serializers.CharField(max_length=200, required=False, allow_blank=True, default="")
    experience = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")
    portfolio_url = serializers.CharField(max_length=500, required=False, allow_blank=True, default="")
    introduction = serializers.CharField(max_length=5000, required=False, allow_blank=True, default="")
    consent = serializers.CharField(error_messages={"required": NO_CONSENT, "blank": NO_CONSENT})
    website = serializers.CharField(required=False, allow_blank=True)  # honeypot: real visitors leave it empty
    resume = serializers.FileField(error_messages={"required": NO_CV, "invalid": NO_CV, "empty": NO_CV})

    def validate_consent(self, value):
        if value != "true":
            raise serializers.ValidationError(NO_CONSENT)
        return value

    def validate_resume(self, file):
        extension = file.name.rsplit(".", 1)[-1].lower()
        if file.content_type not in CV_TYPES and extension not in CV_EXTENSIONS:
            raise serializers.ValidationError("Please upload a PDF, DOC or DOCX file.")
        if file.size > min(settings.MAX_UPLOAD_BYTES, MAX_CV_BYTES):
            raise serializers.ValidationError("File is too large.")
        detected = None
        try:
            file.seek(0)
            head = file.read(8)
            file.seek(0)
            if head.startswith(b"%PDF-"):
                detected = "pdf"
            elif head == b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1":
                detected = "doc"
            elif head.startswith(b"PK\x03\x04"):
                with zipfile.ZipFile(file) as archive:
                    names = set(archive.namelist())
                    if "[Content_Types].xml" in names and "word/document.xml" in names:
                        detected = "docx"
        except (zipfile.BadZipFile, OSError, ValueError):
            detected = None
        finally:
            file.seek(0)
        if not detected or (extension in CV_EXTENSIONS and extension != detected):
            raise serializers.ValidationError("The file content doesn't match a PDF, DOC or DOCX file.")
        return file


class ApplicationSerializer(serializers.ModelSerializer):
    fullName = serializers.ReadOnlyField(source="full_name")
    portfolioUrl = serializers.ReadOnlyField(source="portfolio_url")
    resumeKey = serializers.ReadOnlyField(source="resume_key")
    resumeName = serializers.ReadOnlyField(source="resume_name")
    resumeUrl = serializers.ReadOnlyField(source="resume_url")
    createdAt = serializers.ReadOnlyField(source="created_at")

    class Meta:
        model = JobApplication
        fields = [
            "id", "fullName", "email", "phone", "position", "experience", "portfolioUrl", "introduction",
            "consent", "resumeKey", "resumeName", "resumeUrl", "status", "createdAt",
        ]
