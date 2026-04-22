'use client';

import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface StatusBannerProps {
  type: 'success' | 'error' | 'info';
  message: string;
  ticketUrl?: string;
}

export default function StatusBanner({ type, message, ticketUrl }: StatusBannerProps) {
  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-400" />;
      case 'info':
        return <AlertCircle className="h-5 w-5 text-blue-400" />;
    }
  };

  const getBgColor = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      case 'info':
        return 'bg-blue-50 border-[#3B82F6]';
    }
  };

  return (
    <div className={`border rounded-lg p-4 ${getBgColor()}`}>
      <div className="flex items-start">
        {getIcon()}
        <div className="ml-3 flex-1">
          <p className="text-sm font-semibold text-slate-900">{message}</p>
          {ticketUrl && (
            <p className="text-sm text-slate-600 mt-2">
              <a
                href={ticketUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 font-semibold underline"
              >
                View ticket in Jira
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}