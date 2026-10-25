'use client';

import React from 'react';
import Link from 'next/link';
import { Home, BarChart2, QrCode, Settings } from 'lucide-react';

export type NavTab = 'home' | 'activity' | 'qrcode' | 'settings';

interface BottomNavProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
}

export function BottomNav({ currentTab, onTabChange }: BottomNavProps) {
  const tabs = [
    { id: 'home' as NavTab, label: 'Home', icon: Home },
    { id: 'activity' as NavTab, label: 'Activity', icon: BarChart2 },
    { id: 'qrcode' as NavTab, label: 'QR code', icon: QrCode },
    { id: 'settings' as NavTab, label: 'Settings', icon: Settings },
  ];

  return (
    <nav
      className="sticky bottom-0 z-40 w-full bg-white/95 backdrop-blur-md border-t border-neutral-200/90 py-2 px-6 flex items-center justify-around shadow-sm"
      aria-label="Dashboard navigation"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-center justify-center py-1 px-3 transition-colors duration-150 cursor-pointer ${
              isActive ? 'text-lime-700' : 'text-neutral-400 hover:text-neutral-700'
            }`}
          >
            <Icon
              className={`w-6 h-6 transition-transform duration-150 ${
                isActive ? 'scale-105 stroke-[2.2]' : 'stroke-[1.8]'
              }`}
            />
            <span
              className={`text-[11px] mt-1 transition-all ${
                isActive ? 'font-bold text-neutral-900' : 'font-medium text-neutral-500'
              }`}
            >
              {tab.label}
            </span>
            {isActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-lime-600 mt-1 animate-in zoom-in-50 duration-150" />
            )}
          </button>
        );
      })}
    </nav>
  );
}
