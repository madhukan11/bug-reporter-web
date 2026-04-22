import { NextRequest, NextResponse } from 'next/server';
import { analyzeScreenshot } from '@/lib/groq';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('image') as File;

    if (!file) {
      return NextResponse.json({ error: 'No image file provided' }, { status: 400 });
    }

    const apiKey = formData.get('apiKey') as string;
    if (!apiKey) {
      return NextResponse.json({ error: 'Groq API key required' }, { status: 400 });
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString('base64');

    const visualDescription = await analyzeScreenshot(base64, apiKey);

    return NextResponse.json({ visualDescription });
  } catch (error) {
    console.error('Error analyzing screenshot:', error);
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `Failed to analyze screenshot: ${message}` },
      { status: 500 }
    );
  }
}