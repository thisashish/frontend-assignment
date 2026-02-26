import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import AcademyDashboard from './components/academy/AcademyDashboard';
import StudentDashboard from './components/student/StudentDashboard';
import UploadPDF from './components/academy/UploadPDF';
import PDFViewer from './components/student/PDFViewer';
import Navbar from './components/common/Navbar';
import PrivateRoute from './components/common/PrivateRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <div className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Academy Routes */}
              <Route path="/academy/dashboard" element={
                <PrivateRoute userType="academy">
                  <AcademyDashboard />
                </PrivateRoute>
              } />
              <Route path="/academy/upload" element={
                <PrivateRoute userType="academy">
                  <UploadPDF />
                </PrivateRoute>
              } />
              
              {/* Student Routes */}
              <Route path="/student/dashboard" element={
                <PrivateRoute userType="student">
                  <StudentDashboard />
                </PrivateRoute>
              } />
              <Route path="/student/view/:id" element={
                <PrivateRoute userType="student">
                  <PDFViewer />
                </PrivateRoute>
              } />
              
              <Route path="/" element={<Navigate to="/login" />} />
            </Routes>
          </div>
          <Toaster position="top-right" />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;