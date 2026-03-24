'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Booking {
  id: number;
  room_id: number;
  room_number: string;
  type: string;
  check_in: string;
  check_out: string;
  total_price: number;
  status: string;
  created_at: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetchUserData();
    fetchRecentBookings();
  }, []);

  const fetchUserData = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      }
    } catch (error) {
      console.error('Error fetching user:', error);
    }
  };

  const fetchRecentBookings = async () => {
    try {
      const res = await fetch('/api/bookings?limit=5');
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

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'Подтверждено';
      case 'cancelled':
        return 'Отменено';
      default:
        return 'Ожидание';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Загрузка...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Личный кабинет</h1>
            {user && (
              <p className="text-gray-600">
                Добро пожаловать, {user.full_name}!
              </p>
            )}
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => router.push('/rooms')}
              className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
            >
              Забронировать номер
            </button>
            <button
              onClick={() => router.push('/my-bookings')}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Все бронирования
            </button>
            <button
              onClick={() => router.push('/reviews')}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Отзывы
            </button>
            <button
              onClick={handleLogout}
              className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
            >
              Выйти
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Welcome Card */}
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg shadow p-6 text-white">
              <h2 className="text-2xl font-bold mb-2">Добро пожаловать!</h2>
              <p className="text-indigo-100 mb-4">
                Рады видеть вас снова. Выберите номер для бронирования или просмотрите ваши текущие бронирования.
              </p>
              <button
                onClick={() => router.push('/rooms')}
                className="bg-white text-indigo-600 px-6 py-2 rounded-lg font-semibold hover:bg-indigo-50 transition"
              >
                Забронировать сейчас
              </button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Быстрая информация</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Всего бронирований:</span>
                <span className="font-semibold">{bookings.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Активных:</span>
                <span className="font-semibold text-green-600">
                  {bookings.filter(b => b.status === 'confirmed' && new Date(b.check_out) >= new Date()).length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Завершенных:</span>
                <span className="font-semibold">
                  {bookings.filter(b => b.status === 'confirmed' && new Date(b.check_out) < new Date()).length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="mt-8">
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Последние бронирования</h2>
              <button
                onClick={() => router.push('/my-bookings')}
                className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
              >
                Все бронирования →
              </button>
            </div>
            
            {bookings.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-gray-500">У вас пока нет бронирований</p>
                <button
                  onClick={() => router.push('/rooms')}
                  className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700"
                >
                  Забронировать номер
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {bookings.slice(0, 5).map((booking) => (
                  <div key={booking.id} className="p-6 hover:bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          Номер {booking.room_number} - {booking.type}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(booking.check_in).toLocaleDateString('ru-RU')} -{' '}
                          {new Date(booking.check_out).toLocaleDateString('ru-RU')}
                        </p>
                        <p className="text-sm text-gray-600 mt-2">
                          Стоимость: {booking.total_price.toLocaleString()} ₽
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                          {getStatusText(booking.status)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}