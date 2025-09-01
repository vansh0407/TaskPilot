# your_app_name/models.py
from django.db import models


class Category(models.Model):
    """
    Represents a service category (e.g., Cleaning, Plumbing).
    """
    name = models.CharField(max_length=100)
    image = models.ImageField(upload_to='categories/', null=True, blank=True)

    class Meta:
        verbose_name_plural = "Categories"

    def __str__(self):
        return self.name


class Subcategory(models.Model):
    """
    Represents a subcategory under a category (e.g., Deep Cleaning under Cleaning).
    """
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='subcategories')
    name = models.CharField(max_length=100)
    image = models.ImageField(upload_to='subcategories/', null=True, blank=True)

    class Meta:
        verbose_name_plural = "Subcategories"

    def __str__(self):
        return self.name


class ServiceProvider(models.Model):
    """
    Represents a service provider with details like name, service type, and portfolio.
    """
    name = models.CharField(max_length=100)
    service_type = models.CharField(max_length=100)
    subcategory = models.ForeignKey(Subcategory, on_delete=models.SET_NULL, null=True, blank=True, related_name='providers')
    rating = models.FloatField(default=0.0)
    price_per_hour = models.DecimalField(max_digits=6, decimal_places=2)
    latitude = models.FloatField()
    longitude = models.FloatField()
    availability = models.CharField(max_length=100, blank=True)
    contact = models.CharField(max_length=100, blank=True)
    city = models.CharField(max_length=100, default="Unknown", blank=True)
    experience = models.CharField(max_length=100, blank=True)
    description = models.TextField(blank=True)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)

    def __str__(self):
        return self.name


class UserProfile(models.Model):
    """
    Stores user profile information, including preferences and contact details.
    """
    user_id = models.CharField(max_length=100, unique=True)
    preferred_service_type = models.CharField(max_length=100, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, default="Unknown", blank=True)  # Fixed: Added default
    zip_code = models.CharField(max_length=10, blank=True)
    max_budget = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    preferred_availability = models.CharField(max_length=100, blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)

    def __str__(self):
        return self.user_id


class Booking(models.Model):
    """
    Represents a booking made by a user for a service provider.
    """
    provider = models.ForeignKey(ServiceProvider, on_delete=models.CASCADE, related_name='bookings')
    user_id = models.CharField(max_length=100)
    user_name = models.CharField(max_length=100)
    user_email = models.EmailField()
    booking_date = models.DateTimeField()
    status = models.CharField(max_length=100, default='Pending')
    notes = models.TextField(blank=True)

    def __str__(self):
        return f"Booking for {self.provider.name} by {self.user_name}"


class Favorite(models.Model):
    """
    Stores a user's favorite service providers.
    """
    user = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='favorites')
    provider = models.ForeignKey(ServiceProvider, on_delete=models.CASCADE, related_name='favorited_by')

    class Meta:
        unique_together = ('user', 'provider')

    def __str__(self):
        return f"{self.user.user_id} favorites {self.provider.name}"


class Cart(models.Model):
    """
    Represents a cart item for a user planning to book a service.
    """
    user_id = models.CharField(max_length=100)
    provider = models.ForeignKey(ServiceProvider, on_delete=models.CASCADE, related_name='cart_items')
    user_name = models.CharField(max_length=100)
    user_email = models.EmailField()
    booking_date = models.DateTimeField()
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Cart item for {self.provider.name} by {self.user_id}"


class ProviderAnalytics(models.Model):
    """
    Stores analytics data for a service provider (e.g., score, bookings).
    """
    provider = models.OneToOneField(ServiceProvider, on_delete=models.CASCADE, related_name='analytics')
    score = models.FloatField(default=0.0)
    total_bookings = models.IntegerField(default=0)
    completion_rate = models.FloatField(default=0.0)

    def __str__(self):
        return f"Analytics for {self.provider.name}"


class Review(models.Model):
    """
    Represents a user review for a service provider.
    """
    provider = models.ForeignKey(ServiceProvider, on_delete=models.CASCADE, related_name='reviews')
    user = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='reviews')
    rating = models.IntegerField()
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Review for {self.provider.name} by {self.user.user_id}"


class Payment(models.Model):
    """
    Stores payment details for bookings.
    """
    user_id = models.CharField(max_length=100)
    amount = models.DecimalField(max_digits=6, decimal_places=2)
    payment_method = models.CharField(max_length=100)
    status = models.CharField(max_length=100)
    payment_date = models.DateTimeField(auto_now_add=True)
    bookings = models.ManyToManyField(Booking, related_name='payments')

    def __str__(self):
        return f"Payment {self.id} by {self.user_id}"


class Portfolio(models.Model):
    """
    Stores portfolio items for a service provider, including images.
    """
    provider = models.ForeignKey(ServiceProvider, on_delete=models.CASCADE, related_name='portfolios')
    title = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to='portfolios/', null=True, blank=True)

    def __str__(self):
        return f"{self.title} ({self.provider.name})"