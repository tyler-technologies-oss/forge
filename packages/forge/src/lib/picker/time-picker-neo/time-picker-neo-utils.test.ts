import { describe, expect, it } from 'vitest';
import { TIME_PICKER_NEO_DEFAULT_STEP, TIME_PICKER_NEO_MAX_OPTIONS } from './time-picker-neo-constants.js';
import { formatTime, generateTimes, parseTime, sanitizeStep, serializeTime, timeToDate } from './time-picker-neo-utils.js';

describe('time-picker-neo utils', () => {
  describe('parseTime', () => {
    it('should parse hours and minutes into seconds since midnight when given an HH:mm string', () => {
      expect(parseTime('14:30')).toBe(52200);
      expect(parseTime('9:05')).toBe(32700);
    });

    it('should include seconds when given an HH:mm:ss string', () => {
      expect(parseTime('00:00:45')).toBe(45);
    });

    it('should use the time of day when given a Date', () => {
      expect(parseTime(new Date(2020, 5, 17, 1, 2, 3))).toBe(3723);
    });

    it('should return null when the time is not valid', () => {
      expect(parseTime('24:00')).toBeNull();
      expect(parseTime('12:60')).toBeNull();
      expect(parseTime('12:30:99')).toBeNull();
      expect(parseTime('noon')).toBeNull();
      expect(parseTime('')).toBeNull();
      expect(parseTime(null)).toBeNull();
      expect(parseTime(new Date('nope'))).toBeNull();
    });
  });

  describe('serializeTime', () => {
    it('should omit seconds when they are zero', () => {
      expect(serializeTime(52200)).toBe('14:30');
      expect(serializeTime(0)).toBe('00:00');
    });

    it('should include seconds when they are not zero', () => {
      expect(serializeTime(3723)).toBe('01:02:03');
    });
  });

  describe('sanitizeStep', () => {
    it('should fall back to the default when the step is not a number of at least one', () => {
      expect(sanitizeStep(0)).toBe(TIME_PICKER_NEO_DEFAULT_STEP);
      expect(sanitizeStep(-5)).toBe(TIME_PICKER_NEO_DEFAULT_STEP);
      expect(sanitizeStep(NaN)).toBe(TIME_PICKER_NEO_DEFAULT_STEP);
    });

    it('should round a fractional step down', () => {
      expect(sanitizeStep(90.9)).toBe(90);
    });
  });

  describe('generateTimes', () => {
    it('should include both the min and the max', () => {
      expect(generateTimes(3600, 7200, 1800)).toEqual([3600, 5400, 7200]);
    });

    it('should not include a time past the max', () => {
      expect(generateTimes(0, 3000, 1800)).toEqual([0, 1800]);
    });

    it('should cross midnight when the min is after the max', () => {
      expect(generateTimes(79200, 3600, 1800)).toEqual([79200, 81000, 82800, 84600, 0, 1800, 3600]);
    });

    it('should keep the step grid from the min when crossing midnight', () => {
      expect(generateTimes(84000, 3000, 1800)).toEqual([84000, 85800, 1200, 3000]);
    });

    it('should limit the number of times', () => {
      expect(generateTimes(0, 86399, 1)).toHaveLength(TIME_PICKER_NEO_MAX_OPTIONS);
    });
  });

  describe('formatTime', () => {
    it('should format using a 12-hour pattern', () => {
      expect(formatTime(52200, 'h:mm a')).toBe('2:30 PM');
    });

    it('should format using a 24-hour pattern with seconds', () => {
      expect(formatTime(52215, 'HH:mm:ss')).toBe('14:30:15');
    });

    it('should fall back to the default pattern when the pattern is not valid', () => {
      expect(formatTime(52200, '')).toBe('2:30 PM');
    });
  });

  describe('timeToDate', () => {
    it('should create a date on the given day at the time of day', () => {
      const date = timeToDate(3723, new Date(2020, 5, 17, 23, 59));
      expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds()]).toEqual([2020, 5, 17, 1, 2, 3]);
    });
  });
});
