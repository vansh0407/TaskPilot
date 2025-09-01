# # ai_recommendation.py (new file)
# import requests
# from datetime import datetime, timedelta
# import random  # For simulation; replace with real ML in production
# from django.conf import settings
# import logging
# from .models import Booking, ServiceHistory, UserProfile

# logger = logging.getLogger(__name__)

# OPENWEATHER_API_KEY = settings.OPENWEATHER_API_KEY  # Add to settings.py: OPENWEATHER_API_KEY = 'your_key'

# def fetch_pollution(city):
#     try:
#         url = f"http://api.openweathermap.org/data/2.5/air_pollution?lat=0&lon=0&appid={OPENWEATHER_API_KEY}"  # Use actual lat/lon for city
#         # For real: Get lat/lon from city
#         response = requests.get(url)
#         if response.status_code == 200:
#             aqi = response.json()['list'][0]['main']['aqi']
#             return aqi  # 1=Good, 5=Very Poor
#         return 3  # Default medium
#     except Exception as e:
#         logger.error(f"Error fetching pollution: {str(e)}")
#         return 3  # Default

# def recommend_services(user, history, pollution, season):
#     services = []
#     base_services = ["Cleaning", "Plumbing", "Electrical"]
    
#     # Rule-based + ML hybrid (simulate ML with rules for now)
#     if pollution > 3:
#         services.append({"service": "Cleaning", "reason": "High pollution"})
#     if user.has_kids or user.has_pets:
#         services.append({"service": "Deep Cleaning", "reason": "Kids/Pets"})
#     if season == "summer":
#         services.append({"service": "AC Service", "reason": "Seasonal"})
    
#     # From history
#     if history:
#         most_common = max(set(h.service_type for h in history), key=lambda x: [h.service_type for h in history].count(x))
#         services.append({"service": most_common, "reason": "Past usage"})
    
#     return services[:3]  # Limit to top 3

# def intelligent_schedule(user, pollution):
#     frequency = "monthly"
#     if pollution > 4 or user.house_size == "large" or user.has_kids:
#         frequency = "weekly"
#     elif pollution > 2:
#         frequency = "biweekly"
#     return frequency

# def optimize_cost(services, budget):
#     # Simulate bundling: Reduce cost by 20% if bundled
#     base_cost = sum(random.uniform(50, 200) for _ in services)  # Fake costs
#     optimized = base_cost * 0.8 if len(services) > 1 else base_cost
#     return min(optimized, budget) if budget else optimized

# def predictive_maintenance(history):
#     reminders = []
#     if history:
#         last_ac = max((h.last_serviced for h in history if h.service_type == "AC Service"), default=None)
#         if last_ac and (datetime.now() - last_ac).days > 180:
#             reminders.append({"service": "AC Service", "date": datetime.now() + timedelta(days=30)})
#     return reminders

# def generate_ai_plan(user_id, budget=None):
#     try:
#         user = UserProfile.objects.get(user_id=user_id)
#         history = ServiceHistory.objects.filter(user=user)  # Or use Booking as history
#         pollution = fetch_pollution(user.city)
#         season = "summer" if 3 <= datetime.now().month <= 6 else "winter"  # Simplify
#         services = recommend_services(user, history, pollution, season)
#         frequency = intelligent_schedule(user, pollution)
#         optimized_cost = optimize_cost([s['service'] for s in services], budget)
#         next_services = predictive_maintenance(history)
#         return {
#             "recommended_services": services,
#             "frequency": frequency,
#             "optimized_cost": optimized_cost,
#             "next_services": next_services
#         }
#     except Exception as e:
#         logger.error(f"AI Plan generation error: {str(e)}")
#         return {}