import logging

from django.conf import settings
from django.core.mail import send_mail
from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_POST

from .data import (
    ARCHIVE_PROJECTS,
    EXPERIENCE_TIMELINE,
    FEATURED_PROJECTS,
    HIGHLIGHTS,
    PROFILE,
    SKILL_GROUPS,
)
from .forms import ContactForm

logger = logging.getLogger(__name__)


@ensure_csrf_cookie
def home(request):
    """Render the main portfolio page with structured profile and project data."""
    context = {
        "profile": PROFILE,
        "highlights": HIGHLIGHTS,
        "timeline": EXPERIENCE_TIMELINE,
        "skill_groups": SKILL_GROUPS,
        "featured_projects": FEATURED_PROJECTS,
        "archive_projects": ARCHIVE_PROJECTS,
    }
    return render(request, "portfolio/index.html", context)


@require_POST
def contact_submit(request):
    """Handle AJAX contact form submission and send notification + auto-reply."""
    form = ContactForm(request.POST)
    if not form.is_valid():
        return JsonResponse({"ok": False, "errors": form.errors}, status=400)

    name = form.cleaned_data["from_name"]
    email = form.cleaned_data["reply_to"]
    message = form.cleaned_data["message"]

    try:
        send_mail(
            subject=f"Portfolio Contact | {name}",
            message=f"From: {name} <{email}>\n\n{message}",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[PROFILE["email"]],
            fail_silently=False,
        )

        send_mail(
            subject="Thank you for contacting me!",
            message=(
                f"Hi {name},\n\n"
                "Thank you for reaching out through my portfolio site.\n"
                "I have received your message and will get back to you soon.\n\n"
                "Best regards,\nKowsalya S"
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
            fail_silently=False,
        )
    except Exception:
        logger.exception("Failed to send contact email")
        return JsonResponse(
            {"ok": False, "error": "Unable to send email right now. Please try WhatsApp or direct email."},
            status=500,
        )

    return JsonResponse({"ok": True})
