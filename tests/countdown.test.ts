import { nextDrop, remaining, two } from '@/lib/countdown';

test('next drop is the coming Friday at 19:00', () => {
  const wed = new Date(2026, 11, 16, 18, 0, 0); // Wednesday
  const d = nextDrop(wed);
  expect(d.getDay()).toBe(5);
  expect([d.getDate(), d.getHours(), d.getMinutes()]).toEqual([18, 19, 0]);
});

test('on Friday before 19:00 it is today, after 19:00 it is next week', () => {
  expect(nextDrop(new Date(2026, 11, 18, 10, 0, 0)).getDate()).toBe(18);
  expect(nextDrop(new Date(2026, 11, 18, 19, 0, 0)).getDate()).toBe(25);
});

test('remaining time splits into days, hours, minutes and seconds', () => {
  const now = new Date(2026, 11, 16, 18, 0, 0);
  const target = new Date(2026, 11, 18, 19, 30, 5);
  expect(remaining(target, now)).toEqual({ days: 2, hours: 1, minutes: 30, seconds: 5, live: false });
  expect(remaining(now, target).live).toBe(true);
  expect(two(5)).toBe('05');
});
