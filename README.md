# TaskPilot - Service Booking Platform

TaskPilot is a full-stack web application designed to connect users with trusted local service professionals. This platform allows users to seamlessly browse, book, and review a wide range of services, while also providing intelligent recommendations and price predictions.



---

## Features

* **User Authentication**: Secure user registration and login system.
* **Service Categories**: Browse services organized into categories and subcategories.
* **Provider Search & Filtering**: A comprehensive search and filtering system for finding the right professional based on service type, rating, price, and location.
* **Detailed Provider Profiles**: View provider profiles with detailed information, including their bio, skills, rating, portfolio, and reviews.
* **Interactive Map View**: Visualize provider locations on an interactive map to see who is nearby.
* **Booking System**: Easily book services with a multi-step booking form.
* **Shopping Cart**: Add multiple services to a cart before proceeding to checkout.
* **Favorites**: Save your favorite providers for quick access later.
* **AI-Powered Recommendations**: Get personalized provider recommendations based on your preferences and activity.
* **Price Prediction**: An ML-powered tool to estimate the cost of a service based on various factors.
* **User Dashboard**: Manage your profile, view upcoming and past bookings, and see your activity summary.

---

## Tech Stack

* **Backend**: Django, Django REST Framework, Python, Scikit-learn, SQLite3
* **Frontend**: React, React Router, Context API, JavaScript, CSS, Framer Motion

---

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

* Node.js and npm
* Python and pip

### Backend Setup

1.  **Clone the repository:**
    ```sh
    git clone [https://github.com/your-username/your-repository-name.git](https://github.com/your-username/your-repository-name.git)
    cd your-repository-name/
    ```

2.  **Navigate to the backend directory:**
    ```sh
    cd quickfix
    ```

3.  **Create and activate a virtual environment:**
    ```sh
    # For Windows
    python -m venv venv
    .\venv\Scripts\activate

    # For macOS/Linux
    python3 -m venv venv
    source venv/bin/activate
    ```

4.  **Install dependencies:**
    Create a file named `requirements.txt` inside the `quickfix` directory and add the following content:
    ```
    Django
    djangorestframework
    django-cors-headers
    pandas
    scikit-learn
    joblib
    ```
    Then, run the command:
    ```sh
    pip install -r requirements.txt
    ```

5.  **Run database migrations:**
    ```sh
    python manage.py migrate
    ```

6.  **Run the backend server:**
    ```sh
    python manage.py runserver
    ```
    The backend API will be available at `http://127.0.0.1:8000/api/`.

### Frontend Setup

1.  **Navigate to the project's root directory** (where `package.json` is located).

2.  **Install dependencies:**
    ```sh
    npm install
    ```

3.  **Create an environment file:**
    Create a file named `.env` in the root directory and add the following line to connect the frontend to your local backend API:
    ```
    REACT_APP_API_URL=[http://127.0.0.1:8000/api](http://127.0.0.1:8000/api)
    ```

4.  **Run the frontend server:**
    ```sh
    npm start
    ```
    The application will open in your browser at `http://localhost:3000`.

---

## API Endpoints

The backend provides several API endpoints to support the application's functionality.

* `POST /api/register/`: User registration.
* `POST /api/login/`: User login.
* `GET /api/service-providers/`: Get a list of all service providers.
* `GET /api/service-providers/{id}/`: Get details of a specific provider.
* `GET, POST /api/bookings/`: Get user's bookings or create a new one.
* `GET, POST /api/favorites/`: Get user's favorites or add a new one.
* `GET /api/recommend/`: Get AI-powered service recommendations.
* `POST /api/predict-price/`: Predict the price for a service.
* `GET, POST, DELETE /api/cart/`: Manage the user's shopping cart.

---


## Contributing

Contributions are welcome! If you have suggestions for improving the application, please feel free to open an issue or submit a pull request.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request
