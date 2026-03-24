import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="relative bg-indigo-800 text-white">
        <div className="absolute inset-0 bg-black opacity-50"></div>
        <div className="relative container mx-auto px-4 py-24 text-center">
          <h1 className="text-5xl font-bold mb-4">
            Добро пожаловать в гостиницу "Люкс"
          </h1>
          <p className="text-xl mb-8">
            Комфорт и уют в самом сердце города
          </p>
          <Link
            href="/rooms"
            className="inline-block bg-white text-indigo-800 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Забронировать номер
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-4xl mb-4">🏨</div>
            <h3 className="text-xl font-bold mb-2">Комфортные номера</h3>
            <p className="text-gray-600">
              Современные номера с видом на город
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-4xl mb-4">🍽️</div>
            <h3 className="text-xl font-bold mb-2">Ресторан</h3>
            <p className="text-gray-600">
              Вкусные завтраки и изысканная кухня
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-4xl mb-4">💆</div>
            <h3 className="text-xl font-bold mb-2">Спа-центр</h3>
            <p className="text-gray-600">
              Отдых и восстановление сил
            </p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-indigo-700 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Готовы к отдыху?
          </h2>
          <p className="text-xl mb-8">
            Забронируйте номер прямо сейчас и получите скидку 10%
          </p>
          <Link
            href="/register"
            className="inline-block bg-white text-indigo-800 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Зарегистрироваться
          </Link>
        </div>
      </div>
    </div>
  );
}