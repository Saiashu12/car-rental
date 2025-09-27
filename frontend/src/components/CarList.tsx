import React, { useState, useEffect } from 'react';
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
  imageUrl?: string;
}

interface BookingFormData {
  start_date: string;
  end_date: string;
}

const CarList: React.FC = () => {
  const { user } = useAuth();
  const { apiCall } = useApi();
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingCar, setBookingCar] = useState<Car | null>(null);
  const [bookingForm, setBookingForm] = useState<BookingFormData>({
    start_date: '',
    end_date: '',
  });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ✅ Fetch cars whenever user changes (important for relogin)
  useEffect(() => {
    if (user?.city_id) {
      fetchCars();
    } else {
      setCars([]);
      setLoading(false);
    }
  }, [user]);

  const fetchCars = async () => {
    try {
      if (!user?.city_id) return;
      setLoading(true);
      const response = await apiCall('GET', `/cars/city/${user.city_id}?status=available`);
      setCars(response.cars || []);
    } catch (error: any) {
      console.error('Error fetching cars:', error);
      setCars([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBookingForm({
      ...bookingForm,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const calculateDays = () => {
    if (!bookingForm.start_date || !bookingForm.end_date) return 0;
    const start = new Date(bookingForm.start_date);
    const end = new Date(bookingForm.end_date);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const calculateTotal = () => {
    if (!bookingCar) return 0;
    return calculateDays() * bookingCar.price_per_day;
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingCar) return;

    setBookingLoading(true);
    setError('');

    try {
      await apiCall('POST', '/bookings', {
        car_id: bookingCar._id,
        start_date: bookingForm.start_date,
        end_date: bookingForm.end_date,
      });

      setSuccess('Booking created successfully!');
      setBookingCar(null);
      setBookingForm({ start_date: '', end_date: '' });
      fetchCars(); // refresh list after booking
    } catch (error: any) {
      setError(error.message);
    } finally {
      setBookingLoading(false);
    }
  };

  const openBookingModal = (car: Car) => {
    setBookingCar(car);
    setError('');
    setSuccess('');
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    setBookingForm({
      start_date: today.toISOString().split('T')[0],
      end_date: tomorrow.toISOString().split('T')[0],
    });
  };

  const closeBookingModal = () => {
    setBookingCar(null);
    setBookingForm({ start_date: '', end_date: '' });
    setError('');
    setSuccess('');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-64 bg-gray-300 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Available Cars</h1>
        <p className="text-gray-600 mt-2">
          Browse and book cars available in {user?.city_name || 'your city'}
        </p>
      </div>

      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      {cars.length === 0 ? (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-gray-500 mt-4 text-lg">No cars available in your city</p>
          <p className="text-gray-400 text-sm">Check back later for new additions</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cars.map((car) => (
            <div key={car._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              {/* Car Image */}
              <div className="h-48 bg-gray-200 relative">
                {car.imageUrl ? (
                  <img
                    src={car.imageUrl}
                    alt={`${car.brand} ${car.model}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </div>
              
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {car.brand} {car.model}
                    </h3>
                    <p className="text-gray-600">{car.city_id?.name || 'Unknown City'}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">
                      ${car.price_per_day}
                    </div>
                    <div className="text-sm text-gray-500">per day</div>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-400 rounded-full mr-2"></div>
                    <span className="text-sm text-green-600 font-medium">Available</span>
                  </div>
                  
                  <button
                    onClick={() => openBookingModal(car)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {bookingCar && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                Book {bookingCar.brand} {bookingCar.model}
              </h3>
              <button
                onClick={closeBookingModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {bookingCar.imageUrl && (
              <div className="mb-4">
                <div className="h-32 rounded-lg overflow-hidden bg-gray-100">
                  <img
                    src={bookingCar.imageUrl}
                    alt={`${bookingCar.brand} ${bookingCar.model}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleBooking} className="space-y-4">
              <div>
                <label htmlFor="start_date" className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  id="start_date"
                  name="start_date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={bookingForm.start_date}
                  onChange={handleBookingFormChange}
                />
              </div>

              <div>
                <label htmlFor="end_date" className="block text-sm font-medium text-gray-700 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  id="end_date"
                  name="end_date"
                  required
                  min={bookingForm.start_date || new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={bookingForm.end_date}
                  onChange={handleBookingFormChange}
                />
              </div>

              {bookingForm.start_date && bookingForm.end_date && (
                <div className="bg-gray-50 p-3 rounded-md">
                  <div className="flex justify-between text-sm">
                    <span>Duration:</span>
                    <span>{calculateDays()} days</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Price per day:</span>
                    <span>${bookingCar.price_per_day}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-lg mt-2 pt-2 border-t">
                    <span>Total:</span>
                    <span className="text-blue-600">${calculateTotal()}</span>
                  </div>
                </div>
              )}

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={closeBookingModal}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingLoading || !bookingForm.start_date || !bookingForm.end_date}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {bookingLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Booking...
                    </div>
                  ) : (
                    'Confirm Booking'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CarList;
