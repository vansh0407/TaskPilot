import React, { useState } from 'react';
import axios from 'axios';
import './PricePredictionPage.css';
import Navbar from '../components/Navbar';
import ProviderCard from '../components/ProviderCard'; // Import the ProviderCard component

const PricePredictionPage = () => {
    const [formData, setFormData] = useState({
        service_type: '',
        city: '',
        rating: '0',
        experience: '1'
    });
    const [predictedPrice, setPredictedPrice] = useState(null);
    const [providers, setProviders] = useState([]); // State to hold the list of providers
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setPredictedPrice(null);
        setProviders([]); // Clear previous providers

        try {
            const response = await axios.post('http://127.0.0.1:8000/api/predict-price/', {
                ...formData,
                rating: parseFloat(formData.rating),
                experience: parseInt(formData.experience)
            });
            // Set both price and providers from the response
            setPredictedPrice(response.data.predicted_price);
            setProviders(response.data.providers);
        } catch (err) {
            setError('Failed to get prediction. Please check the inputs and try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* <Navbar /> */}
            <div className="price-prediction-container">
                <h2>Predict Service Price</h2>
                {/* ... (form is unchanged) ... */}
                <form onSubmit={handleSubmit} className="price-prediction-form">
                    {/* ... (form fields are unchanged) ... */}
                    <div className="form-group">
                        <label htmlFor="service_type">Service Type</label>
                        <input
                            type="text"
                            name="service_type"
                            placeholder="e.g., Deep Cleaning, Plumbing"
                            value={formData.service_type}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="city">City</label>
                        <input
                            type="text"
                            name="city"
                            placeholder="e.g., Ahmedabad"
                            value={formData.city}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="rating">Provider's Average Rating (0-5)</label>
                        <input
                            type="number"
                            name="rating"
                            step="0.1"
                            min="0"
                            max="5"
                            placeholder="e.g., 4.5"
                            value={formData.rating}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="experience">Provider's Experience (Years)</label>
                        <input
                            type="number"
                            name="experience"
                            min="1"
                            placeholder="e.g., 5"
                            value={formData.experience}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <button type="submit" disabled={loading}>
                        {loading ? 'Predicting...' : 'Predict Price'}
                    </button>
                </form>

                {/* --- DISPLAY RESULTS --- */}
                {predictedPrice !== null && (
                    <div className="results-section">
                        <div className="prediction-result">
                            <h3>Estimated Price: ₹{predictedPrice}</h3>
                        </div>

                        <h3 className="providers-title">
                            Available Providers in "{formData.city}"
                        </h3>

                        {providers.length > 0 ? (
                            <div className="provider-list">
                                {providers.map(provider => (
                                    <ProviderCard key={provider.id} provider={provider} />
                                ))}
                            </div>
                        ) : (
                            <p>No providers found for "{formData.service_type}" in this city.</p>
                        )}
                    </div>
                )}
                {/* ----------------------- */}

                {error && <div className="error-message">{error}</div>}
            </div>
        </>
    );
};

export default PricePredictionPage;