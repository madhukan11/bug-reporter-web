import { BugReport, JiraConfig, TestResult } from './types';

export async function createJiraTicket(
  bugReport: BugReport,
  imageBase64s: string[],
  config: JiraConfig
): Promise<{ ticketId: string; ticketUrl: string }> {
  const auth = btoa(`${config.email}:${config.apiToken}`);
  const baseUrl = config.baseUrl.replace(/\/+$/, '');
  const issueType = config.issueType?.trim() || 'Bug';

  // Create the issue
  const issueData = {
    fields: {
      project: { key: config.projectKey },
      summary: bugReport.title,
      description: {
        type: 'doc',
        version: 1,
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: `Description: ${bugReport.description}` }],
          },
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Steps to Reproduce:' }],
          },
          ...bugReport.stepsToReproduce.map((step) => ({
            type: 'paragraph',
            content: [{ type: 'text', text: `- ${step}` }],
          })),
          {
            type: 'paragraph',
            content: [{ type: 'text', text: `Expected Behavior: ${bugReport.expectedBehavior}` }],
          },
          {
            type: 'paragraph',
            content: [{ type: 'text', text: `Actual Behavior: ${bugReport.actualBehavior}` }],
          },
          {
            type: 'paragraph',
            content: [{ type: 'text', text: `Severity: ${bugReport.severity}` }],
          },
          {
            type: 'paragraph',
            content: [{ type: 'text', text: `Environment: ${bugReport.environment}` }],
          },
        ],
      },
      issuetype: { name: issueType },
    },
  };

  const createResponse = await fetch(`${baseUrl}/rest/api/3/issue`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(issueData),
  });

  if (!createResponse.ok) {
    const errorText = await createResponse.text().catch(() => null);
    throw new Error(`Failed to create Jira issue: ${createResponse.statusText}${errorText ? ` - ${errorText}` : ''}`);
  }

  const createData = await createResponse.json();
  const issueKey = createData.key;

  // Attach the screenshots
  for (let i = 0; i < imageBase64s.length; i++) {
    const formData = new FormData();
    const imageBuffer = Buffer.from(imageBase64s[i], 'base64');
    const blob = new Blob([imageBuffer], { type: 'image/png' });
    formData.append('file', blob, `screenshot-${i + 1}.png`);

    const attachResponse = await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/attachments`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'X-Atlassian-Token': 'no-check',
      },
      body: formData,
    });

    if (!attachResponse.ok) {
      throw new Error(`Failed to attach screenshot ${i + 1}: ${attachResponse.statusText}`);
    }
  }

  return {
    ticketId: issueKey,
    ticketUrl: `${config.baseUrl}/browse/${issueKey}`,
  };
}

export async function testJiraConnection(config: JiraConfig): Promise<TestResult> {
  const auth = btoa(`${config.email}:${config.apiToken}`);
  const baseUrl = config.baseUrl.replace(/\/+$/, '');

  try {
    const response = await fetch(
      `${baseUrl}/rest/api/3/issue/createmeta?projectKeys=${encodeURIComponent(
        config.projectKey
      )}&expand=projects.issuetypes`,
      {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Accept': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text().catch(() => null);
      return {
        success: false,
        message: `Failed to validate project: ${response.statusText}${errorText ? ` - ${errorText}` : ''}`,
      };
    }

    const data = await response.json();
    const project = data.projects?.[0];
    const issueTypes = project?.issuetypes?.map((type: { name: string }) => type.name).filter(Boolean) ?? [];

    return {
      success: true,
      message: 'Jira connection successful',
      projectName: project?.name ?? config.projectKey,
      issueTypes,
    };
  } catch (error) {
    return {
      success: false,
      message: `Connection failed: ${error}`,
    };
  }
}