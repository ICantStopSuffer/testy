import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Гостиница "Люкс"',
  description: 'Комфортное проживание в центре города',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body>
        <nav className="bg-white shadow-lg">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-center h-16">
              <Link href="/" className="text-xl font-bold text-gray-800">
                Гостиница "Люкс"
              </Link>
              <div className="flex space-x-4">
                <Link href="/rooms" className="text-gray-600 hover:text-gray-900">
                  Номера
                </Link>
                <Link href="/reviews" className="text-gray-600 hover:text-gray-900">
                  Отзывы
                </Link>
                <Link href="/my-bookings" className="text-gray-600 hover:text-gray-900">
                  Мои бронирования
                </Link>
                <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
                  Личный кабинет
                </Link>
              </div>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}