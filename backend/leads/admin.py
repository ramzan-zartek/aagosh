from django.contrib import admin
from .models import Lead


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ('user', 'venue', 'vendor', 'method', 'status', 'created_at')
    list_filter = ('method', 'status', 'created_at')
    search_fields = ('user__name', 'user__phone')
    readonly_fields = ('user', 'venue', 'vendor', 'method', 'requirements', 'created_at')
