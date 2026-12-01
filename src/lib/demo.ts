import type { Me } from '@/lib/types';

/** Sample data for EXPO_PUBLIC_DEMO=1 (screenshots, no backend). */
export const DEMO_ME: Me = {
  nanny: { id: 'demo', name: 'Lakshmi R.', photoUrl: null, languages: ['Kannada', 'Hindi'], language: 'kn', status: 'placed' },
  job: {
    caseId: 'demo-case',
    customerName: 'Priya Sharma',
    customerPhone: '+919876543210',
    careType: 'Day Nanny',
    startDate: '2026-11-20',
    address: '42, 5th Cross, HSR Layout Sector 2, Bengaluru',
    area: 'HSR Layout',
    geo: { lat: 12.9116, lng: 77.6474 },
    workingHours: '9 hours',
    startTime: '09:00',
    babyAge: '8 months',
    twins: false,
    mode: 'visit',
  },
  today: null,
};
