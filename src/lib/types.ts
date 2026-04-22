export interface BugReport {
  title: string;
  description: string;
  stepsToReproduce: string[];
  expectedBehavior: string;
  actualBehavior: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  environment: string;
}

export interface JiraConfig {
  baseUrl: string;
  email: string;
  apiToken: string;
  projectKey: string;
  issueType: string;
}

export interface Settings {
  groqApiKey: string;
  jira: JiraConfig;
}

export interface TestResult {
  success: boolean;
  message: string;
  projectName?: string;
  issueTypes?: string[];
}