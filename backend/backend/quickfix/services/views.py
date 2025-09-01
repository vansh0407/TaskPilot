# views.py (Updated to add ProviderPortfolioList)
import threading
import matplotlib
from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework.authtoken.models import Token
from rest_framework import status
from .models import ServiceProvider, Booking, UserProfile, Favorite, Cart, ProviderAnalytics, Category, Subcategory, Review, Payment, Portfolio
from .serializers import (
    ServiceProviderSerializer, BookingSerializer, UserProfileSerializer, 
    FavoriteSerializer, UserSerializer, CartSerializer, ProviderAnalyticsSerializer,
    CategorySerializer, SubcategorySerializer, ReviewSerializer, PaymentSerializer, PortfolioSerializer
)
from .price_predictor import predict_price_linear  # <-- Change this line
from .recommendations import get_content_based_recommendations
from django.utils import timezone 
import logging
from .ml_recommender import predict_recommendations

from django.db.models import Count
from datetime import datetime
import holidays
from rest_framework.permissions import AllowAny
import io
import matplotlib.pyplot as plt
from django.http import HttpResponse
from rest_framework.decorators import api_view
from .models import ServiceProvider, Review, ProviderAnalytics
import pandas as pd
import numpy as np
import decimal
matplotlib.use('Agg')
logger = logging.getLogger(__name__)

# New view to update user location
class UserLocationUpdate(generics.UpdateAPIView):
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileSerializer
    lookup_field = 'user_id'

# New view for provider locations
class ProviderLocationsList(generics.ListAPIView):
    queryset = ServiceProvider.objects.all()
    serializer_class = ServiceProviderSerializer

@api_view(["GET"])
def provider_performance_chart(request, provider_id):
    logger.info(f"Running provider_performance_chart in thread: {threading.current_thread().name}")
    try:
        provider = ServiceProvider.objects.get(pk=provider_id)
    except ServiceProvider.DoesNotExist:
        return HttpResponse(status=404)

    # Collect data
    reviews = Review.objects.filter(provider=provider).order_by('created_at')
    analytics = ProviderAnalytics.objects.filter(provider=provider).first()

    fig, ax = plt.subplots(figsize=(12, 6))

    if reviews.exists() and analytics:
        df = pd.DataFrame({'date': [r.created_at for r in reviews], 'rating': [r.rating for r in reviews]})
        df['month'] = df['date'].dt.to_period('M')

        monthly_count = df.groupby('month').size().reset_index(name='count')
        monthly_avg = df.groupby('month')['rating'].mean().reset_index(name='avg_rating')
        monthly_count['month'] = monthly_count['month'].dt.to_timestamp()
        monthly_avg['month'] = monthly_avg['month'].dt.to_timestamp()

        merged_df = monthly_count.merge(monthly_avg, on='month', how='outer').fillna(0)
        months = merged_df['month']
        review_counts = merged_df['count']
        avg_ratings = merged_df['avg_rating']

        score = analytics.score if analytics else 0
        scores = [score] * len(months)

        bar_width = 0.25
        x = np.arange(len(months))

        ax.bar(x - bar_width, review_counts, bar_width, label='Number of Reviews', color='#2196F3', alpha=0.7)
        ax.bar(x, avg_ratings * 10, bar_width, label='Average Rating (x10)', color='#4CAF50', alpha=0.7)
        ax.bar(x + bar_width, scores, bar_width, label='Provider Score', color='#FF5722', alpha=0.7)

        ax.set_xlabel('Month', fontsize=12)
        ax.set_ylabel('Value', fontsize=12)
        ax.set_xticks(x)
        ax.set_xticklabels(months.dt.strftime('%Y-%m'), rotation=45)
        ax.set_title('Provider Performance Analysis Over Time', fontsize=14, pad=15)
        ax.grid(True, linestyle='--', alpha=0.7)

        ax.legend(loc='upper left')

        for i, v in enumerate(review_counts):
            ax.text(i - bar_width, v + 0.5, str(int(v)), ha='center', va='bottom', fontsize=10)
        for i, v in enumerate(avg_ratings):
            ax.text(i, v * 10 + 0.5, f'{v:.1f}', ha='center', va='bottom', fontsize=10)
        for i, v in enumerate(scores):
            ax.text(i + bar_width, v + 0.5, str(int(v)), ha='center', va='bottom', fontsize=10)

    else:
        ax.text(0.5, 0.5, 'No reviews or analytics data available', ha='center', va='center', fontsize=14)
        ax.set_axis_off()

    plt.tight_layout()

    buf = io.BytesIO()
    plt.savefig(buf, format='png', bbox_inches='tight', dpi=100)
    plt.close(fig)
    buf.seek(0)

    return HttpResponse(buf.getvalue(), content_type='image/png')

class ReviewListCreate(generics.ListCreateAPIView):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        provider_id = self.request.query_params.get('provider', None)
        if provider_id:
            return Review.objects.filter(provider__id=provider_id).order_by('-created_at')
        return Review.objects.none()

class CategoryList(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

class SubcategoryList(generics.ListAPIView):
    serializer_class = SubcategorySerializer

    def get_queryset(self):
        category_id = self.kwargs['category_id']
        return Subcategory.objects.filter(category_id=category_id)

class ProviderAnalyticsDetail(generics.RetrieveAPIView):
    queryset = ProviderAnalytics.objects.all()
    serializer_class = ProviderAnalyticsSerializer
    lookup_field = 'provider_id'

class ServiceProviderList(generics.ListAPIView):
    serializer_class = ServiceProviderSerializer

    def get_queryset(self):
        queryset = ServiceProvider.objects.all()
        service_type = self.request.query_params.get('service')
        location = self.request.query_params.get('location')
        date = self.request.query_params.get('date')
        
        if service_type:
            queryset = queryset.filter(service_type__icontains=service_type)
        if location:
            queryset = queryset.filter(city__icontains=location)
        
        return queryset

class ServiceProviderDetail(generics.RetrieveAPIView):
    queryset = ServiceProvider.objects.all()
    serializer_class = ServiceProviderSerializer

# New view for provider portfolios
class ProviderPortfolioList(generics.ListAPIView):
    serializer_class = PortfolioSerializer

    def get_queryset(self):
        provider_id = self.kwargs['provider_id']
        return Portfolio.objects.filter(provider_id=provider_id)

class BookingCreate(generics.ListCreateAPIView):
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer

    def get_queryset(self):
        user_id = self.request.query_params.get('user_id', None)
        if user_id is not None:
            return Booking.objects.filter(user_id=user_id).order_by('-booking_date')
        return Booking.objects.none()

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

class BookingDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer

class PastBookingsList(generics.ListAPIView):
    serializer_class = BookingSerializer

    def get_queryset(self):
        user_id = self.request.query_params.get('user_id', None)
        if user_id is not None:
            return Booking.objects.filter(user_id=user_id, booking_date__lt=timezone.now()).order_by('-booking_date')
        return Booking.objects.none()

class CartListCreate(generics.ListCreateAPIView):
    queryset = Cart.objects.all()
    serializer_class = CartSerializer

    def get_queryset(self):
        user_id = self.request.query_params.get('user_id', None)
        if user_id is not None:
            logger.info(f"Fetching cart items for user_id={user_id}")
            queryset = Cart.objects.filter(user_id=user_id).order_by('-created_at')
            logger.info(f"Found {queryset.count()} cart items: {[item.id for item in queryset]}")
            return queryset
        logger.warning("No user_id provided for cart fetch")
        return Cart.objects.none()

    def post(self, request, *args, **kwargs):
        logger.info(f"Received cart creation request: {request.data}")
        serializer = self.get_serializer(data=request.data)
        try:
            serializer.is_valid(raise_exception=True)
            cart_item = serializer.save()
            logger.info(f"Cart item created: id={cart_item.id}, provider_id={cart_item.provider_id}")
            return Response(self.get_serializer(cart_item).data, status=status.HTTP_201_CREATED)
        except serializers.ValidationError as e:
            logger.error(f"Validation error creating cart item: {str(e)}", exc_info=True)
            return Response({"error": e.detail}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            logger.error(f"Unexpected error creating cart item: {str(e)}", exc_info=True)
            return Response({"error": f"Failed to create cart item: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class CartDelete(APIView):
    def delete(self, request, cart_id, *args, **kwargs):
        try:
            cart_item = Cart.objects.get(id=cart_id)
            cart_item.delete()
            logger.info(f"Cart item {cart_id} deleted")
            return Response({"message": "Cart item removed successfully"}, status=status.HTTP_204_NO_CONTENT)
        except Cart.DoesNotExist:
            logger.warning(f"Cart item {cart_id} not found")
            return Response({"error": "Cart item not found"}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            logger.error(f"Error deleting cart item: {str(e)}", exc_info=True)
            return Response({"error": f"Error deleting cart item: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class CartConfirm(APIView):
    def post(self, request, *args, **kwargs):
        user_id = request.data.get('user_id')
        payment_method = request.data.get('payment_method')
        if not user_id or not payment_method:
            logger.warning("Missing user_id or payment_method for cart confirmation")
            return Response({"error": "User ID and payment method are required"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            cart_items = Cart.objects.filter(user_id=user_id)
            if not cart_items.exists():
                logger.warning(f"No cart items found for user_id={user_id}")
                return Response({"error": "No items in cart"}, status=status.HTTP_400_BAD_REQUEST)
            
            total_amount = sum(item.provider.price_per_hour for item in cart_items if item.provider)
            
            payment_status = 'Pending' if payment_method == 'After Service' else 'Success'
            payment = Payment.objects.create(
                user_id=user_id,
                amount=total_amount,
                payment_method=payment_method,
                status=payment_status
            )
            
            bookings = []
            for cart_item in cart_items:
                if not cart_item.provider:
                    logger.error(f"Cart item {cart_item.id} has no provider")
                    return Response({"error": f"Cart item {cart_item.id} is missing provider data"}, status=status.HTTP_400_BAD_REQUEST)
                booking_data = {
                    'provider': cart_item.provider.id,
                    'user_id': cart_item.user_id,
                    'user_name': cart_item.user_name,
                    'user_email': cart_item.user_email,
                    'booking_date': cart_item.booking_date,
                    'notes': cart_item.notes,
                    'status': 'Pending'
                }
                serializer = BookingSerializer(data=booking_data)
                serializer.is_valid(raise_exception=True)
                booking = serializer.save()
                bookings.append(serializer.data)
                payment.bookings.add(booking)
            
            cart_items.delete()
            logger.info(f"Cart confirmed for user_id={user_id}, created {len(bookings)} bookings with payment {payment.id}")
            return Response({
                "message": "Bookings confirmed successfully", 
                "bookings": bookings,
                "payment": PaymentSerializer(payment).data
            }, status=status.HTTP_201_CREATED)
        except Exception as e:
            logger.error(f"Error confirming cart: {str(e)}", exc_info=True)
            return Response({"error": f"Error confirming cart: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class UserProfileListCreate(generics.ListCreateAPIView):
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileSerializer

class UserProfileDetail(generics.RetrieveUpdateAPIView):
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileSerializer
    lookup_field = 'user_id'

class FavoriteListCreate(generics.ListCreateAPIView):
    queryset = Favorite.objects.all()
    serializer_class = FavoriteSerializer

    def get_queryset(self):
        user_id = self.request.query_params.get('user', None)
        if user_id:
            logger.info(f"Fetching favorites for user_id={user_id}")
            return Favorite.objects.filter(user__user_id=user_id)
        return super().get_queryset()
    
class FavoriteDelete(APIView):
    def delete(self, request, provider_id, *args, **kwargs):
        try:
            user_id = request.query_params.get('user')
            if not user_id:
                logger.error("No user_id provided in delete favorite request")
                return Response({"error": "User ID is required"}, status=status.HTTP_400_BAD_REQUEST)
            user = UserProfile.objects.get(user_id=user_id)
            favorite = Favorite.objects.filter(user=user, provider__id=provider_id).first()
            if not favorite:
                logger.warning(f"No favorite found for user_id={user_id}, provider_id={provider_id}")
                return Response({"error": "Favorite not found"}, status=status.HTTP_404_NOT_FOUND)
            favorite.delete()
            logger.info(f"Favorite deleted for user_id={user_id}, provider_id={provider_id}")
            return Response({"message": "Favorite removed successfully"}, status=status.HTTP_204_NO_CONTENT)
        except UserProfile.DoesNotExist:
            logger.error(f"UserProfile with user_id={user_id} not found")
            return Response({"error": f"User with user_id={user_id} not found"}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            logger.error(f"Error deleting favorite: {str(e)}", exc_info=True)
            return Response({"error": f"Error deleting favorite: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class RecommendProviders(APIView):
    def get(self, request):
        user_id = request.query_params.get('user_id', None)
        if not user_id:
            return Response({"error": "User ID is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user_profile = UserProfile.objects.get(user_id=user_id)
            candidate_providers = list(ServiceProvider.objects.all())

            if not candidate_providers:
                return Response([], status=status.HTTP_200_OK)

            # --- 1. GET SCORES FROM THE BATCH ML MODEL (No change here) ---
            recommended_providers = predict_recommendations(user_profile, candidate_providers)

            # --- 2. ADD THE REAL-TIME BOOST LAYER ---
            # Get user's recent favorites (e.g., in the last 15 minutes)
            recent_favorites = Favorite.objects.filter(
                user=user_profile, 
                # Django's timezone.now() is aware of timezones
                provider__in=[p.id for p in recommended_providers] # Check against current list
            ).order_by('-id')[:3] # Get the last 3 favorites

            # Create a set of recently favorited service types for quick lookup
            recent_favorited_types = {fav.provider.service_type for fav in recent_favorites}

            if recent_favorited_types:
                print(f"Applying real-time boost for types: {recent_favorited_types}")
                for provider in recommended_providers:
                    # If a provider's service type matches a recently favorited one, give it a big score boost!
                    if provider.service_type in recent_favorited_types:
                        # The boost value (e.g., 1.5) can be tuned
                        provider.recommendation_score += 1.5 
            
            # --- 3. RE-SORT THE LIST WITH THE NEW BOOSTED SCORES ---
            final_recommendations = sorted(
                recommended_providers, 
                key=lambda p: p.recommendation_score, 
                reverse=True
            )

            # Return the top 10 final recommendations
            top_recommendations = final_recommendations[:10]
            
            serializer = ServiceProviderSerializer(top_recommendations, many=True)
            return Response(serializer.data)

        except UserProfile.DoesNotExist:
            return Response({"error": "User profile not found."}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            logger.error(f"ML Recommendation engine error: {str(e)}", exc_info=True)
            return Response({"error": "An error occurred while generating recommendations."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class PricePredictionView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        service_type = request.data.get('service_type')
        city = request.data.get('city')
        rating = float(request.data.get('rating', 0.0))
        experience = int(request.data.get('experience', 1))

        if not all([service_type, city]):
            return Response({"error": "Missing required features: 'service_type' and 'city'."}, status=status.HTTP_400_BAD_REQUEST)

        # --- PREDICTION LOGIC (Unchanged) ---
        prediction_data = {
            'service_type': service_type,
            'city': city,
            'rating': rating,
            'experience': experience,
        }
        result = predict_price_linear(prediction_data)

        if "error" in result:
            return Response(result, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        predicted_price = result.get('predicted_price', 0)

        # --- FETCH PROVIDERS (Unchanged) ---
        providers = ServiceProvider.objects.filter(
            service_type__icontains=service_type,
            city__icontains=city
        )

        # --- NEW: SORT PROVIDERS BY PRICE PROXIMITY ---
        # Sort the list in Python based on the absolute difference from the predicted price
        # We use decimal.Decimal for accurate financial calculations
        sorted_providers = sorted(
            providers, 
            key=lambda p: abs(p.price_per_hour - decimal.Decimal(predicted_price))
        )
        # -----------------------------------------------

        # Serialize the *sorted* provider data
        provider_serializer = ServiceProviderSerializer(sorted_providers, many=True)

        response_data = {
            'predicted_price': predicted_price,
            'providers': provider_serializer.data
        }

        return Response(response_data, status=status.HTTP_200_OK)


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer

class LoginView(APIView):
    def post(self, request, *args, **kwargs):
        username = request.data.get('username')
        password = request.data.get('password')
        user = authenticate(username=username, password=password)
        if user:
            token, _ = Token.objects.get_or_create(user=user)
            UserProfile.objects.get_or_create(user_id=user.username)
            logger.info(f"User {username} logged in successfully")
            return Response({'token': token.key, 'user_id': user.username, 'username': user.username})
        logger.warning(f"Login failed for username: {username}")
        return Response({'error': 'Invalid Credentials'}, status=status.HTTP_400_BAD_REQUEST)