'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Review {
  id: number;
  user_id: number;
  room_id: number;
  rating: number;
  comment: string;
  created_at: string;
  user_name: string;
}

interface Room {
  id: number;
  room_number: string;
  type: string;
}

export default function ReviewsPage() {
  const router = useRouter();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReviews();
    fetchRooms();
  }, []);

  const fetchReviews = async () => {
    try {
      const res = await fetch('/api/reviews');
      const data = await res.json();
      setReviews(data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const fetchRooms = async () => {
    try {
      const res = await fetch('/api/rooms');
      const data = await res.json();
      setRooms(data);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomId) {
      setError('Выберите номер');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: selectedRoomId,
          rating,
          comment,
        }),
      });

      if (res.ok) {
        await fetchReviews();
        setShowForm(false);
        setComment('');
        setRating(5);
        setSelectedRoomId(null);
        alert('Отзыв успешно добавлен!');
      } else {
        const data = await res.json();
        setError(data.error || 'Ошибка при добавлении отзыва');
      }
    } catch {
      setError('Ошибка при добавлении отзыва');
    } finally {
      setLoading(false);
    }
  };

  const getRatingStars = (rating: number) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Отзывы гостей</h1>
            <p className="text-gray-600 mt-2">Что говорят наши гости о проживании</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            {showForm ? 'Отмена' : 'Оставить отзыв'}
          </button>
        </div>

        {/* Форма добавления отзыва */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold mb-4">Оставить отзыв</h2>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmitReview}>
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">
                  Номер
                </label>
                <select
                  value={selectedRoomId || ''}
                  onChange={(e) => setSelectedRoomId(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                >
                  <option value="">Выберите номер</option>
                  {rooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      Номер {room.room_number} - {room.type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">
                  Оценка
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-3xl ${
                        star <= rating ? 'text-yellow-400' : 'text-gray-300'
                      } hover:text-yellow-400 transition-colors`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">
                  Комментарий
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Поделитесь впечатлениями о проживании..."
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-indigo-400"
              >
                {loading ? 'Отправка...' : 'Отправить отзыв'}
              </button>
            </form>
          </div>
        )}

        {/* Список отзывов */}
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-500">Пока нет отзывов. Будьте первым!</p>
            </div>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{review.user_name}</h3>
                    <p className="text-sm text-gray-500">
                      Номер {rooms.find(r => r.id === review.room_id)?.room_number || review.room_id}
                    </p>
                  </div>
                  <div className="text-yellow-400 text-xl">
                    {getRatingStars(review.rating)}
                  </div>
                </div>
                <p className="text-gray-700 mb-3">{review.comment}</p>
                <p className="text-xs text-gray-400">
                  {new Date(review.created_at).toLocaleDateString('ru-RU')}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}