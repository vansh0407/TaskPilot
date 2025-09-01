import os
import joblib
import pandas as pd
from django.conf import settings
from .models import ServiceProvider
from geopy.distance import geodesic

# --- Load the Model ---
# This happens once when the server starts
MODEL_PATH = os.path.join(settings.BASE_DIR, 'recommendation_model.joblib')
try:
    model = joblib.load(MODEL_PATH)
    print("Recommendation model loaded successfully.")
except FileNotFoundError:
    print("ERROR: recommendation_model.joblib not found. Please run the training script.")
    model = None

# --- Helper Functions (mirrors the training script) ---
def calculate_distance(user, provider):
    if user.latitude and user.longitude and provider.latitude and provider.longitude:
        user_loc = (user.latitude, user.longitude)
        provider_loc = (provider.latitude, provider.longitude)
        return geodesic(user_loc, provider_loc).km
    return 1000

def get_price_competitiveness(provider, avg_prices):
    avg_price = avg_prices.get(provider.service_type, provider.price_per_hour)
    if avg_price == 0:
        return 1.0
    return float(provider.price_per_hour) / float(avg_price)

# --- Main Prediction Function ---
def predict_recommendations(user, candidate_providers):
    if not model:
        # Fallback: if model isn't loaded, return a simple list sorted by rating
        return sorted(candidate_providers, key=lambda p: p.rating, reverse=True)

    print(f"Generating ML-based recommendations for user: {user.user_id}")

    # Pre-calculate average prices for efficiency
    all_providers_df = pd.DataFrame(list(ServiceProvider.objects.all().values()))
    avg_prices = all_providers_df.groupby('service_type')['price_per_hour'].mean().to_dict()

    # Create feature vectors for each candidate provider
    feature_list = []
    for provider in candidate_providers:
        features = {
            'distance_km': calculate_distance(user, provider),
            'provider_rating': provider.rating,
            'provider_total_bookings': provider.bookings.count(),
            'category_match': 1 if user.preferred_service_type == provider.service_type else 0,
            'price_competitiveness': get_price_competitiveness(provider, avg_prices),
        }
        feature_list.append(features)
    
    if not feature_list:
        return []

    # Convert to DataFrame in the correct order
    features_df = pd.DataFrame(feature_list)
    feature_columns = ['distance_km', 'provider_rating', 'provider_total_bookings', 'category_match', 'price_competitiveness']
    features_df = features_df[feature_columns]

    # Use the model to predict a score for each provider
    scores = model.predict(features_df)

    # Attach the predicted score to each provider object
    for provider, score in zip(candidate_providers, scores):
        provider.recommendation_score = score
    
    # Sort the providers by their new score in descending order
    sorted_providers = sorted(candidate_providers, key=lambda p: p.recommendation_score, reverse=True)

    return sorted_providers