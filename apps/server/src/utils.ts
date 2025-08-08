export const getTimeInMs = ({
  days = 0,
  hours = 0,
  mins = 0,
  secs = 0,
}: Partial<Record<'days' | 'hours' | 'mins' | 'secs', number>> = {}) =>
  (days * 86400 + hours * 3600 + mins * 60 + secs) * 1000;

export const isProd = process.env.NODE_ENV === 'production';
