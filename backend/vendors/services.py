from django.db import models
from .models import Vendor


def approve_vendor_listing(vendor_id):
    vendor = Vendor.objects.get(pk=vendor_id)
    vendor.status = Vendor.Status.PUBLISHED
    vendor.rejection_reason = ''
    vendor.save(update_fields=['status', 'rejection_reason', 'updated_at'])
    return vendor


def reject_vendor_listing(vendor_id, reason):
    vendor = Vendor.objects.get(pk=vendor_id)
    vendor.status = Vendor.Status.REJECTED
    vendor.rejection_reason = reason
    vendor.save(update_fields=['status', 'rejection_reason', 'updated_at'])
    return vendor


def increment_view_count(vendor_id):
    Vendor.objects.filter(pk=vendor_id).update(view_count=models.F('view_count') + 1)
