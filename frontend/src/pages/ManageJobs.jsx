import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Save, Briefcase, Mail, FileText, Check, X, AlertCircle, CheckCircle2, ChevronRight } from 'lucide-react';

const ManageJobs = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Search parameters for jobId selection
  const searchParams = new URLSearchParams(location.search);
  const queryJobId = searchParams.get('jobId');

  // App States
  const [myJobs, setMyJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(queryJobId || '');
  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  
  // Loading & notification states
  const [loading, setLoading] = useState(false);
  const [appsLoading, setAppsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states (For Create/Edit Job)
  const [isFormOpen, setIsFormOpen] = useState(!queryJobId); // Open form if no jobId is selected
  const [isEditMode, setIsEditMode] = useState(false);
  const [formJobId, setFormJobId] = useState('');
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [jobLocation, setJobLocation] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [jobType, setJobType] = useState('FULL_TIME');
  const [description, setDescription] = useState('');

  // Fetch recruiter's jobs list
  const fetchMyJobs = async () => {
    setLoading(true);
    try {
      const response = await api.get('/jobs/recruiter/my-jobs');
      setMyJobs(response.data);
      
      // If a jobId was in query but not selected, fetch details
      if (queryJobId) {
        const found = response.data.find(j => j.id === queryJobId);
        if (found) {
          setSelectedJob(found);
          fetchApplications(queryJobId);
        }
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setError('Failed to fetch your jobs.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch applications for a specific job
  const fetchApplications = async (jobId) => {
    setAppsLoading(true);
    try {
      const response = await api.get(`/applications/job/${jobId}`);
      setApplications(response.data);
    } catch (err) {
      console.error('Error fetching applications:', err);
      setError('Failed to fetch applications for this job.');
    } finally {
      setAppsLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'ROLE_RECRUITER') {
      fetchMyJobs();
    }
  }, [user]);

  // Handle dropdown switch
  const handleJobSelect = (jobId) => {
    setSelectedJobId(jobId);
    if (jobId) {
      const found = myJobs.find(j => j.id === jobId);
      setSelectedJob(found);
      fetchApplications(jobId);
      setIsFormOpen(false); // Close form when viewing applications
      navigate(`/manage-jobs?jobId=${jobId}`, { replace: true });
    } else {
      setSelectedJob(null);
      setApplications([]);
      setIsFormOpen(true); // Open form if selecting "None / Post Job"
      navigate('/manage-jobs', { replace: true });
    }
  };

  // Pre-fill form for editing
  const handleEditClick = (job) => {
    setIsEditMode(true);
    setFormJobId(job.id);
    setTitle(job.title);
    setCompany(job.company);
    setJobLocation(job.location);
    setSalaryRange(job.salaryRange || '');
    setJobType(job.jobType);
    setDescription(job.description);
    setIsFormOpen(true);
  };

  // Reset form
  const resetForm = () => {
    setIsEditMode(false);
    setFormJobId('');
    setTitle('');
    setCompany('');
    setJobLocation('');
    setSalaryRange('');
    setJobType('FULL_TIME');
    setDescription('');
  };

  // Create or Update Job
  const handleSubmitJob = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const jobData = {
      title,
      description,
      company,
      location: jobLocation,
      salaryRange,
      jobType,
    };

    try {
      if (isEditMode) {
        await api.put(`/jobs/recruiter/update/${formJobId}`, jobData);
        setSuccess('Job posting updated successfully.');
      } else {
        await api.post('/jobs/recruiter/create', jobData);
        setSuccess('Job posting created successfully.');
      }
      resetForm();
      setIsFormOpen(false);
      fetchMyJobs(); // Refresh lists
    } catch (err) {
      console.error('Submit job error:', err);
      setError(err.response?.data?.message || 'Failed to save job posting.');
    } finally {
      setLoading(false);
    }
  };

  // Update application status
  const handleStatusChange = async (appId, newStatus) => {
    setError('');
    setSuccess('');
    try {
      const response = await api.patch(`/applications/status/${appId}?status=${newStatus}`);
      setSuccess(`Application status updated to ${newStatus}.`);
      setApplications(applications.map(app => (app.id === appId ? response.data : app)));
    } catch (err) {
      console.error('Status update error:', err);
      setError(err.response?.data?.message || 'Failed to update status.');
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

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <button onClick={() => navigate('/dashboard')} className="btn btn-secondary btn-sm" style={{ marginBottom: '0.75rem', display: 'inline-flex', alignItems: 'center' }}>
            <ArrowLeft size={14} /> Back to Dashboard
          </button>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Manage Jobs</h1>
        </div>

        <button 
          onClick={() => {
            resetForm();
            setIsFormOpen(!isFormOpen);
          }} 
          className="btn btn-primary btn-sm"
        >
          {isFormOpen ? 'Close Form' : 'Post New Job'}
        </button>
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

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Dropdown Selector */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <label className="form-label">Select Job to Manage Candidates</label>
          <select 
            className="form-input form-select"
            value={selectedJobId}
            onChange={(e) => handleJobSelect(e.target.value)}
          >
            <option value="">-- Post a New Job Posting --</option>
            {myJobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title} at {job.company} ({job.active ? 'Active' : 'Inactive'})
              </option>
            ))}
          </select>
        </div>

        {/* Job Creator / Editor Form */}
        {isFormOpen && (
          <div className="glass-card" style={{ animation: 'fadeIn 0.3s ease-in-out' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Briefcase size={20} style={{ color: 'var(--accent-primary)' }} />
              <span>{isEditMode ? 'Edit Job Posting' : 'Post a New Job'}</span>
            </h2>

            <form onSubmit={handleSubmitJob}>
              <div className="grid-cols-2">
                <div className="form-group">
                  <label className="form-label">Job Title</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Senior Full-Stack Engineer"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Stripe"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid-cols-3">
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. San Francisco, CA or Remote"
                    value={jobLocation}
                    onChange={(e) => setJobLocation(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Salary Range (Optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. $120k - $150k"
                    value={salaryRange}
                    onChange={(e) => setSalaryRange(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Job Type</label>
                  <select
                    className="form-input form-select"
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value)}
                    required
                  >
                    <option value="FULL_TIME">Full Time</option>
                    <option value="PART_TIME">Part Time</option>
                    <option value="INTERNSHIP">Internship</option>
                    <option value="CONTRACT">Contract</option>
                    <option value="REMOTE">Remote</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Job Description</label>
                <textarea
                  className="form-input"
                  style={{ minHeight: '150px', resize: 'vertical' }}
                  placeholder="Provide details about the role, duties, prerequisites, benefits, tech stack, etc..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Save size={16} />
                  <span>{isEditMode ? 'Update Posting' : 'Publish Job'}</span>
                </button>
                
                {isEditMode && (
                  <button type="button" onClick={resetForm} className="btn btn-secondary">
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Selected Job Applications Viewer */}
        {selectedJob && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>
                  Applicants for "{selectedJob.title}" ({applications.length})
                </h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Posted by you at {selectedJob.company}
                </p>
              </div>

              <button 
                onClick={() => handleEditClick(selectedJob)} 
                className="btn btn-secondary btn-sm"
              >
                Edit Listing Info
              </button>
            </div>

            {appsLoading ? (
              <div className="spinner-container">
                <div className="spinner"></div>
              </div>
            ) : applications.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {applications.map((app) => (
                  <div key={app.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>{app.applicantName}</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                          <Mail size={14} />
                          <span>{app.applicantEmail}</span>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                          {app.status}
                        </span>

                        {app.status === 'PENDING' && (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                              onClick={() => handleStatusChange(app.id, 'ACCEPTED')}
                              className="btn btn-primary btn-sm"
                              style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.4rem 0.75rem', background: '#10b981' }}
                            >
                              <Check size={14} /> Accept
                            </button>
                            <button
                              onClick={() => handleStatusChange(app.id, 'REJECTED')}
                              className="btn btn-danger btn-sm"
                              style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.4rem 0.75rem' }}
                            >
                              <X size={14} /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {app.coverLetter && (
                      <div style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: '0.5rem', fontSize: '0.9rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                          <FileText size={16} />
                          <span>Cover Letter</span>
                        </div>
                        <p style={{ color: 'var(--text-muted)', whiteSpace: 'pre-wrap' }}>{app.coverLetter}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                No candidates have applied to this job yet. Active listings are shown to job seekers on the home page.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageJobs;
