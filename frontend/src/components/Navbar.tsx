import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path ? 'bg-blue-700' : '';
  };

  if (!user) {
    return (
      <nav className="bg-blue-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/" className="text-xl font-bold">
                Jerry Car Rental
              </Link>
            </div>
            <div className="flex space-x-4">
              <Link
                to="/login"
                className={`px-3 py-2 rounded-md transition-colors hover:bg-blue-700 ${isActive('/login')}`}
              >
                Login
              </Link>
              <Link
                to="/register"
                className={`px-3 py-2 rounded-md transition-colors hover:bg-blue-700 ${isActive('/register')}`}
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="text-xl font-bold">
              Jerry Car Rental
            </Link>
          </div>
          
          <div className="flex items-center space-x-4">
            {user.role === 'customer' && (
              <>
                <Link
                  to="/dashboard"
                  className={`px-3 py-2 rounded-md transition-colors hover:bg-blue-700 ${isActive('/dashboard')}`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/cars"
                  className={`px-3 py-2 rounded-md transition-colors hover:bg-blue-700 ${isActive('/cars')}`}
                >
                  Browse Cars
                </Link>
                <Link
                  to="/bookings"
                  className={`px-3 py-2 rounded-md transition-colors hover:bg-blue-700 ${isActive('/bookings')}`}
                >
                  My Bookings
                </Link>
              </>
            )}
            
            {user.role === 'admin' && (
              <>
                <Link
                  to="/admin"
                  className={`px-3 py-2 rounded-md transition-colors hover:bg-blue-700 ${isActive('/admin')}`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/admin/cars"
                  className={`px-3 py-2 rounded-md transition-colors hover:bg-blue-700 ${isActive('/admin/cars')}`}
                >
                  Manage Cars
                </Link>
                <Link
                  to="/admin/bookings"
                  className={`px-3 py-2 rounded-md transition-colors hover:bg-blue-700 ${isActive('/admin/bookings')}`}
                >
                  Manage Bookings
                </Link>
                <Link
                  to="/admin/users"
                  className={`px-3 py-2 rounded-md transition-colors hover:bg-blue-700 ${isActive('/admin/users')}`}
                >
                  Manage Users
                </Link>
              </>
            )}
            
            <div className="relative group">
              <button className="flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-blue-700 transition-colors">
                <span className="hidden sm:inline">{user.name}</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="px-4 py-2 text-sm text-gray-700 border-b">
                  <div className="font-medium">{user.name}</div>
                  <div className="text-gray-500">{user.email}</div>
                  <div className="text-xs text-blue-600 capitalize">{user.role}</div>
                </div>
                <Link
                  to="/profile"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Profile Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;