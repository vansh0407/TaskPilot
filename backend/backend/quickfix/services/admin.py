# backend/quickfix/services/admin.py
from django.contrib import admin
from django.utils.html import format_html
from .models import (
    ServiceProvider,
    Booking,
    UserProfile,
    Favorite,
    Cart,
    ProviderAnalytics,
    Category,
    Subcategory,
    Review,
    Payment,
    Portfolio
)

class SubcategoryInline(admin.TabularInline):
    """
    Inline admin for Subcategory to display under Category in the admin interface.
    """
    model = Subcategory
    extra = 1

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    """
    Admin configuration for Category model.
    """
    list_display = ('name', 'image_preview')
    search_fields = ('name',)
    inlines = [SubcategoryInline]
    list_per_page = 20

    def image_preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="max-width: 100px; max-height: 100px;" />', obj.image.url)
        return "No Image"
    image_preview.short_description = 'Image Preview'

@admin.register(Subcategory)
class SubcategoryAdmin(admin.ModelAdmin):
    """
    Admin configuration for Subcategory model.
    """
    list_display = ('name', 'category', 'image_preview')
    list_filter = ('category',)
    search_fields = ('name', 'category__name')
    list_per_page = 20

    def image_preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="max-width: 100px; max-height: 100px;" />', obj.image.url)
        return "No Image"
    image_preview.short_description = 'Image Preview'

@admin.register(ServiceProvider)
class ServiceProviderAdmin(admin.ModelAdmin):
    """
    Admin configuration for ServiceProvider model.
    """
    list_display = ('name', 'service_type', 'subcategory', 'rating', 'price_per_hour', 'city', 'experience', 'avatar_preview')
    list_filter = ('service_type', 'city', 'subcategory', 'rating')
    search_fields = ('name', 'service_type', 'city', 'experience')
    list_per_page = 20

    def avatar_preview(self, obj):
        if obj.avatar:
            return format_html('<img src="{}" style="max-width: 100px; max-height: 100px;" />', obj.avatar.url)
        return "No Avatar"
    avatar_preview.short_description = 'Avatar Preview'

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    """
    Admin configuration for Review model.
    """
    list_display = ('provider', 'user', 'rating', 'created_at', 'comment')
    list_filter = ('provider', 'rating', 'created_at')
    search_fields = ('provider__name', 'user__user_id', 'comment')
    list_per_page = 20

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    """
    Admin configuration for Booking model.
    """
    list_display = ('provider', 'user_name', 'user_email', 'booking_date', 'status')
    list_filter = ('status', 'booking_date', 'provider')
    search_fields = ('provider__name', 'user_name', 'user_email')
    list_per_page = 20

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    """
    Admin configuration for UserProfile model.
    """
    list_display = ('user_id', 'city', 'preferred_service_type', 'phone', 'max_budget')
    list_filter = ('city', 'preferred_service_type')
    search_fields = ('user_id', 'city', 'phone')
    list_per_page = 20

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    """
    Admin configuration for Payment model.
    """
    list_display = ('id', 'user_id', 'amount', 'payment_method', 'status', 'payment_date')
    list_filter = ('payment_method', 'status', 'payment_date')
    search_fields = ('user_id', 'payment_method')
    filter_horizontal = ('bookings',)
    readonly_fields = ('payment_date',)
    list_per_page = 20

@admin.register(Portfolio)
class PortfolioAdmin(admin.ModelAdmin):
    """
    Admin configuration for Portfolio model.
    """
    list_display = ('title', 'provider', 'image_preview', 'description')
    list_filter = ('provider',)
    search_fields = ('title', 'provider__name', 'description')
    list_per_page = 20
    readonly_fields = ('image_preview',)

    def image_preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="max-width: 100px; max-height: 100px;" />', obj.image.url)
        return "No Image"
    image_preview.short_description = 'Image Preview'

@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    """
    Admin configuration for Favorite model.
    """
    list_display = ('user', 'provider')
    list_filter = ('user', 'provider')
    search_fields = ('user__user_id', 'provider__name')
    list_per_page = 20

@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    """
    Admin configuration for Cart model.
    """
    list_display = ('user_id', 'provider', 'user_name', 'booking_date', 'created_at')
    list_filter = ('provider', 'created_at')
    search_fields = ('user_id', 'provider__name', 'user_name')
    list_per_page = 20

@admin.register(ProviderAnalytics)
class ProviderAnalyticsAdmin(admin.ModelAdmin):
    """
    Admin configuration for ProviderAnalytics model.
    """
    list_display = ('provider', 'score', 'total_bookings', 'completion_rate')
    list_filter = ('provider',)
    search_fields = ('provider__name',)
    list_per_page = 20