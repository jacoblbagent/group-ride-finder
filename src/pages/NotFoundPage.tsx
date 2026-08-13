import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage: React.FC = () => {
  return (
    <div className="not-found-page">
      <div className="not-found-inner">
        <div className="not-found-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
          </svg>
        </div>
        <h1>404</h1>
        <p className="not-found-title">Wrong Turn</p>
        <p className="not-found-text">Looks like this ride is off the map.</p>
        <Link to="/" className="btn btn-primary">Back to Map</Link>
      </div>
    </div>
  );
};

export default NotFoundPage;