import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Building2, CircleDollarSign, Calendar } from 'lucide-react';

const JobCard = ({ job }) => {
  const { id, title, description, company, location, salaryRange, jobType, active } = job;

  const formatJobType = (type) => {
    if (!type) return '';
    return type.replace('_', ' ');
  };

  return (
    <div className={`glass-card ${!active ? 'inactive-job' : ''}`} style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      {!active && (
        <span className="badge badge-status-rejected" style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
          Inactive
        </span>
      )}
      
      <div style={{ flexGrow: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-primary)' }}>{title}</h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Building2 size={16} style={{ color: 'var(--accent-primary)' }} />
            <span>{company}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={16} style={{ color: 'var(--accent-secondary)' }} />
            <span>{location}</span>
          </div>
          {salaryRange && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CircleDollarSign size={16} style={{ color: '#10b981' }} />
              <span>{salaryRange}</span>
            </div>
          )}
        </div>

        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineOverflow: 'ellipsis' }}>
          {description}
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
        <span className="badge badge-type">{formatJobType(jobType)}</span>
        
        <Link to={`/job/${id}`} className="btn btn-primary btn-sm">
          View Details
        </Link>
      </div>
    </div>
  );
};

export default JobCard;
