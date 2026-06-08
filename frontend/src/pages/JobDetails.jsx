import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { MapPin, Building2, CircleDollarSign, Calendar, ArrowLeft, Send, CheckCircle2, AlertCircle } from 'lucide-react';

const JobDetails = () => {
  const { jobId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Application form state
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [applied, setApplied] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const fetchJobAndApplications = async () => {
      setLoading(true);
      setError('');
      try {
        // Fetch job details
        const jobRes = await api.get(`/jobs/public/${jobId}`);
        setJob(jobRes.data);

        // If jobseeker is logged in, check if they already applied
        if (user && user.role === 'ROLE_JOBSEEKER') {
          try {
            const appRes = await api.get('/applications/my-applications');
            const alreadyApplied = appRes.data.some(app => app.jobId === jobId);
            setApplied(alreadyApplied);
          } catch (appErr) {
            console.error('Error fetching applications:', appErr);
          }
        }
      } catch (err) {
        console.error('Error fetching job details:', err);
        setError(err.response?.data?.message || 'Failed to load job details.');
      } finally {
        setLoading(false);
      }
    };

    fetchJobAndApplications();
  }, [jobId, user]);

  const handleApply = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      await api.post('/applications/apply', {
        jobId,
        coverLetter,
      });
      setSuccessMsg('Your application was submitted successfully!');
      setApplied(true);
      setCoverLetter('');
    } catch (err) {
      console.error('Apply error:', err);
      setError(err.response?.data?.message || 'Failed to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatJobType = (type) => {
    if (!type) return '';
    return type.replace('_', ' ');
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error && !job) {
    return (
      <div style={{ maxWidth: '600px', margin: '2rem auto', textAlign: 'center' }}>
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
        <button onClick={() => navigate('/')} className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }}>
          <ArrowLeft size={16} /> Back to Jobs
        </button>
      </div>
    );
  }

  if (!job) return null;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem', display: 'inline-flex', alignItems: 'center' }}>
        <ArrowLeft size={16} /> Back
      </button>

      <div className="glass-card" style={{ padding: '2.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              {job.title}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Building2 size={18} style={{ color: 'var(--accent-primary)' }} />
                <strong>{job.company}</strong>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <MapPin size={18} style={{ color: 'var(--accent-secondary)' }} />
                {job.location}
              </span>
            </div>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
            <span className="badge badge-type" style={{ fontSize: '0.85rem', padding: '0.4rem 1rem' }}>
              {formatJobType(job.jobType)}
            </span>
            {!job.active && (
              <span className="badge badge-status-rejected">
                Inactive
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', padding: '1.25rem', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: '0.75rem', marginBottom: '2rem' }}>
          {job.salaryRange && (
            <div>
              <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '600' }}>Salary Range</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '1.1rem', fontWeight: '700', color: '#34d399', marginTop: '0.25rem' }}>
                <CircleDollarSign size={18} />
                {job.salaryRange}
              </span>
            </div>
          )}
          
          <div>
            <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '600' }}>Location Type</span>
            <span style={{ display: 'block', fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
              {job.location.toLowerCase().includes('remote') ? 'Remote Work' : 'In-Office / Hybrid'}
            </span>
          </div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.5rem' }}>
            Job Description
          </h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>
            {job.description}
          </p>
        </div>

        {/* Action Panel based on Auth & Role */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '2rem', marginTop: '2rem' }}>
          {successMsg && (
            <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>
              <CheckCircle2 size={18} />
              <span>{successMsg}</span>
            </div>
          )}

          {error && (
            <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {!user ? (
            <div style={{ textAlign: 'center', padding: '1.5rem', background: 'rgba(139, 92, 246, 0.05)', borderRadius: '0.75rem', border: '1px dashed rgba(139, 92, 246, 0.3)' }}>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Interested in this role? Log in as a Job Seeker to apply.</p>
              <Link to="/login" className="btn btn-primary">
                Log In to Apply
              </Link>
            </div>
          ) : user.role === 'ROLE_RECRUITER' ? (
            <div style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '0.5rem', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center' }}>
              You are logged in as a <strong>Recruiter</strong>. To manage applications for your jobs, visit the <Link to="/manage-jobs" style={{ color: 'var(--accent-primary)', textDecoration: 'underline' }}>Manage Jobs</Link> dashboard.
            </div>
          ) : applied ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1.25rem', background: 'rgba(52, 211, 153, 0.1)', border: '1px solid rgba(52, 211, 153, 0.2)', borderRadius: '0.75rem', color: '#34d399' }}>
              <CheckCircle2 size={24} />
              <div>
                <strong style={{ display: 'block' }}>Application Submitted</strong>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>You have already applied to this position. You can track its progress in your dashboard.</span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleApply}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem' }}>Submit Your Application</h3>
              <div className="form-group">
                <label className="form-label">Cover Letter / Note to Recruiter</label>
                <textarea
                  className="form-input"
                  style={{ minHeight: '150px', resize: 'vertical' }}
                  placeholder="Introduce yourself, mention why you are a good fit, and list your relevant skills..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  disabled={submitting}
                  required
                ></textarea>
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || !job.active}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <Send size={16} />
                {submitting ? 'Submitting...' : 'Apply Now'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobDetails;
