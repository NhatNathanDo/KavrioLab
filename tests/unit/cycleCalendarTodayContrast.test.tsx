import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import CycleTrackerPage from '@/app/(dashboard)/biometrics/cycle/page';
import { LanguageProvider } from '@/components/language-provider';
import { calculateCycleOverview } from '@/lib/calculations/cycle';

vi.mock('next-auth/react', () => ({
  useSession: () => ({ status: 'authenticated', data: { user: { id: 'u1' } } }),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe('Cycle calendar today indicator contrast', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 11, 18, 12, 0, 0));
    localStorage.clear();
    localStorage.setItem('language', 'vi');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('keeps white day number and visual separation when today is a logged period day', async () => {
    const cycles = [{ id: 'c1', startDate: '2026-12-17', endDate: '2026-12-18' }];
    const overview = calculateCycleOverview(cycles, new Date(2026, 11, 18, 12, 0, 0));

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ overview, cycles, symptoms: [] }),
    });

    render(
      <LanguageProvider>
        <CycleTrackerPage />
      </LanguageProvider>
    );

    const todayBadge = await screen.findByText('Hôm nay', { selector: 'span.absolute' });
    const todayCell = todayBadge.parentElement as HTMLElement;
    const dayNumber = within(todayCell).getByText('18');

    expect(todayCell.className).toContain('bg-rose-500');
    expect(dayNumber.className).toContain('text-white');
    expect(dayNumber.className).not.toContain('text-rose-600');
    expect(dayNumber.className).not.toContain('dark:text-rose-400');
    expect(todayCell.className).toContain('ring-offset-1');
    expect(todayBadge.className).toContain('ring-white');
  });

  it('keeps white day number when today falls on ovulation day with solid purple background', async () => {
    const cycles = [{ id: 'c1', startDate: '2026-12-05', endDate: '2026-12-09' }];
    const overview = calculateCycleOverview(cycles, new Date(2026, 11, 18, 12, 0, 0));

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ overview, cycles, symptoms: [] }),
    });

    render(
      <LanguageProvider>
        <CycleTrackerPage />
      </LanguageProvider>
    );

    const todayBadge = await screen.findByText('Hôm nay', { selector: 'span.absolute' });
    const todayCell = todayBadge.parentElement as HTMLElement;
    const dayNumber = within(todayCell).getByText('18');

    expect(todayCell.className).toContain('bg-purple-600');
    expect(dayNumber.className).toContain('text-white');
    expect(dayNumber.className).not.toContain('text-rose-600');
  });

  it('uses rose day number highlight when today is a safe day with light background', async () => {
    const cycles = [{ id: 'c1', startDate: '2026-12-11', endDate: '2026-12-15' }];
    const overview = calculateCycleOverview(cycles, new Date(2026, 11, 18, 12, 0, 0));

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ overview, cycles, symptoms: [] }),
    });

    render(
      <LanguageProvider>
        <CycleTrackerPage />
      </LanguageProvider>
    );

    const todayBadge = await screen.findByText('Hôm nay', { selector: 'span.absolute' });
    const todayCell = todayBadge.parentElement as HTMLElement;
    const dayNumber = within(todayCell).getByText('18');

    expect(todayCell.className).toContain('bg-emerald-500/10');
    expect(dayNumber.className).toContain('text-rose-600');
    expect(dayNumber.className).toContain('dark:text-rose-400');
  });
});
