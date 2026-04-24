'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Settings } from 'lucide-react';
import DropZone from '@/components/DropZone';
import BugReportForm from '@/components/BugReportForm';
import StatusBanner from '@/components/StatusBanner';
import { BugReport, Settings as SettingsType } from '@/lib/types';

export default function Home() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [bugReport, setBugReport] = useState<BugReport | null>(null);
  const [userNotes, setUserNotes] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [status, setStatus] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
    ticketUrl?: string;
  } | null>(null);
  const [settings, setSettings] = useState<SettingsType | null>(null);

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('bugReporterSettings');
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (error) {
        console.error('Failed to parse saved settings:', error);
      }
    }
  }, []);

  const handleFileSelect = (files: File[]) => {
    setSelectedFiles(files);
    setBugReport(null);
    setStatus(null);
  };

  const analyzeAndGenerate = async () => {
    if (selectedFiles.length === 0 || !settings?.groqApiKey) {
      setStatus({
        type: 'error',
        message: 'Please select screenshots and configure Groq API key in settings',
      });
      return;
    }

    setIsAnalyzing(true);
    setStatus(null);

    try {
      // Use the first image for analysis
      const firstFile = selectedFiles[0];
      const formData = new FormData();
      formData.append('image', firstFile);
      formData.append('apiKey', settings.groqApiKey);

      const analyzeResponse = await fetch('/api/analyze-screenshot', {
        method: 'POST',
        body: formData,
      });

      if (!analyzeResponse.ok) {
        const errorData = await analyzeResponse.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || 'Failed to analyze screenshot');
      }

      const { visualDescription } = await analyzeResponse.json();

      // Then, generate the bug report
      const generateResponse = await fetch('/api/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visualDescription,
          userNotes,
          apiKey: settings.groqApiKey,
        }),
      });

      if (!generateResponse.ok) {
        const errorData = await generateResponse.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || 'Failed to generate bug report');
      }

      const generatedReport = await generateResponse.json();
      setBugReport(generatedReport);

      setStatus({
        type: 'success',
        message: 'Bug report generated successfully. Review and edit as needed.',
      });
    } catch (error) {
      console.error('Error:', error);
      const message = error instanceof Error ? error.message : String(error);
      setStatus({
        type: 'error',
        message: `Failed to analyze screenshot and generate report: ${message}`,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const createJiraTicket = async () => {
    if (!bugReport || selectedFiles.length === 0 || !settings?.jira) {
      setStatus({
        type: 'error',
        message: 'Bug report and Jira settings are required',
      });
      return;
    }

    setIsCreating(true);
    setStatus(null);

    try {
      // Convert all files to base64
      const imageBase64s = await Promise.all(selectedFiles.map(fileToBase64));

      const response = await fetch('/api/create-jira-ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bugReport,
          imageBase64s,
          jiraConfig: settings.jira,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || 'Failed to create Jira ticket');
      }

      const { ticketId, ticketUrl } = await response.json();

      setStatus({
        type: 'success',
        message: `Jira ticket created successfully: ${ticketId}`,
        ticketUrl,
      });
    } catch (error) {
      console.error('Error:', error);
      setStatus({
        type: 'error',
        message: 'Failed to create Jira ticket',
      });
    } finally {
      setIsCreating(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Remove the data:image/png;base64, prefix
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="backdrop-blur-md bg-white/80 shadow-sm border-b border-slate-200/50 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-6 flex justify-between items-center">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">Bug Report Enhancer</h1>
            <p className="text-sm text-slate-600">AI-Powered Issue Tracking</p>
          </div>
          <Link
            href="/settings"
            className="p-2.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200"
          >
            <Settings className="h-5 w-5" />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="space-y-8">
          {/* Drop Zone */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-slate-200/50 hover:shadow-xl transition-shadow">
            <h2 className="text-xl font-semibold text-slate-900 mb-6">Upload Screenshot</h2>
            <DropZone onFileSelect={handleFileSelect} selectedFiles={selectedFiles} />
          </div>

          {/* Additional Notes */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-slate-200/50 hover:shadow-xl transition-shadow">
            <label className="block text-sm font-semibold text-slate-900 mb-3">
              Additional Notes (Optional)
            </label>
            <textarea
              value={userNotes}
              onChange={(e) => setUserNotes(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:border-transparent transition-all"
              placeholder="Any additional context or notes about the bug..."
            />
          </div>

          {/* Analyze Button */}
          <div className="flex justify-center">
            <button
              onClick={analyzeAndGenerate}
              disabled={selectedFiles.length === 0 || isAnalyzing}
              className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
            >
              {isAnalyzing ? 'Analyzing...' : 'Analyse and Generate Report'}
            </button>
          </div>

          {/* Bug Report Form */}
          {bugReport && (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-slate-200/50">
              <h2 className="text-xl font-semibold text-slate-900 mb-6">Bug Report</h2>
              <BugReportForm bugReport={bugReport} onChange={setBugReport} />

              {/* Create Jira Ticket Button */}
              <div className="mt-8 flex justify-center">
                <button
                  onClick={createJiraTicket}
                  disabled={isCreating}
                  className="px-8 py-3 bg-gradient-to-r from-pink-600 to-red-600 text-white rounded-lg hover:from-pink-700 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
                >
                  {isCreating ? 'Creating Ticket...' : 'Create Jira Ticket'}
                </button>
              </div>
            </div>
          )}

          {/* Status Banner */}
          {status && (
            <StatusBanner
              type={status.type}
              message={status.message}
              ticketUrl={status.ticketUrl}
            />
          )}
        </div>
      </main>
    </div>
  );
}
