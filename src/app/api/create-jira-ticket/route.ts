import { NextRequest, NextResponse } from 'next/server';
import { createJiraTicket } from '@/lib/jira';
import { BugReport, JiraConfig } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const { bugReport, imageBase64s, jiraConfig }: {
      bugReport: BugReport;
      imageBase64s: string[];
      jiraConfig: JiraConfig;
    } = await request.json();

    if (!bugReport || !imageBase64s || imageBase64s.length === 0 || !jiraConfig) {
      return NextResponse.json(
        { error: 'Bug report, images, and Jira config are required' },
        { status: 400 }
      );
    }

    const result = await createJiraTicket(bugReport, imageBase64s, jiraConfig);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error creating Jira ticket:', error);
    return NextResponse.json(
      { error: `Failed to create Jira ticket: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  }
}