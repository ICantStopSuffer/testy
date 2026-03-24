'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Room {
  id: number;
  room_number: string;
  type: string;
  price_per_night: number;
  capacity: number;
  description: string;
  image_url: string;
  is_available_for_dates: boolean;
}

export default function RoomsPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [capacity, setCapacity] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    const params = new URLSearchParams();
    if (checkIn) params.append('checkIn', checkIn);
    if (checkOut) params.append('checkOut', checkOut);
    if (capacity) params.append('capacity', capacity);

    const res = await fetch(`/api/rooms?${params}`);
    const data = await res.json();
    setRooms(data);
  };

  const handleBooking = async () => {
    if (!selectedRoom) return;

    const nights = Math.ceil(
      (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)
    );
    const totalPrice = nights * selectedRoom.price_per_night;

    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roomId: selectedRoom.id,
        checkIn,
        checkOut,
        totalPrice,
      }),
    });

    if (res.ok) {
      alert('Номер успешно забронирован!');
      setShowBookingModal(false);
      fetchRooms();
    } else {
      const data = await res.json();
      alert(data.error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Наши номера</h1>

      {/* Фильтры */}
      <div className="bg-white p-4 rounded-lg shadow mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="border rounded p-2"
            placeholder="Дата заезда"
          />
          <input
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="border rounded p-2"
            placeholder="Дата выезда"
          />
          <select
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="border rounded p-2"
          >
            <option value="">Количество гостей</option>
            <option value="1">1 гость</option>
            <option value="2">2 гостя</option>
            <option value="3">3 гостя</option>
            <option value="4">4 гостя</option>
          </select>
        </div>
        <button
          onClick={fetchRooms}
          className="mt-4 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Поиск
        </button>
      </div>

      {/* Список номеров */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((room) => (
          <div key={room.id} className="bg-white rounded-lg shadow overflow-hidden">
            <img
              src='https://mayak-samara.ru/upload/iblock/cf2/4zttqk4qw6n27o28zh63zohegz0pcc6e.jpg'
              alt={room.type}
              className="w-full h-48 object-cover"
            />
            <div className="p-4">
              <h3 className="text-xl font-semibold mb-2">
                Номер {room.room_number} - {room.type}
              </h3>
              <p className="text-gray-600 mb-2">{room.description}</p>
              <p className="text-sm text-gray-500">Вместимость: {room.capacity} чел.</p>
              <p className="text-2xl font-bold text-blue-600 mt-2">
                {room.price_per_night} ₽ / ночь
              </p>
              {checkIn && checkOut && Number.parseInt(capacity) <= room.capacity && (
                <button
                  onClick={() => {
                    setSelectedRoom(room);
                    setShowBookingModal(true);
                  }}
                  disabled={!room.is_available_for_dates}
                  className={`mt-4 w-full py-2 rounded ${
                    room.is_available_for_dates
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-gray-300 cursor-not-allowed text-gray-500'
                  }`}
                >
                  {room.is_available_for_dates ? 'Забронировать' : 'Нет мест'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Модальное окно бронирования */}
      {showBookingModal && selectedRoom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Подтверждение бронирования</h2>
            <p>Номер: {selectedRoom.room_number} - {selectedRoom.type}</p>
            <p>Даты: {checkIn} - {checkOut}</p>
            <p className="font-bold mt-2">
              Итого:{' '}
              {Math.ceil(
                (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
                  (1000 * 60 * 60 * 24)
              ) * selectedRoom.price_per_night}{' '}
              ₽
            </p>
            <div className="flex gap-4 mt-6">
              <button
                onClick={handleBooking}
                className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700"
              >
                Подтвердить
              </button>
              <button
                onClick={() => setShowBookingModal(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}