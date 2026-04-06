from django.db import models
from django.conf import settings


class Lead(models.Model):
    class Method(models.TextChoices):
        CALL = 'call', 'Call'
        WHATSAPP = 'whatsapp', 'WhatsApp'
        CONCIERGE = 'concierge', 'Concierge'

    class Status(models.TextChoices):
        NEW = 'new', 'New'
        IN_PROGRESS = 'in_progress', 'In Progress'
        CLOSED = 'closed', 'Closed'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='leads')
    venue = models.ForeignKey(
        'venues.Venue', on_delete=models.SET_NULL, null=True, blank=True, related_name='leads'
    )
    vendor = models.ForeignKey(
        'vendors.Vendor', on_delete=models.SET_NULL, null=True, blank=True, related_name='leads'
    )
    method = models.CharField(max_length=10, choices=Method.choices)
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.NEW)
    requirements = models.TextField(blank=True)
    event_date = models.DateField(null=True, blank=True)
    guest_count = models.PositiveIntegerField(null=True, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        target = self.venue or self.vendor
        return f'{self.user} → {target} ({self.get_method_display()})'

    def clean(self):
        from django.core.exceptions import ValidationError
        if not self.venue and not self.vendor:
            raise ValidationError('Lead must be linked to either a venue or a vendor.')
        if self.venue and self.vendor:
            raise ValidationError('Lead cannot be linked to both a venue and a vendor.')
