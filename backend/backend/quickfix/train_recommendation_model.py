import os
import django
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
import joblib
from geopy.distance import geodesic
import numpy as np
import warnings

# Suppress warnings for cleaner output
warnings.filterwarnings('ignore', category=UserWarning, module='geopy')

# --- Django Setup ---
# This allows the script to access your Django models
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'quickfix.settings')
django.setup()

from services.models import UserProfile, ServiceProvider, Booking, Favorite

# --- Helper Functions ---

def calculate_distance(user, provider):
    """Calculates geodesic distance in kilometers."""
    if user.latitude and user.longitude and provider.latitude and provider.longitude:
        user_loc = (user.latitude, user.longitude)
        provider_loc = (provider.latitude, provider.longitude)
        # Use a large number for providers with no location to penalize them
        return geodesic(user_loc, provider_loc).km
    return 1000  # Return a large distance if location is missing

def get_price_competitiveness(provider, avg_prices):
    """Calculates how a provider's price compares to the city average."""
    avg_price = avg_prices.get(provider.service_type, provider.price_per_hour)
    # Avoid division by zero
    if avg_price == 0:
        return 1.0 
    return float(provider.price_per_hour) / float(avg_price)

# --- Main Training Function ---

def train_recommendation_model():
    print("Starting model training process...")

    # 1. Fetch data from the database
    users = list(UserProfile.objects.all())
    providers = list(ServiceProvider.objects.all())
    bookings = list(Booking.objects.all())
    favorites = list(Favorite.objects.all())

    if not users or not providers:
        print("Not enough data. Need at least one user and one provider.")
        return

    print(f"Loaded {len(users)} users, {len(providers)} providers.")

    # Pre-calculate average prices per service type for efficiency
    provider_df = pd.DataFrame([p.__dict__ for p in providers])
    avg_prices = provider_df.groupby('service_type')['price_per_hour'].mean().to_dict()

    # 2. Feature Engineering: Create the training dataset
    training_data = []
    for user in users:
        user_bookings = [b for b in bookings if b.user_id == user.user_id]
        user_favorites = [f for f in favorites if f.user == user]

        booked_provider_ids = {b.provider_id for b in user_bookings}
        favorited_provider_ids = {f.provider_id for f in user_favorites}

        for provider in providers:
            match_score = 0
            if provider.id in booked_provider_ids:
                match_score = 3  # Highest score for a direct booking
            elif provider.id in favorited_provider_ids:
                match_score = 2  # Medium score for a favorite
            elif any(provider.service_type == b.provider.service_type for b in user_bookings):
                match_score = 1  # Low score for matching category of a past booking
            
            # --- Define the Input Features (X) ---
            features = {
                'distance_km': calculate_distance(user, provider),
                'provider_rating': provider.rating,
                'provider_total_bookings': provider.bookings.count(),
                'category_match': 1 if user.preferred_service_type == provider.service_type else 0,
                'price_competitiveness': get_price_competitiveness(provider, avg_prices),
                'match_score': match_score 
            }
            training_data.append(features)
    
    if not training_data:
        print("Could not generate any training data.")
        return

    df = pd.DataFrame(training_data)

    # Separate features and target
    X = df.drop('match_score', axis=1)
    y = df['match_score']
    
    print(f"Generated a training dataset with {len(df)} samples.")

    # 3. Model Training
    print("Training the Random Forest model...")
    # We use RandomForestRegressor because our score is a continuous-like value
    model = RandomForestRegressor(n_estimators=100, random_state=42, min_samples_leaf=1)
    model.fit(X, y)

    # 4. Save the Model
    model_filename = 'recommendation_model.joblib'
    joblib.dump(model, model_filename)
    print(f"Model trained and saved successfully as '{model_filename}'")

if __name__ == "__main__":
    train_recommendation_model()