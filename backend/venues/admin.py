from django.contrib import admin
from .models import Venue, VenueImage


class VenueImageInline(admin.TabularInline):
    model = VenueImage
    extra = 1


@admin.register(Venue)
class VenueAdmin(admin.ModelAdmin):
    list_display = ('title', 'city', 'category', 'status', 'rating', 'is_featured', 'created_at')
    list_filter = ('status', 'city', 'category', 'is_featured')
    search_fields = ('title', 'description')
    prepopulated_fields = {'slug': ('title',)}
    inlines = [VenueImageInline]
