import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ApiProvider } from './contexts/ApiContext';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import CustomerDashboard from './components/CustomerDashboard';
import AdminDashboard from './components/AdminDashboard';
import CarList from './components/CarList';
import BookingHistory from './components/BookingHistory';
import AdminCarManagement from './components/AdminCarManagement';
import AdminBookingManagement from './components/AdminBookingManagement';
import AdminUserManagement from './components/AdminUserManagement';
import Profile from './components/Profile';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Routes>
        <Route 
          path="/login" 
          element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} /> : <Login />} 
        />
        <Route 
          path="/register" 
          element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} /> : <Register />} 
        />
        
        {/* Customer Routes */}
        <Route 
          path="/dashboard" 
          element={user && user.role === 'customer' ? <CustomerDashboard /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/cars" 
          element={user && user.role === 'customer' ? <CarList /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/bookings" 
          element={user && user.role === 'customer' ? <BookingHistory /> : <Navigate to="/login" />} 
        />
        
        {/* Admin Routes */}
        <Route 
          path="/admin" 
          element={user && user.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/admin/cars" 
          element={user && user.role === 'admin' ? <AdminCarManagement /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/admin/bookings" 
          element={user && user.role === 'admin' ? <AdminBookingManagement /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/admin/users" 
          element={user && user.role === 'admin' ? <AdminUserManagement /> : <Navigate to="/login" />} 
        />

        <Route 
          path="/profile" 
          element={user ? <Profile /> : <Navigate to="/login" />} 
        />
        
        {/* Default Routes */}
        <Route 
          path="/" 
          element={
            user ? 
              <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} /> : 
              <Navigate to="/login" />
          } 
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <ApiProvider>
          <AppContent />
        </ApiProvider>
      </AuthProvider>
    </Router>
  );
}