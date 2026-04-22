import { NextRequest, NextResponse } from 'next/server';
import { testGroqConnection } from '@/lib/groq';

export async function POST(request: NextRequest) {
  try {
    const { apiKey } = await request.json();

    if (!apiKey) {
      return NextResponse.json({ error: 'API key is required' }, { status: 400 });
    }

    const result = await testGroqConnection(apiKey);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error testing Groq connection:', error);
    return NextResponse.json(
      { success: false, message: 'Test failed' },
      { status: 500 }
    );
  }
}