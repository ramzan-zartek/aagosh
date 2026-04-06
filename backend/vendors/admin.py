from django.contrib import admin
from .models import Vendor, VendorImage


class VendorImageInline(admin.TabularInline):
    model = VendorImage
    extra = 1


@admin.register(Vendor)
class VendorAdmin(admin.ModelAdmin):
    list_display = ('title', 'city', 'category', 'status', 'rating', 'is_verified', 'is_featured', 'created_at')
    list_filter = ('status', 'city', 'category', 'is_verified', 'is_featured')
    search_fields = ('title', 'description')
    prepopulated_fields = {'slug': ('title',)}
    inlines = [VendorImageInline]
