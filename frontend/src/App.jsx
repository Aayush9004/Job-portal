import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import JobDetails from './pages/JobDetails';
import Dashboard from './pages/Dashboard';
import ManageJobs from './pages/ManageJobs';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="app-container">
          <Navbar />
          
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/job/:jobId" element={<JobDetails />} />
              
              {/* Protected Routes (Jobseeker & Recruiter) */}
              <Route element={<ProtectedRoute allowedRoles={['ROLE_JOBSEEKER', 'ROLE_RECRUITER']} />}>
                <Route path="/dashboard" element={<Dashboard />} />
              </Route>

              {/* Recruiter-Only Routes */}
              <Route element={<ProtectedRoute allowedRoles={['ROLE_RECRUITER']} />}>
                <Route path="/manage-jobs" element={<ManageJobs />} />
              </Route>

              {/* Fallback redirect to home */}
              <Route path="*" element={<Home />} />
            </Routes>
          </main>

          <footer className="footer">
            <p>&copy; {new Date().getFullYear()} JobNexus. Built with React and Spring Boot. All rights reserved.</p>
          </footer>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
