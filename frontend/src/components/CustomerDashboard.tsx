import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useApi } from '../contexts/ApiContext';

interface Car {
  _id: string;
  model: string;
  brand: string;
  price_per_day: number;
  status: string;
  city_id: {
    _id: string;
    name: string;
  };
}

interface Booking {
  _id: string;
  car_id: {
    _id: string;
    model: string;
    brand: string;
    price_per_day: number;
  };
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
  city_id: {
    _id: string;
    name: string;
  };
}

const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { apiCall } = useApi();
  const [availableCars, setAvailableCars] = useState<Car[]>([]);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      if (user?.city_id) {
        // Fetch available cars in user's city
        const carsResponse = await apiCall('GET', `/cars/city/${user.city_id}?status=available`);
        setAvailableCars(carsResponse.cars.slice(0, 6)); // Show only first 6 cars
      }

      const bookingsResponse = await apiCall('GET', '/bookings/my-bookings');
      setRecentBookings(bookingsResponse.bookings.slice(0, 5)); // Show only recent 5 bookings
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-64 bg-gray-300 rounded"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600 mt-2">
          You're browsing cars in {user?.city_name || 'your city'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">Available Cars</h2>
            <Link
              to="/cars"
              className="text-blue-600 hover:text-blue-500 text-sm font-medium"
            >
              View All →
            </Link>
          </div>
          <div className="p-6">
            {availableCars.length === 0 ? (
              <div className="text-center py-8">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-gray-500 mt-2">No cars available in your city</p>
              </div>
            ) : (
              <div className="space-y-4">
                {availableCars.map((car) => (
                  <div key={car._id} className="flex justify-between items-center p-4 border border-gray-200 rounded-lg">
                    <div>
                      <h3 className="font-medium text-gray-900">{car.brand} {car.model}</h3>
                      <p className="text-sm text-gray-500">{car.city_id.name}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-gray-900">${car.price_per_day}/day</div>
                      <div className="text-sm text-green-600">Available</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Bookings Section */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">Recent Bookings</h2>
            <Link
              to="/bookings"
              className="text-blue-600 hover:text-blue-500 text-sm font-medium"
            >
              View All →
            </Link>
          </div>
          <div className="p-6">
            {recentBookings.length === 0 ? (
              <div className="text-center py-8">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0h6m-6 0V5a2 2 0 00-2 2v6a2 2 0 002 2h2m4-8v8a2 2 0 01-2 2h-2m0-4h.01" />
                </svg>
                <p className="text-gray-500 mt-2">No bookings yet</p>
                <Link
                  to="/cars"
                  className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Book Your First Car
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentBookings.map((booking) => (
                  <div key={booking._id} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          {booking.car_id.brand} {booking.car_id.model}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {new Date(booking.start_date).toLocaleDateString()} - {new Date(booking.end_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold text-gray-900">${booking.total_price}</div>
                        <div className={`text-sm font-medium ${
                          booking.status === 'active' ? 'text-green-600' :
                          booking.status === 'completed' ? 'text-blue-600' :
                          'text-red-600'
                        }`}>
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link
          to="/cars"
          className="bg-blue-600 text-white rounded-lg p-6 hover:bg-blue-700 transition-colors text-center"
        >
          <svg className="mx-auto h-8 w-8 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <h3 className="text-lg font-medium">Browse Cars</h3>
          <p className="text-blue-100 text-sm mt-1">Find the perfect car for your trip</p>
        </Link>

        <Link
          to="/bookings"
          className="bg-green-600 text-white rounded-lg p-6 hover:bg-green-700 transition-colors text-center"
        >
          <svg className="mx-auto h-8 w-8 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h3 className="text-lg font-medium">My Bookings</h3>
          <p className="text-green-100 text-sm mt-1">View and manage your reservations</p>
        </Link>

        <Link
          to="/profile"
          className="bg-purple-600 text-white rounded-lg p-6 hover:bg-purple-700 transition-colors text-center"
        >
          <svg className="mx-auto h-8 w-8 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <h3 className="text-lg font-medium">Profile</h3>
          <p className="text-purple-100 text-sm mt-1">Update your account settings</p>
        </Link>
      </div>
    </div>
  );
};

export default CustomerDashboard;