'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import RoomImage from '../../components/CancelBookingModal';
import CancelBookingModal from '@/components/CancelBookingModal';

interface Booking {
  id: number;
  room_id: number;
  room_number: string;
  type: string;
  capacity: number;
  price_per_night: number;
  check_in: string;
  check_out: string;
  total_price: string;
  status: string;
  created_at: string;
  image_url: string;
  cancellation_fee?: number;
}

export default function MyBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'past' | 'cancelled'>('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/bookings');
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    setCancellingId(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (res.ok) {
        await fetchBookings();
        setShowCancelModal(false);
        setSelectedBooking(null);
        
        // Показываем сообщение о штрафе если есть
        if (data.cancellationFee > 0) {
          alert(`Бронирование отменено. Удержан штраф: ${data.cancellationFee.toLocaleString()} ₽`);
        } else {
          alert('Бронирование успешно отменено');
        }
      } else {
        alert(data.error || 'Ошибка при отмене бронирования');
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      alert('Ошибка при отмене бронирования');
    } finally {
      setCancellingId(null);
    }
  };

  const getFilteredBookings = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return bookings.filter(booking => {
      const checkIn = new Date(booking.check_in);
      const checkOut = new Date(booking.check_out);
      
      switch (filter) {
        case 'active':
          return booking.status === 'confirmed' && checkOut >= today;
        case 'past':
          return booking.status === 'confirmed' && checkOut < today;
        case 'cancelled':
          return booking.status === 'cancelled';
        default:
          return true;
      }
    });
  };

  const getStatusColor = (status: string, checkOut: string) => {
    if (status === 'cancelled') return 'bg-red-100 text-red-800';
    
    const today = new Date();
    const checkoutDate = new Date(checkOut);
    
    if (checkoutDate < today) {
      return 'bg-gray-100 text-gray-800';
    }
    
    return 'bg-green-100 text-green-800';
  };

  const getStatusText = (status: string, checkOut: string) => {
    if (status === 'cancelled') return 'Отменено';
    
    const today = new Date();
    const checkoutDate = new Date(checkOut);
    
    if (checkoutDate < today) {
      return 'Завершено';
    }
    
    return 'Активно';
  };

  const canCancel = (booking: Booking) => {
    if (booking.status !== 'confirmed') return false;
    
    const checkIn = new Date(booking.check_in);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return checkIn >= today;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const calculateNights = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return nights;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Загрузка бронирований...</p>
        </div>
      </div>
    );
  }

  const filteredBookings = getFilteredBookings();
  const activeBookings = filteredBookings.filter(b => b.status === 'confirmed' && new Date(b.check_out) >= new Date());
  const totalSpent = bookings
    .filter(b => b.status === 'confirmed' && new Date(b.check_out) < new Date())
    .reduce((sum, b) => sum + Number.parseFloat(b.total_price), 0);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Мои бронирования</h1>
          <p className="text-gray-600 mt-2">
            Управляйте своими бронированиями и просматривайте историю проживания
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Всего бронирований</p>
                <p className="text-2xl font-bold text-gray-900">{bookings.length}</p>
              </div>
              <div className="bg-blue-100 rounded-full p-3">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Активные</p>
                <p className="text-2xl font-bold text-green-600">{activeBookings.length}</p>
              </div>
              <div className="bg-green-100 rounded-full p-3">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Завершенные</p>
                <p className="text-2xl font-bold text-gray-900">
                  {bookings.filter(b => b.status === 'confirmed' && new Date(b.check_out) < new Date()).length}
                </p>
              </div>
              <div className="bg-gray-100 rounded-full p-3">
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Всего потрачено</p>
                <p className="text-2xl font-bold text-purple-600">{totalSpent.toLocaleString()} ₽</p>
              </div>
              <div className="bg-purple-100 rounded-full p-3">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {[
                { id: 'all', label: 'Все', count: bookings.length },
                { id: 'active', label: 'Активные', count: activeBookings.length },
                { id: 'past', label: 'Завершенные', count: bookings.filter(b => b.status === 'confirmed' && new Date(b.check_out) < new Date()).length },
                { id: 'cancelled', label: 'Отмененные', count: bookings.filter(b => b.status === 'cancelled').length },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id as any)}
                  className={`py-4 px-6 text-sm font-medium border-b-2 ${
                    filter === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                  <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
                    {tab.count}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Bookings List */}
        {filteredBookings.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">Нет бронирований</h3>
            <p className="mt-1 text-sm text-gray-500">
              {filter === 'all'
                ? 'У вас пока нет бронирований'
                : `Нет ${filter === 'active' ? 'активных' : filter === 'past' ? 'завершенных' : 'отмененных'} бронирований`}
            </p>
            <div className="mt-6">
              <button
                onClick={() => router.push('/rooms')}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Забронировать номер
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="md:flex">
                  {/* Image */}
                  <div className="md:w-1/3">
                    <img
                      src="https://mayak-samara.ru/upload/iblock/cf2/4zttqk4qw6n27o28zh63zohegz0pcc6e.jpg"
                      alt={`Номер ${booking.room_number}`}
                      className="h-48 w-full object-cover md:h-full"
                    />
                  </div>

                  {/* Details */}
                  <div className="p-6 md:w-2/3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">
                          Номер {booking.room_number}
                        </h3>
                        <p className="text-gray-600">{booking.type}</p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                          booking.status,
                          booking.check_out
                        )}`}
                      >
                        {getStatusText(booking.status, booking.check_out)}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Дата заезда</p>
                        <p className="font-medium">{formatDate(booking.check_in)}</p>
                        <p className="text-sm text-gray-500 mt-2">Время заезда: 14:00</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Дата выезда</p>
                        <p className="font-medium">{formatDate(booking.check_out)}</p>
                        <p className="text-sm text-gray-500 mt-2">Время выезда: 12:00</p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Количество ночей</p>
                        <p className="font-medium">
                          {calculateNights(booking.check_in, booking.check_out)} ночей
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Вместимость</p>
                        <p className="font-medium">До {booking.capacity} гостей</p>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm text-gray-500">Стоимость за ночь</p>
                          <p className="text-lg font-semibold text-gray-900">
                            {booking.price_per_night.toLocaleString()} ₽
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-500">Общая стоимость</p>
                          <p className="text-2xl font-bold text-indigo-600">
                            {booking.total_price.toLocaleString()} ₽
                          </p>
                        </div>
                      </div>
                    </div>

                    {booking.status === 'confirmed' && new Date(booking.check_out) >= new Date() && (
                      <div className="mt-4 flex justify-end space-x-3">
                        {canCancel(booking) ? (
                          <button
                            onClick={() => {
                              setSelectedBooking(booking);
                              setShowCancelModal(true);
                            }}
                            disabled={cancellingId === booking.id}
                            className="px-4 py-2 border border-red-300 text-red-700 rounded-md hover:bg-red-50 transition disabled:opacity-50"
                          >
                            {cancellingId === booking.id ? 'Отмена...' : 'Отменить бронирование'}
                          </button>
                        ) : (
                          <button
                            disabled
                            className="px-4 py-2 border border-gray-300 text-gray-400 rounded-md cursor-not-allowed"
                            title="Нельзя отменить бронирование с прошедшей датой заезда"
                          >
                            Отмена недоступна
                          </button>
                        )}
                      </div>
                    )}

                    {booking.status === 'confirmed' && new Date(booking.check_out) < new Date() && (
                      <div className="mt-4">
                        <button
                          onClick={() => router.push(`/reviews?roomId=${booking.room_id}`)}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition"
                        >
                          Оставить отзыв
                        </button>
                      </div>
                    )}
                    
                    {booking.status === 'confirmed' && new Date(booking.check_out) >= new Date() && (
                        <button
                        onClick={() => {
                            // Открыть модальное окно отмены
                            const confirmCancel = window.confirm('Вы уверены, что хотите отменить бронирование?');
                            if (confirmCancel) {
                            fetch(`/api/bookings/${booking.id}`, { method: 'DELETE' })
                                .then(() => fetchBookings())
                                .catch(console.error);
                            }
                        }}
                        className="text-red-600 hover:text-red-900"
                        >
                        Отменить
                        </button>
                    )}

                    {booking.status === 'cancelled' && booking.cancellation_fee && booking.cancellation_fee > 0 && (
                      <div className="mt-4 p-3 bg-red-50 rounded-md">
                        <p className="text-sm text-red-700">
                          При отмене удержан штраф: {booking.cancellation_fee.toLocaleString()} ₽
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cancel Booking Modal */}
      {selectedBooking && (
        <CancelBookingModal
          isOpen={showCancelModal}
          onClose={() => {
            setShowCancelModal(false);
            setSelectedBooking(null);
          }}
          onConfirm={() => handleCancelBooking(selectedBooking.id)}
          bookingNumber={selectedBooking.room_number}
          checkInDate={selectedBooking.check_in}
          totalPrice={Number.parseFloat(selectedBooking.total_price)}
          isLoading={cancellingId === selectedBooking.id}
        />
      )}
    </div>
  );
}