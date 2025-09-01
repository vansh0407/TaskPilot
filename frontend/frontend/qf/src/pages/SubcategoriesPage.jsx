import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSubcategories, getCategories } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import './SubcategoriesPage.css';

const SubcategoriesPage = () => {
  const { categoryId } = useParams();
  const [subcategories, setSubcategories] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategoryData = async () => {
      if (!categoryId) return;
      try {
        setLoading(true);
        setError(null);
        
        const allCategories = await getCategories();
        const currentCategory = allCategories.find(cat => cat.id === parseInt(categoryId));
        setCategory(currentCategory);

        const subcategoriesData = await getSubcategories(categoryId);
        setSubcategories(subcategoriesData);

      } catch (err) {
        setError('Failed to load category details.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategoryData();
  }, [categoryId]);

  if (loading) return <div className="page-center"><LoadingSpinner /></div>;
  if (error) return <div className="page-center"><ErrorMessage message={error} /></div>;

  return (
    <div className="subcategories-container">
      <h1 className="subcategories-title">{category ? category.name : 'Services'}</h1>
      <div className="subcategories-grid">
        {subcategories.map((subcategory) => (
          <Link
            key={subcategory.id}
            to={`/providers?subcategory_id=${subcategory.id}`}
            className="subcategory-card"
          >
            <img 
              src={subcategory.image} 
              alt={subcategory.name} 
              className="subcategory-image" 
              onError={(e) => { e.target.onerror = null; e.target.src="/placeholder.svg" }}
            />
            <div className="subcategory-name-overlay">
              <span>{subcategory.name}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default SubcategoriesPage;
