import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCategories } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import './AllServicesPage.css';

const AllServicesPage = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setLoading(true);
                const data = await getCategories();
                setCategories(data);
            } catch (err) {
                setError('Failed to load services.');
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="all-services-container">
            {categories.map((category) => (
                <div key={category.id} className="category-section">
                    <h2 className="category-title">{category.name}</h2>
                    <div className="subcategory-grid">
                        {category.subcategories.map((subcategory) => (
                            <Link key={subcategory.id} to={`/providers?subcategory_id=${subcategory.id}`} className="subcategory-card">
                                <img src={subcategory.image} alt={subcategory.name} className="subcategory-image" />
                                <div className="subcategory-name">{subcategory.name}</div>
                            </Link>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default AllServicesPage;