import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from .models import Booking, ServiceProvider

def get_content_based_recommendations(user_id, num_recommendations=5):
    """
    Generates content-based recommendations for a user based on their booking history.
    """
    user_bookings = Booking.objects.filter(user_id=user_id).select_related('provider')
    if not user_bookings.exists():
        return ServiceProvider.objects.none() # Return empty if no history

    user_profile = " ".join([booking.provider.service_type for booking in user_bookings])

    # Get all providers the user has NOT booked
    booked_provider_ids = user_bookings.values_list('provider_id', flat=True)
    candidate_providers = ServiceProvider.objects.exclude(id__in=booked_provider_ids)
    
    if not candidate_providers.exists():
        return ServiceProvider.objects.none() # Return empty if all providers have been booked

    # Create a list of service types for the candidate providers
    provider_services = [provider.service_type for provider in candidate_providers]
    
    # Use TF-IDF to vectorize the user profile and provider services
    vectorizer = TfidfVectorizer()
    
    # Create the full corpus to ensure consistent vector dimensions
    full_corpus = [user_profile] + provider_services
    tfidf_matrix = vectorizer.fit_transform(full_corpus)
    
    # Separate the user vector from the provider vectors
    user_vector = tfidf_matrix[0:1]
    provider_vectors = tfidf_matrix[1:]

    # Calculate cosine similarity between the user and all candidate providers
    similarities = cosine_similarity(user_vector, provider_vectors).flatten()

    # Get the indices of the top N most similar providers
    top_n_indices = similarities.argsort()[-num_recommendations:][::-1]

    # Get the provider objects for the top indices
    recommended_providers = [candidate_providers[i] for i in top_n_indices]

    return recommended_providers