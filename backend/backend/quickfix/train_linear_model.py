# backend/quickfix/train_linear_model.py

import os
import django
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.metrics import mean_squared_error
import joblib

# Set up Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'quickfix.settings')
django.setup()

from services.models import ServiceProvider

def train_and_save_model():
    """
    Fetches data, trains a Linear Regression model, and saves it.
    """
    # 1. Fetch data from the database
    providers = ServiceProvider.objects.all().values(
        'service_type', 'city', 'rating', 'experience', 'price_per_hour'
    )
    if not providers:
        print("No service provider data found in the database.")
        return

    df = pd.DataFrame(list(providers))

    # Data cleaning: convert relevant columns to numeric
    df['rating'] = pd.to_numeric(df['rating'], errors='coerce')
    # Assuming 'experience' is a string like '5 years', extract the number
    df['experience'] = df['experience'].str.extract('(\d+)').astype(float)
    df['price_per_hour'] = pd.to_numeric(df['price_per_hour'], errors='coerce')
    df.dropna(inplace=True)

    if df.empty:
        print("Not enough clean data to train the model.")
        return

    # 2. Define features (X) and target (y)
    X = df[['service_type', 'city', 'rating', 'experience']]
    y = df['price_per_hour']

    # 3. Preprocessing
    # Define categorical and numerical features
    categorical_features = ['service_type', 'city']
    numerical_features = ['rating', 'experience']

    # Create a preprocessor object using ColumnTransformer
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', 'passthrough', numerical_features),
            ('cat', OneHotEncoder(handle_unknown='ignore'), categorical_features)
        ])

    # 4. Create and train the pipeline
    # The pipeline will first preprocess the data and then train the model
    model = Pipeline(steps=[('preprocessor', preprocessor),
                            ('regressor', LinearRegression())])

    # Split data for evaluation
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Train the model
    model.fit(X_train, y_train)

    # 5. Evaluate the model
    predictions = model.predict(X_test)
    mse = mean_squared_error(y_test, predictions)
    print(f"Model trained. Mean Squared Error: {mse:.2f}")

    # 6. Save the trained model and the vectorizer (which is part of the pipeline)
    joblib.dump(model, 'linear_model.joblib')
    print("Linear Regression model saved to 'linear_model.joblib'")

if __name__ == "__main__":
    train_and_save_model()