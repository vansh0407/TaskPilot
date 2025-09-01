# backend/quickfix/services/serializers.py
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import (
    ProviderAnalytics,
    ServiceProvider,
    Booking,
    UserProfile,
    Favorite,
    Cart,
    Category,
    Subcategory,
    Payment,
    Review,
    Portfolio
)
import logging

logger = logging.getLogger(__name__)

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ['user_id', 'preferred_service_type', 'phone', 'address', 'city', 'zip_code', 'max_budget', 'preferred_availability', 'latitude', 'longitude']
        read_only_fields = ['user_id']

class ReviewSerializer(serializers.ModelSerializer):
    user_id = serializers.CharField(write_only=True)
    user = UserProfileSerializer(read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'provider', 'user', 'user_id', 'rating', 'comment', 'created_at']
        read_only_fields = ['id', 'created_at', 'user']

    def create(self, validated_data):
        user_id = validated_data.pop('user_id')
        try:
            user = UserProfile.objects.get(user_id=user_id)
        except UserProfile.DoesNotExist:
            raise serializers.ValidationError({"error": f"User with user_id={user_id} not found"})
        return Review.objects.create(user=user, **validated_data)

class SubcategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Subcategory
        fields = ['id', 'name', 'image']

class CategorySerializer(serializers.ModelSerializer):
    subcategories = SubcategorySerializer(many=True, read_only=True)

    class Meta:
        model = Category
        fields = ['id', 'name', 'image', 'subcategories']

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'password']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            password=validated_data['password']
        )
        return user

class PortfolioSerializer(serializers.ModelSerializer):
    def to_representation(self, instance):
        """
        Log image access to debug potential tkinter issues.
        """
        logger.info(f"Serializing portfolio {instance.id}, image: {instance.image.url if instance.image else 'None'}")
        try:
            data = super().to_representation(instance)
            return data
        except Exception as e:
            logger.error(f"Error serializing portfolio {instance.id}: {str(e)}", exc_info=True)
            raise serializers.ValidationError({"error": f"Failed to serialize portfolio: {str(e)}"})

    class Meta:
        model = Portfolio
        fields = ['id', 'title', 'description', 'image']

class ServiceProviderSerializer(serializers.ModelSerializer):
    subcategory = SubcategorySerializer(read_only=True)
    portfolios = PortfolioSerializer(many=True, read_only=True)

    class Meta:
        model = ServiceProvider
        fields = ['id', 'name', 'service_type', 'subcategory', 'rating', 'price_per_hour',
                  'latitude', 'longitude', 'availability', 'contact', 'city',
                  'experience', 'description', 'avatar', 'portfolios']

class BookingSerializer(serializers.ModelSerializer):
    provider_details = ServiceProviderSerializer(source='provider', read_only=True)
    price_per_hour = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = '__all__'

    def get_price_per_hour(self, obj):
        return obj.provider.price_per_hour
class CartSerializer(serializers.ModelSerializer):
    provider = ServiceProviderSerializer(read_only=True)
    provider_id = serializers.IntegerField(write_only=True)

    class Meta:
        model = Cart
        fields = ['id', 'user_id', 'provider', 'provider_id', 'user_name', 'user_email', 'booking_date', 'notes', 'created_at']
        read_only_fields = ['provider', 'created_at']

    def validate(self, data):
        logger.info(f"Validating cart data: {data}")
        required_fields = ['user_id', 'provider_id', 'user_name', 'user_email', 'booking_date']
        for field in required_fields:
            if not data.get(field):
                logger.error(f"Missing required field: {field}")
                raise serializers.ValidationError({"error": f"{field} is required"})
        return data

    def validate_provider_id(self, value):
        try:
            provider = ServiceProvider.objects.get(id=value)
            logger.info(f"Validated provider_id={value}, found provider: {provider.name}")
        except ServiceProvider.DoesNotExist:
            logger.error(f"Provider with id={value} not found")
            raise serializers.ValidationError({"error": f"Provider with id={value} not found"})
        return value

    def create(self, validated_data):
        provider_id = validated_data.pop('provider_id')
        try:
            provider = ServiceProvider.objects.get(id=provider_id)
            logger.info(f"Creating cart item with provider_id={provider_id}, provider: {provider.name}")
        except ServiceProvider.DoesNotExist:
            logger.error(f"Provider with id={provider_id} not found during cart creation")
            raise serializers.ValidationError({"error": f"Provider with id={provider_id} not found"})
        cart_item = Cart.objects.create(provider=provider, **validated_data)
        logger.info(f"Cart item created: id={cart_item.id}, provider_id={provider_id}, user_id={validated_data.get('user_id')}")
        return cart_item

class ProviderAnalyticsSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProviderAnalytics
        fields = ['provider_id', 'score', 'total_bookings', 'completion_rate']

class FavoriteSerializer(serializers.ModelSerializer):
    user_id = serializers.CharField(write_only=True)
    provider_id = serializers.IntegerField(write_only=True)
    provider = ServiceProviderSerializer(read_only=True)
    user = UserProfileSerializer(read_only=True)

    class Meta:
        model = Favorite
        fields = ['id', 'user', 'provider', 'user_id', 'provider_id']
        read_only_fields = ['user', 'provider']

    def create(self, validated_data):
        user_id = validated_data.pop('user_id')
        provider_id = validated_data.pop('provider_id')

        try:
            user_profile = UserProfile.objects.get(user_id=user_id)
        except UserProfile.DoesNotExist:
            raise serializers.ValidationError({"error": f"User with user_id={user_id} not found"})

        try:
            provider = ServiceProvider.objects.get(id=provider_id)
        except ServiceProvider.DoesNotExist:
            raise serializers.ValidationError({"error": f"Provider with id={provider_id} not found"})

        favorite = Favorite.objects.create(user=user_profile, provider=provider, **validated_data)
        return favorite

class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'
        read_only_fields = ['payment_date', 'status']