'use client';

import { useState } from 'react';

interface CancelBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  bookingNumber: string;
  checkInDate: string;
  totalPrice: number;
  isLoading?: boolean;
}

export default function CancelBookingModal({
  isOpen,
  onClose,
  onConfirm,
  bookingNumber,
  checkInDate,
  totalPrice,
  isLoading = false,
}: CancelBookingModalProps) {
  const [confirmed, setConfirmed] = useState(false);
  
  if (!isOpen) return null;
  
  const checkIn = new Date(checkInDate);
  const now = new Date();
  const hoursUntilCheckIn = Math.ceil((checkIn.getTime() - now.getTime()) / (1000 * 60 * 60));
  const isLessThan24Hours = hoursUntilCheckIn < 24 && hoursUntilCheckIn > 0;
  const cancellationFee = isLessThan24Hours ? totalPrice * 0.5 : 0;
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Отмена бронирования</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-yellow-700">
                    Вы действительно хотите отменить бронирование номера {bookingNumber}?
                  </p>
                </div>
              </div>
            </div>
            
            {isLessThan24Hours && (
              <div className="bg-red-50 border-l-4 border-red-400 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700">
                      До заезда осталось менее 24 часов. При отмене будет удержан штраф в размере 50% от стоимости.
                    </p>
                    <p className="text-sm font-bold text-red-700 mt-2">
                      Сумма штрафа: {cancellationFee.toLocaleString()} ₽
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Номер:</span>
                <span className="font-semibold">{bookingNumber}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Дата заезда:</span>
                <span className="font-semibold">
                  {new Date(checkInDate).toLocaleDateString('ru-RU')}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t">
                <span className="text-gray-900 font-bold">Стоимость бронирования:</span>
                <span className="text-xl font-bold text-indigo-600">
                  {totalPrice.toLocaleString()} ₽
                </span>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="confirm"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
              />
              <label htmlFor="confirm" className="text-sm text-gray-700">
                Я понимаю, что отмена бронирования является окончательной{isLessThan24Hours && ' и может повлечь штраф'}
              </label>
            </div>
          </div>
          
          <div className="flex gap-4 mt-6">
            <button
              onClick={onConfirm}
              disabled={!confirmed || isLoading}
              className={`flex-1 py-2 rounded transition ${
                confirmed && !isLoading
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-gray-300 cursor-not-allowed text-gray-500'
              }`}
            >
              {isLoading ? 'Отмена...' : 'Да, отменить'}
            </button>
            <button
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400 transition"
            >
              Нет, вернуться
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}