import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import { query } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    const user = await getUserFromToken(token!);
    
    if (!user) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
    }
    
    const { roomId, checkIn, checkOut, totalPrice } = await request.json();
    
    // Проверка доступности номера
    const availabilityCheck = await query(
      `SELECT id FROM bookings 
       WHERE room_id = $1 
       AND status != 'cancelled'
       AND daterange(check_in, check_out, '[]') && daterange($2::date, $3::date, '[]')`,
      [roomId, checkIn, checkOut]
    );
    
    if (availabilityCheck.rows.length > 0) {
      return NextResponse.json(
        { error: 'Номер уже забронирован на выбранные даты' },
        { status: 400 }
      );
    }
    
    const result = await query(
      `INSERT INTO bookings (user_id, room_id, check_in, check_out, total_price, status)
       VALUES ($1, $2, $3, $4, $5, 'confirmed')
       RETURNING *`,
      [user.id, roomId, checkIn, checkOut, totalPrice]
    );
    
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Booking error:', error);
    return NextResponse.json(
      { error: 'Ошибка при бронировании' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    const user = await getUserFromToken(token!);
    
    if (!user) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit');
    
    let sql = `
      SELECT b.*, r.room_number, r.type, r.capacity, r.price_per_night
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      WHERE b.user_id = $1
      ORDER BY b.created_at DESC
    `;
    
    const params: any[] = [user.id];
    
    if (limit) {
      sql += ` LIMIT $2`;
      params.push(parseInt(limit));
    }
    
    const result = await query(sql, params);
    
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json(
      { error: 'Ошибка при загрузке бронирований' },
      { status: 500 }
    );
  }
}