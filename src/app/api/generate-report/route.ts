import { NextRequest, NextResponse } from 'next/server';
import { generateReport } from '@/lib/groq';

export async function POST(request: NextRequest) {
  try {
    const { visualDescription, userNotes, apiKey } = await request.json();

    if (!visualDescription || !apiKey) {
      return NextResponse.json(
        { error: 'Visual description and API key are required' },
        { status: 400 }
      );
    }

    const bugReport = await generateReport(visualDescription, userNotes, apiKey);

    return NextResponse.json(bugReport);
  } catch (error) {
    console.error('Error generating report:', error);
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `Failed to generate bug report: ${message}` },
      { status: 500 }
    );
  }
}