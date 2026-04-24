'use client';

import { useState } from 'react';
import { BugReport } from '@/lib/types';

interface BugReportFormProps {
  bugReport: BugReport;
  onChange: (bugReport: BugReport) => void;
}

export default function BugReportForm({ bugReport, onChange }: BugReportFormProps) {
  const handleFieldChange = (field: keyof BugReport, value: string | string[]) => {
    onChange({
      ...bugReport,
      [field]: value,
    });
  };

  const handleStepsChange = (index: number, value: string) => {
    const newSteps = [...bugReport.stepsToReproduce];
    newSteps[index] = value;
    handleFieldChange('stepsToReproduce', newSteps);
  };

  const addStep = () => {
    handleFieldChange('stepsToReproduce', [...bugReport.stepsToReproduce, '']);
  };

  const removeStep = (index: number) => {
    const newSteps = bugReport.stepsToReproduce.filter((_, i) => i !== index);
    handleFieldChange('stepsToReproduce', newSteps);
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-semibold text-slate-900 mb-2">
          Title
        </label>
        <input
          type="text"
          value={bugReport.title}
          onChange={(e) => handleFieldChange('title', e.target.value)}
          className="w-full px-4 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:border-transparent transition-all"
          placeholder="Brief title for the bug"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-900 mb-2">
          Description
        </label>
        <textarea
          value={bugReport.description}
          onChange={(e) => handleFieldChange('description', e.target.value)}
          rows={4}
          className="w-full px-4 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:border-transparent transition-all"
          placeholder="Detailed description of the issue"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-900 mb-2">
          Steps to Reproduce
        </label>
        <div className="space-y-2">
          {bugReport.stepsToReproduce.map((step, index) => (
            <div key={index} className="flex gap-2">
              <span className="text-sm text-slate-600 font-medium mt-3">{index + 1}.</span>
              <input
                type="text"
                value={step}
                onChange={(e) => handleStepsChange(index, e.target.value)}
                className="flex-1 px-4 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:border-transparent transition-all"
                placeholder="Step description"
              />
              <button
                onClick={() => removeStep(index)}
                className="px-3 py-2 text-red-600 hover:text-red-700 font-semibold"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            onClick={addStep}
            className="text-indigo-600 hover:text-indigo-700 text-sm font-semibold"
          >
            + Add Step
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#111827] mb-2">
            Expected Behavior
          </label>
          <textarea
            value={bugReport.expectedBehavior}
            onChange={(e) => handleFieldChange('expectedBehavior', e.target.value)}
            rows={3}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:border-transparent transition-all"
            placeholder="What should happen"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">
            Actual Behavior
          </label>
          <textarea
            value={bugReport.actualBehavior}
            onChange={(e) => handleFieldChange('actualBehavior', e.target.value)}
            rows={3}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:border-transparent transition-all"
            placeholder="What actually happens"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">
            Severity
          </label>
          <select
            value={bugReport.severity}
            onChange={(e) => handleFieldChange('severity', e.target.value as BugReport['severity'])}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:border-transparent transition-all"
          >
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">
            Environment
          </label>
          <input
            type="text"
            value={bugReport.environment}
            onChange={(e) => handleFieldChange('environment', e.target.value)}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:border-transparent transition-all"
            placeholder="Browser, OS, etc."
          />
        </div>
      </div>
    </div>
  );
}