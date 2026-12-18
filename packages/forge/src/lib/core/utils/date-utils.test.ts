import { MaskedEnum, MaskedRange } from 'imask';
import { describe, expect, it } from 'vitest';
import { cldrToImaskMask } from './date-utils.js';

describe('cldrToImaskMask', () => {
  it('should convert numeric fields to range blocks and the year to digit slots', () => {
    const result = cldrToImaskMask('MM/dd/yyyy');

    expect(result?.mask).toBe('@0/@1/0000');
    expect(result?.blocks['@0']).toEqual({ mask: MaskedRange, from: 1, to: 12, maxLength: 2, autofix: 'pad' });
    expect(result?.blocks['@1']).toEqual({ mask: MaskedRange, from: 1, to: 31, maxLength: 2, autofix: 'pad' });
  });

  it('should not pad a single-letter numeric field', () => {
    expect(cldrToImaskMask('M/d/yyyy')?.blocks['@0']).toMatchObject({ autofix: false });
  });

  it.each([
    ['h', 1, 12],
    ['H', 0, 23],
    ['K', 0, 11],
    ['k', 1, 24],
    ['m', 0, 59],
    ['s', 0, 59]
  ])('should limit the %s field to %i-%i', (letter, from, to) => {
    expect(cldrToImaskMask(`${letter}${letter}`)?.blocks['@0']).toMatchObject({ from, to });
  });

  it('should convert a two-digit year to two slots', () => {
    expect(cldrToImaskMask('dd.MM.yy')?.mask).toBe('@0.@1.00');
  });

  it('should convert a single-letter year to a range block that is not padded', () => {
    const result = cldrToImaskMask('y');

    expect(result?.mask).toBe('@0');
    expect(result?.blocks['@0']).toEqual({ mask: MaskedRange, from: 0, to: 9999, maxLength: 4, autofix: false });
  });

  it('should convert a time pattern', () => {
    expect(cldrToImaskMask('HH:mm:ss.SSS')?.mask).toBe('@0:@1:@2.000');
  });

  it('should convert a date and time pattern', () => {
    expect(cldrToImaskMask("yyyy-MM-dd'T'HH:mm")?.mask).toBe('0000-@0-@1T@2:@3');
  });

  it('should escape literal characters that are special in a mask', () => {
    expect(cldrToImaskMask("dd'a0'MM")?.mask).toBe('@0\\a\\0@1');
  });

  it('should not create enum blocks when the pattern has no named fields', () => {
    expect(Object.values(cldrToImaskMask('HH:mm')?.blocks ?? {}).some(block => (block as { mask: unknown }).mask === MaskedEnum)).toBe(false);
  });

  it('should convert the AM/PM field to a MaskedEnum block of the locale day periods', () => {
    const result = cldrToImaskMask('hh:mm a', 'en-US');

    expect(result?.mask).toBe('@0:@1 @2');
    expect(result?.blocks['@2']).toMatchObject({ mask: MaskedEnum, enum: ['AM', 'PM'] });
  });

  it('should match AM/PM names without regard to case', () => {
    const block = cldrToImaskMask('hh:mm a', 'en-US')?.blocks['@2'] as { matchValue: (enumStr: string, inputStr: string, matchFrom: number) => boolean };

    expect(block.matchValue('AM', 'a', 0)).toBe(true);
    expect(block.matchValue('PM', 'p', 0)).toBe(true);
    expect(block.matchValue('PM', 'a', 0)).toBe(false);
  });

  it('should convert abbreviated month names to a MaskedEnum block of the locale month names', () => {
    const result = cldrToImaskMask('dd-MMM-yyyy', 'en-US');

    expect(result?.mask).toBe('@0-@1-0000');
    expect(result?.blocks['@1']).toMatchObject({
      mask: MaskedEnum,
      enum: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    });
  });

  it('should convert full month names to a MaskedEnum block of the locale month names', () => {
    const result = cldrToImaskMask('MMMM yyyy', 'en-US');

    expect(result?.mask).toBe('@0 0000');
    expect(result?.blocks['@0']).toMatchObject({ mask: MaskedEnum, enum: expect.arrayContaining(['January', 'December']) });
  });

  it('should use separate blocks for month names and AM/PM in the same pattern', () => {
    const result = cldrToImaskMask('MMM d hh:mm a', 'en-US');

    expect(result?.mask).toBe('@0 @1 @2:@3 @4');
    expect(result?.blocks['@0']).toMatchObject({ mask: MaskedEnum, enum: expect.arrayContaining(['Jan']) });
    expect(result?.blocks['@4']).toMatchObject({ mask: MaskedEnum, enum: ['AM', 'PM'] });
  });

  it('should convert abbreviated weekday names to a MaskedEnum block of the locale weekday names', () => {
    const result = cldrToImaskMask('EEE, MM/dd/yyyy', 'en-US');

    expect(result?.mask).toBe('@0, @1/@2/0000');
    expect(result?.blocks['@0']).toMatchObject({ mask: MaskedEnum, enum: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] });
  });

  it('should convert full weekday names to a MaskedEnum block of the locale weekday names', () => {
    const result = cldrToImaskMask('EEEE', 'en-US');

    expect(result?.blocks['@0']).toMatchObject({ enum: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] });
  });

  it('should treat a single weekday letter as an abbreviated name', () => {
    expect(cldrToImaskMask('E', 'en-US')?.blocks['@0']).toMatchObject({ enum: expect.arrayContaining(['Sun', 'Sat']) });
  });

  it.each([
    ['x', '@0' + '00'],
    ['xx', '@0' + '0000'],
    ['xxx', '@0' + '00:00'],
    ['XXX', '@0' + '00:00'],
    ['Z', '@0' + '0000'],
    ['ZZZZ', 'GMT@0' + '00:00'],
    ['ZZZZZ', '@0' + '00:00'],
    ['OOOO', 'GMT@0' + '00:00']
  ])('should convert the %s offset field to a sign block and digit slots', (format, mask) => {
    const result = cldrToImaskMask(format);

    expect(result?.mask).toBe(mask);
    expect(result?.blocks['@0']).toMatchObject({ mask: MaskedEnum, enum: ['+', '-'] });
  });

  it('should convert the VV field to a MaskedEnum block of IANA time zone IDs', () => {
    const result = cldrToImaskMask('hh:mm VV');

    expect(result?.mask).toBe('@0:@1 @2');
    expect(result?.blocks['@2']).toMatchObject({ mask: MaskedEnum, enum: expect.arrayContaining(['America/Chicago', 'Europe/London']) });
  });

  it('should return null when the pattern has a field that cannot be masked', () => {
    expect(cldrToImaskMask('EEEEE')).toBeNull();
    expect(cldrToImaskMask('hh:mm z')).toBeNull();
    expect(cldrToImaskMask('hh:mm v')).toBeNull();
    expect(cldrToImaskMask('hh:mm VVV')).toBeNull();
    expect(cldrToImaskMask('hh:mm xxxx')).toBeNull();
    expect(cldrToImaskMask('OO')).toBeNull();
    expect(cldrToImaskMask('MMMMM d')).toBeNull();
    expect(cldrToImaskMask('hh:mm aaaa')).toBeNull();
  });

  it('should return null when the pattern has no fields', () => {
    expect(cldrToImaskMask('')).toBeNull();
    expect(cldrToImaskMask('/')).toBeNull();
  });
});
