import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import { query } from '@/lib/db';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.cookies.get('token')?.value;
    const user = await getUserFromToken(token!);
    
    if (!user) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
    }
    
    const bookingId = parseInt((await params).id);
    
    // Проверяем, принадлежит ли бронирование пользователю
    const checkResult = await query(
      'SELECT user_id FROM bookings WHERE id = $1',
      [bookingId]
    );
    
    if (checkResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Бронирование не найдено' },
        { status: 404 }
      );
    }
    
    if (checkResult.rows[0].user_id !== user.id) {
      return NextResponse.json(
        { error: 'Нет доступа к этому бронированию' },
        { status: 403 }
      );
    }
    
    await query(
      'UPDATE bookings SET status = $1 WHERE id = $2',
      ['cancelled', bookingId]
    );
    
    return NextResponse.json({ message: 'Бронирование отменено' });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    return NextResponse.json(
      { error: 'Ошибка при отмене бронирования' },
      { status: 500 }
    );
  }
}