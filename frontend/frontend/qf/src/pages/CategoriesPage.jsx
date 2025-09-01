import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCategories } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import './CategoriesPage.css';

const CategoriesPage = () => {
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
                setError('Failed to load categories.');
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="categories-container">
            <h2>All Categories</h2>
            <div className="categories-grid">
                {categories.map((category) => (
                    <Link key={category.id} to={`/subcategories/${category.id}`} className="category-card">
                        <img src={category.image || '/placeholder.svg'} alt={category.name} />
                        <span>{category.name}</span>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default CategoriesPage;