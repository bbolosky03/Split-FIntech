"use client";

import React from 'react';

interface PhoneShellProps {
  children: React.ReactNode;
}

export default function PhoneShell({ children }: PhoneShellProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-600/20 via-surface to-brand-400/10 flex items-center justify-center p-4">
      <div className="w-[390px] h-[844px] bg-surface rounded-2xl shadow-2xl overflow-hidden border border-border">
        <div className="w-full h-full overflow-auto p-4 bg-surface">
          {children}
        </div>
      </div>
    </div>
  );
}
