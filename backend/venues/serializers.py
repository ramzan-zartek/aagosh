from rest_framework import serializers
from .models import Venue, VenueImage


class VenueImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = VenueImage
        fields = ('id', 'image', 'is_primary', 'order')


class VenueListSerializer(serializers.ModelSerializer):
    city_name = serializers.CharField(source='city.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    subcategory_name = serializers.CharField(source='subcategory.name', read_only=True, default=None)
    primary_image = serializers.SerializerMethodField()

    class Meta:
        model = Venue
        fields = (
            'id', 'title', 'slug', 'city_name', 'category_name', 'subcategory_name',
            'budget_min', 'budget_max', 'capacity', 'rating', 'is_featured', 'primary_image',
        )

    def get_primary_image(self, obj):
        img = obj.images.filter(is_primary=True).first()
        if img:
            return VenueImageSerializer(img).data
        img = obj.images.first()
        return VenueImageSerializer(img).data if img else None


class VenueDetailSerializer(serializers.ModelSerializer):
    images = VenueImageSerializer(many=True, read_only=True)
    city_name = serializers.CharField(source='city.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    subcategory_name = serializers.CharField(source='subcategory.name', read_only=True, default=None)
    contact = serializers.SerializerMethodField()

    class Meta:
        model = Venue
        fields = (
            'id', 'title', 'slug', 'description', 'city_name', 'category_name',
            'subcategory_name', 'address', 'budget_min', 'budget_max', 'capacity',
            'rooms_available', 'amenities', 'rating', 'is_featured', 'images',
            'contact', 'view_count', 'created_at',
        )

    def get_contact(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return {
                'phone': obj.phone,
                'whatsapp': obj.whatsapp,
                'email': obj.email,
            }
        return None


class VenueCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Venue
        fields = (
            'title', 'slug', 'description', 'category', 'subcategory', 'city',
            'address', 'phone', 'whatsapp', 'email', 'budget_min', 'budget_max',
            'capacity', 'rooms_available', 'amenities',
        )

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['status'] = Venue.Status.PENDING
        return super().create(validated_data)


class VenueAdminSerializer(serializers.ModelSerializer):
    images = VenueImageSerializer(many=True, read_only=True)

    class Meta:
        model = Venue
        fields = '__all__'
        read_only_fields = ('user', 'view_count', 'created_at', 'updated_at')
