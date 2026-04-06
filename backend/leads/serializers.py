from rest_framework import serializers
from .models import Lead


class LeadCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = ('venue', 'vendor', 'method', 'requirements', 'event_date', 'guest_count')

    def validate(self, data):
        if not data.get('venue') and not data.get('vendor'):
            raise serializers.ValidationError('Must specify either venue or vendor.')
        if data.get('venue') and data.get('vendor'):
            raise serializers.ValidationError('Cannot specify both venue and vendor.')
        if data.get('method') == Lead.Method.CONCIERGE and not data.get('requirements'):
            raise serializers.ValidationError('Requirements are required for concierge requests.')
        return data

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class LeadListSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.name', read_only=True)
    user_phone = serializers.CharField(source='user.phone', read_only=True)
    venue_title = serializers.CharField(source='venue.title', read_only=True, default=None)
    vendor_title = serializers.CharField(source='vendor.title', read_only=True, default=None)

    class Meta:
        model = Lead
        fields = (
            'id', 'user_name', 'user_phone', 'venue_title', 'vendor_title',
            'method', 'status', 'created_at',
        )


class LeadDetailSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.name', read_only=True)
    user_phone = serializers.CharField(source='user.phone', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True, default=None)
    venue_title = serializers.CharField(source='venue.title', read_only=True, default=None)
    vendor_title = serializers.CharField(source='vendor.title', read_only=True, default=None)

    class Meta:
        model = Lead
        fields = (
            'id', 'user_name', 'user_phone', 'user_email', 'venue_title', 'vendor_title',
            'method', 'status', 'requirements', 'event_date', 'guest_count', 'notes',
            'created_at', 'updated_at',
        )


class LeadAdminUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = ('status', 'notes')
