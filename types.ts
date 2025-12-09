import React from 'react';

export type ReviewMethod = 'KISS' | 'GRAI' | 'HYBRID';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface CategoryDefinition {
  id: string;
  name: string;
  color: string;
}

export interface KeyEvent {
  id: string;
  date: string;
  title: string;
}

// KISS data now uses arrays for sub-items
export interface KISSData {
  keep: string[];
  improve: string[];
  start: string[];
  stop: string[];
}

// GRAI data now uses arrays for sub-items where appropriate, or strings for long text
export interface GRAIData {
  goal: string[];
  result: string[];
  analysis: string[]; // Root causes can be multiple
  insight: string; // Insight is usually a synthesis
}

export interface TimeCategory {
  name: string;
  hours: number;
  color: string;
}

export interface ReviewEntry {
  id: string;
  date: string;
  type: 'Weekly' | 'Monthly';
  
  // A review can contain both data types now
  kissData?: KISSData;
  graiData?: GRAIData;
  
  timeDistribution: TimeCategory[];
  keyEvents: KeyEvent[];
  summary: string;
  rating: number; // 1-10
  
  aiFeedback?: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export interface ReminderSettings {
  enabled: boolean;
  frequency: 'Weekly' | 'Monthly';
  day: number; // 0-6 for Weekly (Sun-Sat), 1-31 for Monthly
  time: string; // "HH:MM" format
}