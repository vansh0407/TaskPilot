import React from 'react';
import { motion } from 'framer-motion';
import './ServiceCard.css';

function ServiceCard({ name, image, onClick }) {
  return (
    <motion.div
      className="service-card-container"
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      style={{ cursor: "pointer" }}
    >
      <div className="service-card-image-wrapper">
        <img
          src={image || "/placeholder.svg"}
          alt={name}
          className="service-card-image"
        />
        <div className="service-card-overlay">
          <span className="service-card-overlay-text">Read More</span>
        </div>
      </div>
      <div className="service-card-body">
        <h5 className="service-card-title">{name}</h5>
      </div>
    </motion.div>
  );
}

export default ServiceCard;