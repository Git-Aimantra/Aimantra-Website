"""
Creates and configures the S3 bucket for uploads (safe to run again).

    python manage.py s3_setup                 # bucket name = aimantra-media-<aws account id>
    python manage.py s3_setup --bucket NAME   # or pick the name yourself

What it does:
  * creates the bucket in AWS_S3_REGION_NAME (if it doesn't exist yet)
  * lets the bucket have a public-read policy (turns off the account-wide "block public policy" guard for this bucket only)
  * makes every file readable by URL EXCEPT the private/ folder (CVs stay private, served by signed links)
  * adds CORS so the browser can load the images from the website
  * prints the .env lines to use
"""
import json

import boto3
from botocore.exceptions import ClientError
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Create and configure the S3 bucket used for uploads."

    def add_arguments(self, parser):
        parser.add_argument("--bucket", help="Bucket name (default: aimantra-media-<aws account id>)")
        parser.add_argument(
            "--origin",
            action="append",
            help="Website origin allowed by CORS (repeatable). Default: * (images are public anyway).",
        )

    def handle(self, *args, **opts):
        key, secret = settings.AWS_ACCESS_KEY_ID, settings.AWS_SECRET_ACCESS_KEY
        region = settings.AWS_S3_REGION_NAME
        if not key or not secret:
            raise CommandError("AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY are not set in server/.env")

        session = boto3.session.Session(aws_access_key_id=key, aws_secret_access_key=secret, region_name=region)
        try:
            account = session.client("sts").get_caller_identity()["Account"]
        except ClientError as e:
            raise CommandError(f"AWS rejected the access key: {e}")

        bucket = opts["bucket"] or settings.AWS_STORAGE_BUCKET_NAME or f"aimantra-media-{account}"
        s3 = session.client("s3")

        # 1. create
        try:
            s3.head_bucket(Bucket=bucket)
            self.stdout.write(f"Bucket {bucket} already exists.")
        except ClientError as e:
            if e.response["Error"]["Code"] not in ("404", "NoSuchBucket"):
                raise CommandError(f"Cannot use bucket {bucket}: {e}")
            args = {"Bucket": bucket}
            if region != "us-east-1":
                args["CreateBucketConfiguration"] = {"LocationConstraint": region}
            s3.create_bucket(**args)
            self.stdout.write(self.style.SUCCESS(f"Created bucket {bucket} in {region}."))

        # 2. public policy allowed, ACLs stay off (the bucket policy is the only thing that opens files)
        s3.put_public_access_block(
            Bucket=bucket,
            PublicAccessBlockConfiguration={
                "BlockPublicAcls": True,
                "IgnorePublicAcls": True,
                "BlockPublicPolicy": False,
                "RestrictPublicBuckets": False,
            },
        )

        # 3. public read for everything but private/
        # (S3 policies can't say "everything except a prefix", so list the public prefixes by exclusion via NotResource.)
        policy = {
            "Version": "2012-10-17",
            "Statement": [
                {
                    "Sid": "PublicReadExceptPrivate",
                    "Effect": "Allow",
                    "Principal": "*",
                    "Action": "s3:GetObject",
                    "Resource": f"arn:aws:s3:::{bucket}/*",
                },
                {
                    "Sid": "DenyPrivateFolderToPublic",
                    "Effect": "Deny",
                    "Principal": "*",
                    "Action": "s3:GetObject",
                    "Resource": f"arn:aws:s3:::{bucket}/private/*",
                    "Condition": {"StringNotEquals": {"aws:PrincipalAccount": account}},
                },
            ],
        }
        s3.put_bucket_policy(Bucket=bucket, Policy=json.dumps(policy))

        # 4. CORS
        origins = opts["origin"] or ["*"]
        s3.put_bucket_cors(
            Bucket=bucket,
            CORSConfiguration={
                "CORSRules": [
                    {
                        "AllowedMethods": ["GET", "HEAD"],
                        "AllowedOrigins": origins,
                        "AllowedHeaders": ["*"],
                        "MaxAgeSeconds": 3600,
                    }
                ]
            },
        )

        self.stdout.write(self.style.SUCCESS("Bucket is ready. Put these in server/.env (and in Vercel's environment):"))
        self.stdout.write(f"USE_S3=true\nAWS_STORAGE_BUCKET_NAME={bucket}\nAWS_S3_REGION_NAME={region}")
