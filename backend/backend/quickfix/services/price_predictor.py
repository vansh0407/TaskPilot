# backend/quickfix/services/price_predictor.py

import joblib
import os
from django.conf import settings
import pandas as pd

# Path to the new linear model
model_path = os.path.join(settings.BASE_DIR, 'linear_model.joblib')

# Load the trained model pipeline
try:
    model = joblib.load(model_path)
    print("Linear Regression model loaded successfully.")
except FileNotFoundError:
    print("Error: linear_model.joblib not found. Please run the training script.")
    model = None

def predict_price_linear(data):
    """
    Predicts the price using the Linear Regression model.
    'data' should be a dictionary with keys like 'service_type', 'city', etc.
    """
    if not model:
        return {"error": "Linear model not loaded."}

    try:
        df = pd.DataFrame([data], columns=['service_type', 'city', 'rating', 'experience'])
        prediction = model.predict(df)

        # --- THIS IS THE FIX ---
        # Ensure the prediction is never less than 0.
        final_price = max(0, prediction[0])
        # ----------------------

        return {"predicted_price": round(final_price, 2)}
    except Exception as e:
        return {"error": f"Prediction error: {str(e)}"}