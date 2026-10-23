import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const DEFAULT_SETTINGS = {
  id: 'contact',
  whatsapp_number: '2349065440091',
  phone_display: '+234 906 544 0091',
  email: 'contact@mgrcouture.com',
};

function getSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  return createClient(url, key);
}

export async function GET() {
  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from('contact_settings')
      .select('*')
      .eq('id', 'contact')
      .maybeSingle();

    if (error) {
      const isMissingTable =
        error.message?.includes('Could not find') ||
        error.code === '42P01' ||
        error.message?.includes('schema cache');

      return NextResponse.json({
        ...DEFAULT_SETTINGS,
        isDefault: true,
        tableMissing: isMissingTable,
      });
    }

    if (!data) {
      return NextResponse.json({
        ...DEFAULT_SETTINGS,
        isDefault: true,
        tableMissing: false,
      });
    }

    return NextResponse.json({
      id: data.id,
      whatsapp_number: data.whatsapp_number || DEFAULT_SETTINGS.whatsapp_number,
      phone_display: data.phone_display || DEFAULT_SETTINGS.phone_display,
      email: data.email || DEFAULT_SETTINGS.email,
      isDefault: false,
      tableMissing: false,
    });
  } catch (err) {
    console.error('Error fetching contact settings:', err);
    return NextResponse.json({
      ...DEFAULT_SETTINGS,
      isDefault: true,
      tableMissing: false,
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawNumber = body.whatsapp_number || '';
    const phoneDisplay = body.phone_display || '';
    const email = body.email || '';

    // Sanitize whatsapp number: strip all non-numeric characters (spaces, +, -, (), etc.)
    const cleanNumber = rawNumber.toString().replace(/\D/g, '');

    if (!cleanNumber || cleanNumber.length < 7) {
      return NextResponse.json(
        { error: 'INVALID_NUMBER', message: 'Please provide a valid international WhatsApp phone number (minimum 7 digits).' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from('contact_settings')
      .upsert(
        {
          id: 'contact',
          whatsapp_number: cleanNumber,
          phone_display: phoneDisplay.trim() || `+${cleanNumber}`,
          email: email.trim() || DEFAULT_SETTINGS.email,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select()
      .single();

    if (error) {
      const isMissingTable =
        error.message?.includes('Could not find') ||
        error.code === '42P01' ||
        error.message?.includes('schema cache');

      if (isMissingTable) {
        return NextResponse.json(
          {
            error: 'TABLE_NOT_FOUND',
            message: 'Database table contact_settings is not initialized yet in Supabase.',
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { error: 'DATABASE_ERROR', message: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      settings: data,
    });
  } catch (err: unknown) {
    console.error('Error updating contact settings:', err);
    const msg = err instanceof Error ? err.message : 'Unknown server error';
    return NextResponse.json({ error: 'SERVER_ERROR', message: msg }, { status: 500 });
  }
}
