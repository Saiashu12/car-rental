import React, { useState, useEffect } from 'react';
import { useApi } from '../contexts/ApiContext';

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
  status: 'active' | 'completed' | 'cancelled';
  city_id: {
    _id: string;
    name: string;
  };
  createdAt: string;
}

const BookingHistory: React.FC = () => {
  const { apiCall } = useApi();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingBooking, setCancellingBooking] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await apiCall('GET', '/bookings/my-bookings');
      setBookings(response.bookings);
    } catch (error: any) {
      console.error('Error fetching bookings:', error);
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    setCancellingBooking(bookingId);
    setError('');
    setSuccess('');

    try {
      await apiCall('PUT', `/bookings/${bookingId}/cancel`);
      setSuccess('Booking cancelled successfully');
      
      // Update the booking status 
      setBookings(bookings.map(booking => 
        booking._id === bookingId 
          ? { ...booking, status: 'cancelled' as const }
          : booking
      ));
    } catch (error: any) {
      setError(error.message);
    } finally {
      setCancellingBooking(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'completed':
        return 'text-blue-600 bg-blue-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const canCancelBooking = (booking: Booking) => {
    const startDate = new Date(booking.start_date);
    const today = new Date();
    return booking.status === 'active' && startDate > today;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateDays = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/3 mb-6"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-300 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
        <p className="text-gray-600 mt-2">
          View and manage your car rental reservations
        </p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0h6m-6 0V5a2 2 0 00-2 2v6a2 2 0 002 2h2m4-8v8a2 2 0 01-2 2h-2m0-4h.01" />
          </svg>
          <p className="text-gray-500 mt-4 text-lg">No bookings found</p>
          <p className="text-gray-400 text-sm">Book your first car to get started</p>
          <a
            href="/cars"
            className="inline-block mt-4 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Browse Cars
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map((booking) => (
            <div key={booking._id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">
                        {booking.car_id.brand} {booking.car_id.model}
                      </h3>
                      <p className="text-gray-600">{booking.city_id.name}</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Start Date:</span>
                      <div className="text-gray-900">{formatDate(booking.start_date)}</div>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">End Date:</span>
                      <div className="text-gray-900">{formatDate(booking.end_date)}</div>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Duration:</span>
                      <div className="text-gray-900">
                        {calculateDays(booking.start_date, booking.end_date)} days
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-lg font-semibold text-gray-900">
                      Total: ${booking.total_price}
                    </div>
                    <div className="text-sm text-gray-500 mt-2 sm:mt-0">
                      Booked on {formatDate(booking.createdAt)}
                    </div>
                  </div>
                </div>

                {canCancelBooking(booking) && (
                  <div className="mt-4 lg:mt-0 lg:ml-6">
                    <button
                      onClick={() => handleCancelBooking(booking._id)}
                      disabled={cancellingBooking === booking._id}
                      className="px-4 py-2 border border-red-300 text-red-700 rounded-md hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {cancellingBooking === booking._id ? (
                        <div className="flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-700 mr-2"></div>
                          Cancelling...
                        </div>
                      ) : (
                        'Cancel Booking'
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookingHistory;