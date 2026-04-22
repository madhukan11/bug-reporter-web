import { NextRequest, NextResponse } from 'next/server';
import { testJiraConnection } from '@/lib/jira';
import { JiraConfig } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const jiraConfig: JiraConfig = await request.json();

    if (!jiraConfig.baseUrl || !jiraConfig.email || !jiraConfig.apiToken || !jiraConfig.projectKey) {
      return NextResponse.json(
        { error: 'All Jira configuration fields are required' },
        { status: 400 }
      );
    }

    const result = await testJiraConnection(jiraConfig);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error testing Jira connection:', error);
    return NextResponse.json(
      { success: false, message: 'Test failed' },
      { status: 500 }
    );
  }
}