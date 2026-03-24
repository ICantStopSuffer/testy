import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const roomId = searchParams.get('roomId');
    
    let sql = `
      SELECT r.*, u.full_name as user_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
    `;
    
    const params: any[] = [];
    
    if (roomId) {
      sql += ' WHERE r.room_id = $1';
      params.push(roomId);
    }
    
    sql += ' ORDER BY r.created_at DESC';
    
    const result = await query(sql, params);
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { error: 'Ошибка при загрузке отзывов' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    const user = await getUserFromToken(token!);
    
    if (!user) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
    }
    
    const { roomId, rating, comment } = await request.json();
    
    // Проверка, бронировал ли пользователь этот номер
    const bookingCheck = await query(
      `SELECT id FROM bookings 
       WHERE user_id = $1 AND room_id = $2 AND status = 'confirmed'`,
      [user.id, roomId]
    );
    
    if (bookingCheck.rows.length === 0) {
      return NextResponse.json(
        { error: 'Вы можете оставить отзыв только после проживания' },
        { status: 400 }
      );
    }
    
    const result = await query(
      `INSERT INTO reviews (user_id, room_id, rating, comment)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [user.id, roomId, rating, comment]
    );
    
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating review:', error);
    return NextResponse.json(
      { error: 'Ошибка при создании отзыва' },
      { status: 500 }
    );
  }
}