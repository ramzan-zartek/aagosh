from rest_framework import serializers
from .models import Vendor, VendorImage


class VendorImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = VendorImage
        fields = ('id', 'image', 'is_primary', 'order')


class VendorListSerializer(serializers.ModelSerializer):
    city_name = serializers.CharField(source='city.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    subcategory_name = serializers.CharField(source='subcategory.name', read_only=True, default=None)
    primary_image = serializers.SerializerMethodField()

    class Meta:
        model = Vendor
        fields = (
            'id', 'title', 'slug', 'city_name', 'category_name', 'subcategory_name',
            'budget_min', 'budget_max', 'rating', 'is_verified', 'is_featured', 'primary_image',
        )

    def get_primary_image(self, obj):
        img = obj.images.filter(is_primary=True).first()
        if img:
            return VendorImageSerializer(img).data
        img = obj.images.first()
        return VendorImageSerializer(img).data if img else None


class VendorDetailSerializer(serializers.ModelSerializer):
    images = VendorImageSerializer(many=True, read_only=True)
    city_name = serializers.CharField(source='city.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    subcategory_name = serializers.CharField(source='subcategory.name', read_only=True, default=None)
    contact = serializers.SerializerMethodField()

    class Meta:
        model = Vendor
        fields = (
            'id', 'title', 'slug', 'description', 'city_name', 'category_name',
            'subcategory_name', 'address', 'budget_min', 'budget_max',
            'services_offered', 'rating', 'is_verified', 'is_featured', 'images',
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


class VendorCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vendor
        fields = (
            'title', 'slug', 'description', 'category', 'subcategory', 'city',
            'address', 'phone', 'whatsapp', 'email', 'budget_min', 'budget_max',
            'services_offered',
        )

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['status'] = Vendor.Status.PENDING
        return super().create(validated_data)


class VendorAdminSerializer(serializers.ModelSerializer):
    images = VendorImageSerializer(many=True, read_only=True)

    class Meta:
        model = Vendor
        fields = '__all__'
        read_only_fields = ('user', 'view_count', 'created_at', 'updated_at')
