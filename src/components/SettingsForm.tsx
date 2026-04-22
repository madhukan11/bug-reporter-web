'use client';

import { useState, useEffect } from 'react';
import { Settings, TestResult } from '@/lib/types';
import { Settings as SettingsIcon, ExternalLink } from 'lucide-react';

interface SettingsFormProps {
  onSave: (settings: Settings) => void;
}

export default function SettingsForm({ onSave }: SettingsFormProps) {
  const defaultSettings: Settings = {
    groqApiKey: '',
    jira: {
      baseUrl: '',
      email: '',
      apiToken: '',
      projectKey: '',
      issueType: 'Bug',
    },
  };

  const [settings, setSettings] = useState<Settings>(defaultSettings);

  const [groqTestResult, setGroqTestResult] = useState<TestResult | null>(null);
  const [jiraTestResult, setJiraTestResult] = useState<TestResult | null>(null);
  const [isTestingGroq, setIsTestingGroq] = useState(false);
  const [isTestingJira, setIsTestingJira] = useState(false);

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('bugReporterSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings({
          ...defaultSettings,
          ...parsed,
          jira: {
            ...defaultSettings.jira,
            ...parsed.jira,
          },
        });
      } catch (error) {
        console.error('Failed to parse saved settings:', error);
      }
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('bugReporterSettings', JSON.stringify(settings));
    onSave(settings);
    alert('Settings saved successfully!');
  };

  const testGroqConnection = async () => {
    setIsTestingGroq(true);
    setGroqTestResult(null);

    try {
      const response = await fetch('/api/test-groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: settings.groqApiKey }),
      });

      const result = await response.json();
      setGroqTestResult(result);
    } catch (error) {
      setGroqTestResult({
        success: false,
        message: 'Connection failed',
      });
    } finally {
      setIsTestingGroq(false);
    }
  };

  const testJiraConnection = async () => {
    setIsTestingJira(true);
    setJiraTestResult(null);

    try {
      const response = await fetch('/api/test-jira', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings.jira),
      });

      const result = await response.json();
      setJiraTestResult(result);
    } catch (error) {
      setJiraTestResult({
        success: false,
        message: 'Connection failed',
      });
    } finally {
      setIsTestingJira(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
      <div className="flex items-center gap-3 mb-8">
        <SettingsIcon className="h-8 w-8 text-slate-900" />
        <h1 className="text-3xl font-bold text-slate-900">Configuration</h1>
      </div>

      {/* Groq API Section */}
      <div className="bg-white rounded-2xl shadow-md p-8 mb-6 border border-slate-200">
        <h2 className="text-xl font-semibold text-slate-900 mb-6">Groq API Configuration</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Groq API Key
            </label>
            <input
              type="password"
              value={settings.groqApiKey}
              onChange={(e) => setSettings({ ...settings, groqApiKey: e.target.value })}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:border-transparent transition-all"
              placeholder="Enter your Groq API key"
            />
            <p className="text-sm text-slate-600 mt-2">
              Get your API key from{' '}
              <a
                href="https://console.groq.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 font-semibold inline-flex items-center gap-1"
              >
                Groq Console <ExternalLink className="h-3 w-3" />
              </a>
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={testGroqConnection}
              disabled={!settings.groqApiKey || isTestingGroq}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold shadow-sm hover:shadow-md"
            >
              {isTestingGroq ? 'Testing...' : 'Test Connection'}
            </button>

            {groqTestResult && (
              <span className={`text-sm ${groqTestResult.success ? 'text-green-600' : 'text-red-600'}`}>
                {groqTestResult.success ? '✓ Connected' : '✗ Failed'}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Jira Configuration Section */}
      <div className="bg-white rounded-2xl shadow-md p-8 mb-6 border border-slate-200">
        <h2 className="text-xl font-semibold text-slate-900 mb-6">Jira Connection Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Project Key
            </label>
            <input
              type="text"
              value={settings.jira.projectKey}
              onChange={(e) => setSettings({
                ...settings,
                jira: { ...settings.jira, projectKey: e.target.value }
              })}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:border-transparent transition-all"
              placeholder="e.g., BUG, QA, PROJ"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Issue Type
            </label>
            <input
              type="text"
              value={settings.jira.issueType}
              onChange={(e) => setSettings({
                ...settings,
                jira: { ...settings.jira, issueType: e.target.value }
              })}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:border-transparent transition-all"
              placeholder="Bug"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Connection URL
            </label>
            <input
              type="url"
              value={settings.jira.baseUrl}
              onChange={(e) => setSettings({
                ...settings,
                jira: { ...settings.jira, baseUrl: e.target.value }
              })}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:border-transparent transition-all"
              placeholder="https://yourcompany.atlassian.net"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Email
            </label>
            <input
              type="email"
              value={settings.jira.email}
              onChange={(e) => setSettings({
                ...settings,
                jira: { ...settings.jira, email: e.target.value }
              })}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:border-transparent transition-all"
              placeholder="your.email@company.com"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              API Token
            </label>
            <input
              type="password"
              value={settings.jira.apiToken}
              onChange={(e) => setSettings({
                ...settings,
                jira: { ...settings.jira, apiToken: e.target.value }
              })}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:border-transparent transition-all"
              placeholder="Enter your Jira API token"
            />
          </div>
        </div>

        <div className="flex items-center gap-4 mt-4">
          <button
            onClick={testJiraConnection}
            disabled={!settings.jira.baseUrl || !settings.jira.email || !settings.jira.apiToken || !settings.jira.projectKey || isTestingJira}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold shadow-sm hover:shadow-md"
          >
            {isTestingJira ? 'Testing...' : 'Test Jira Connection'}
          </button>

          {jiraTestResult && (
            <div className="space-y-2">
              <span className={`text-sm ${jiraTestResult.success ? 'text-green-600' : 'text-red-600'}`}>
                {jiraTestResult.success ? '✓ Connected' : '✗ Failed'}
              </span>
              <p className="text-sm text-gray-600">{jiraTestResult.message}</p>
              {jiraTestResult.issueTypes && jiraTestResult.issueTypes.length > 0 && (
                <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
                  <p className="text-sm font-medium text-gray-700">Valid issue types for this project:</p>
                  <p className="text-sm text-gray-600">{jiraTestResult.issueTypes.join(', ')}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
        >
          Save Settings
        </button>
      </div>
    </div>
  );
}