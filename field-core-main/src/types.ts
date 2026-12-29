import type { LucideIcon } from 'lucide-react';

export type View = 'overview' | 'projects' | 'photos' | 'drawings' | 'feed' | 'sync' | 'future';
export type UploadStatus = 'complete' | 'pending' | 'retry';

export type Photo = {
  id: string;
  src: string;
  title: string;
  date: string;
  photographer: string;
  status: UploadStatus;
  folder: string;
};

export type Message = {
  id: string;
  author: string;
  initials: string;
  role: string;
  time: string;
  body: string;
  tone: 'navy' | 'amber' | 'green';
  replies?: number;
};

export type NavItem = {
  id: View;
  label: string;
  caption: string;
  icon: LucideIcon;
  count?: number;
};
