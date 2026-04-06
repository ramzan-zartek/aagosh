from django.db import models
from .models import Venue


def approve_venue(venue_id):
    venue = Venue.objects.get(pk=venue_id)
    venue.status = Venue.Status.PUBLISHED
    venue.rejection_reason = ''
    venue.save(update_fields=['status', 'rejection_reason', 'updated_at'])
    return venue


def reject_venue(venue_id, reason):
    venue = Venue.objects.get(pk=venue_id)
    venue.status = Venue.Status.REJECTED
    venue.rejection_reason = reason
    venue.save(update_fields=['status', 'rejection_reason', 'updated_at'])
    return venue


def increment_view_count(venue_id):
    Venue.objects.filter(pk=venue_id).update(view_count=models.F('view_count') + 1)
