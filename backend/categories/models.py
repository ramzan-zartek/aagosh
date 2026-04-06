from django.db import models


class Category(models.Model):
    class Type(models.TextChoices):
        VENUE = 'venue', 'Venue'
        VENDOR = 'vendor', 'Vendor'

    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255)
    type = models.CharField(max_length=10, choices=Type.choices)
    icon = models.ImageField(upload_to='categories/icons/', blank=True)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', 'name']
        verbose_name_plural = 'categories'
        constraints = [
            models.UniqueConstraint(fields=['slug', 'type'], name='unique_category_slug_type'),
        ]

    def __str__(self):
        return f'{self.name} ({self.get_type_display()})'


class SubCategory(models.Model):
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='subcategories')
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', 'name']
        verbose_name_plural = 'subcategories'
        constraints = [
            models.UniqueConstraint(fields=['slug', 'category'], name='unique_subcategory_slug_category'),
        ]

    def __str__(self):
        return f'{self.category.name} > {self.name}'
