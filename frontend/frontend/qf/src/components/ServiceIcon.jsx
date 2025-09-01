import React from 'react';

// In a real app, you might import SVGs or use an icon library.
// For this example, we'll define them directly.
const ICONS = {
  cleaning: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.4 5.6a1.5 1.5 0 01-2.8 0L15 2.4a1.5 1.5 0 010-2.8l2.2-2.2a1.5 1.5 0 012.8 0l2.2 2.2a1.5 1.5 0 010 2.8L19.4 5.6zM2 22l5-5m-5 5h5v-5" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 11l-5 5" />
    </svg>
  ),
  plumbing: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-7.07-7.07a2 2 0 010-2.828l4.243-4.243a2 2 0 012.828 0l7.07 7.07a2 2 0 010 2.828z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  electrical: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
  painting: (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
    </svg>
  ),
  carpentry: (
     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v5a2 2 0 002 2h4a2 2 0 002-2v-5m-4-6v6m4-6v6m-4-6H6a2 2 0 00-2 2v6m6-8V5a2 2 0 012-2h2a2 2 0 012 2v3m-6 0h6" />
    </svg>
  ),
  'appliance-repair': (
     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  ),
};


function ServiceIcon({ iconName }) {
  return ICONS[iconName] || null;
}

export default ServiceIcon;