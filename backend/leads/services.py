from django.core.mail import send_mail
from django.conf import settings
from .models import Lead


def notify_vendor_of_lead(lead):
    """Send email to vendor when a user reveals their contact info."""
    target = lead.venue or lead.vendor
    if not target or not target.email:
        return

    subject = f'New lead from EZvenues - {lead.user.name or lead.user.phone}'
    message = (
        f'A person with phone number {lead.user.phone or "N/A"} '
        f'and name {lead.user.name or "N/A"} has enquired about '
        f'{target.title} via {lead.get_method_display()} '
        f'at {lead.created_at.strftime("%Y-%m-%d %H:%M:%S")}.\n\n'
        f'This lead is brought to you by EZvenues.'
    )

    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[target.email],
        fail_silently=True,
    )


def notify_admin_of_concierge(lead):
    """Send email to admin for concierge requests."""
    target = lead.venue or lead.vendor
    subject = f'New concierge request - {lead.user.name or lead.user.phone}'
    message = (
        f'User: {lead.user.name or "N/A"}\n'
        f'Phone: {lead.user.phone or "N/A"}\n'
        f'Target: {target.title if target else "N/A"}\n'
        f'Requirements: {lead.requirements}\n'
        f'Event Date: {lead.event_date or "Not specified"}\n'
        f'Guest Count: {lead.guest_count or "Not specified"}\n\n'
        f'Please follow up with matching venues/vendors.'
    )

    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[settings.DEFAULT_FROM_EMAIL],
        fail_silently=True,
    )
