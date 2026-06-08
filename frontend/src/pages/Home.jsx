import React, { useState, useEffect } from 'react';
import api from '../services/api';
import JobCard from '../components/JobCard';
import { Search, MapPin, Briefcase } from 'lucide-react';

const Home = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [titleQuery, setTitleQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await api.get('/jobs/public/all');
      setJobs(response.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (titleQuery && !locationQuery) {
        const res = await api.get(`/jobs/public/search/title?title=${encodeURIComponent(titleQuery)}`);
        setJobs(res.data);
      } else if (locationQuery && !titleQuery) {
        const res = await api.get(`/jobs/public/search/location?location=${encodeURIComponent(locationQuery)}`);
        setJobs(res.data);
      } else if (titleQuery && locationQuery) {
        // Fallback: search by title then filter client-side by location
        const res = await api.get(`/jobs/public/search/title?title=${encodeURIComponent(titleQuery)}`);
        setJobs(res.data.filter(job => 
          job.location.toLowerCase().includes(locationQuery.toLowerCase())
        ));
      } else {
        const res = await api.get('/jobs/public/all');
        setJobs(res.data);
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setTitleQuery('');
    setLocationQuery('');
    fetchJobs();
  };

  return (
    <div>
      <div className="hero-section">
        <h1 className="hero-title">Discover Your Next Tech Opportunity</h1>
        <p className="hero-subtitle">
          Connect with top-tier tech recruiters and find roles matching your skills, experience, and lifestyle goals.
        </p>
      </div>

      <form onSubmit={handleSearch} className="search-container">
        <div className="search-input-wrapper">
          <Search className="search-icon" />
          <input
            type="text"
            className="form-input search-field"
            placeholder="Job title, keywords, or company..."
            value={titleQuery}
            onChange={(e) => setTitleQuery(e.target.value)}
          />
        </div>
        
        <div className="search-input-wrapper">
          <MapPin className="search-icon" />
          <input
            type="text"
            className="form-input search-field"
            placeholder="City, state, or Remote..."
            value={locationQuery}
            onChange={(e) => setLocationQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit" className="btn btn-primary">
            Search
          </button>
          {(titleQuery || locationQuery) && (
            <button type="button" onClick={handleClear} className="btn btn-secondary">
              Clear
            </button>
          )}
        </div>
      </form>

      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Briefcase size={22} style={{ color: 'var(--accent-primary)' }} />
          <span>Latest Active Jobs ({jobs.length})</span>
        </h2>

        {loading ? (
          <div className="spinner-container">
            <div className="spinner"></div>
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="glass-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            <p style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>No jobs found matching your criteria.</p>
            <button onClick={handleClear} className="btn btn-secondary btn-sm">
              Show All Jobs
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
