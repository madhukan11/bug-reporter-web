'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import SettingsForm from '@/components/SettingsForm';
import { Settings } from '@/lib/types';

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);

  const handleSave = (newSettings: Settings) => {
    setSettings(newSettings);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center gap-4">
          <Link
            href="/"
            className="p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all duration-200"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
        </div>
      </header>

      {/* Settings Form */}
      <main className="py-8">
        <SettingsForm onSave={handleSave} />
      </main>
    </div>
  );
}