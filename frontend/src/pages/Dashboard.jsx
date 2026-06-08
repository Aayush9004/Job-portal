import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Plus, ToggleLeft, ToggleRight, Trash2, Users, Eye, CheckCircle2, AlertCircle, Calendar, MapPin, Building2, CircleDollarSign, LogOut } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Jobseeker State
  const [applications, setApplications] = useState([]);
  
  // Recruiter State
  const [myJobs, setMyJobs] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      if (user.role === 'ROLE_JOBSEEKER') {
        const response = await api.get('/applications/my-applications');
        setApplications(response.data);
      } else if (user.role === 'ROLE_RECRUITER') {
        const response = await api.get('/jobs/recruiter/my-jobs');
        setMyJobs(response.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.response?.data?.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  // Jobseeker: Withdraw Application
  const handleWithdraw = async (applicationId) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/applications/withdraw/${applicationId}`);
      setSuccess('Application withdrawn successfully.');
      setApplications(applications.filter(app => app.id !== applicationId));
    } catch (err) {
      console.error('Error withdrawing application:', err);
      setError(err.response?.data?.message || 'Failed to withdraw application.');
    }
  };

  // Recruiter: Toggle Job Active/Inactive
  const handleToggleActive = async (jobId) => {
    setError('');
    setSuccess('');
    try {
      const response = await api.patch(`/jobs/recruiter/toggle/${jobId}`);
      setSuccess(`Job status updated successfully.`);
      setMyJobs(myJobs.map(job => (job.id === jobId ? response.data : job)));
    } catch (err) {
      console.error('Error toggling job status:', err);
      setError(err.response?.data?.message || 'Failed to update job status.');
    }
  };

  // Recruiter: Delete Job
  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job posting? This cannot be undone.')) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/jobs/recruiter/delete/${jobId}`);
      setSuccess('Job posting deleted successfully.');
      setMyJobs(myJobs.filter(job => job.id !== jobId));
    } catch (err) {
      console.error('Error deleting job:', err);
      setError(err.response?.data?.message || 'Failed to delete job.');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'ACCEPTED':
        return 'badge-status-accepted';
      case 'REJECTED':
        return 'badge-status-rejected';
      case 'PENDING':
      default:
        return 'badge-status-pending';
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

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Welcome back, {user.fullName}! Manage your portal activities here.
          </p>
        </div>

        {user.role === 'ROLE_RECRUITER' && (
          <Link to="/manage-jobs" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Plus size={18} />
            Post a New Job
          </Link>
        )}
      </div>

      {success && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* JOBSEEKER VIEW */}
      {user.role === 'ROLE_JOBSEEKER' && (
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem' }}>My Applications ({applications.length})</h2>
          
          {applications.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {applications.map((app) => (
                <div key={app.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.25rem' }}>{app.jobTitle}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Building2 size={14} />
                        {app.company}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Calendar size={14} />
                        Applied on: {new Date(app.appliedAt).toLocaleDateString()}
                      </span>
                    </div>
                    {app.coverLetter && (
                      <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: '0.5rem', border: '1px solid rgba(255,255,255,0.05)', fontSize: '0.85rem' }}>
                        <strong style={{ display: 'block', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>Cover Letter:</strong>
                        <p style={{ color: 'var(--text-muted)', whiteSpace: 'pre-wrap' }}>{app.coverLetter}</p>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                      {app.status}
                    </span>

                    {app.status === 'PENDING' && (
                      <button
                        onClick={() => handleWithdraw(app.id)}
                        className="btn btn-danger btn-sm"
                      >
                        Withdraw
                      </button>
                    )}

                    <Link to={`/job/${app.jobId}`} className="btn btn-secondary btn-sm">
                      View Listing
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              <p style={{ marginBottom: '1.5rem' }}>You have not submitted any applications yet.</p>
              <Link to="/" className="btn btn-primary btn-sm">
                Explore Available Jobs
              </Link>
            </div>
          )}
        </div>
      )}

      {/* RECRUITER VIEW */}
      {user.role === 'ROLE_RECRUITER' && (
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem' }}>My Posted Jobs ({myJobs.length})</h2>

          {myJobs.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {myJobs.map((job) => (
                <div key={job.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: '700' }}>{job.title}</h3>
                      <span className="badge badge-type" style={{ fontSize: '0.7rem' }}>{formatJobType(job.jobType)}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <MapPin size={14} />
                        {job.location}
                      </span>
                      {job.salaryRange && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <CircleDollarSign size={14} />
                          {job.salaryRange}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      <Users size={16} />
                      <span>{job.applicantIds?.length || 0} Applicants</span>
                    </div>

                    <button
                      onClick={() => handleToggleActive(job.id)}
                      className={`btn btn-sm ${job.active ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                      title="Toggle active status"
                    >
                      {job.active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                      <span>{job.active ? 'Active' : 'Inactive'}</span>
                    </button>

                    <Link to={`/manage-jobs?jobId=${job.id}`} className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Eye size={14} />
                      Applications
                    </Link>

                    <button
                      onClick={() => handleDeleteJob(job.id)}
                      className="btn btn-danger btn-sm"
                      style={{ display: 'flex', alignItems: 'center', padding: '0.5rem' }}
                      title="Delete Posting"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              <p style={{ marginBottom: '1.5rem' }}>You have not posted any jobs yet.</p>
              <Link to="/manage-jobs" className="btn btn-primary btn-sm">
                Create First Job Posting
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
