import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');
    const capacity = searchParams.get('capacity');
    
    let sql = `
      SELECT r.*, 
        CASE 
          WHEN EXISTS (
            SELECT 1 FROM bookings b 
            WHERE b.room_id = r.id 
            AND b.status != 'cancelled'
            AND daterange(b.check_in, b.check_out, '[]') && daterange($1::date, $2::date, '[]')
          ) THEN false
          ELSE true
        END as is_available_for_dates
      FROM rooms r
      WHERE ($3::int IS NULL OR r.capacity >= $3::int)
      ORDER BY r.price_per_night
    `;
    
    const result = await query(sql, [checkIn || null, checkOut || null, capacity || null]);
    
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching rooms:', error);
    return NextResponse.json(
      { error: 'Ошибка при загрузке номеров' },
      { status: 500 }
    );
  }
}