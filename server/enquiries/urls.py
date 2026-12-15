from django.urls import path

from enquiries.views import Contact, EnquiryDetail, Enquiries

urlpatterns = [
    path("contact", Contact.as_view()),
    path("admin/enquiries", Enquiries.as_view()),
    path("admin/enquiries/<int:id>", EnquiryDetail.as_view()),
]
