import { calculateReadTime } from './readTime';

describe('calculateReadTime', () => {
  it('rounds up to the nearest whole minute', () => {
    const body = Array(201).fill('word').join(' '); // 201 words, just over 1 minute at 200 wpm
    expect(calculateReadTime(body)).toBe(2);
  });

  it('returns a minimum of 1 minute for very short articles', () => {
    expect(calculateReadTime('A short update.')).toBe(1);
  });

  it('returns a minimum of 1 minute for an empty body', () => {
    expect(calculateReadTime('')).toBe(1);
  });

  it('ignores markdown syntax when counting words', () => {
    const body = '# Heading\n\n**Bold** and *italic* text with a [link](https://example.com).';
    expect(calculateReadTime(body)).toBe(1);
  });

  it('scales with article length', () => {
    const short = Array(50).fill('word').join(' ');
    const long = Array(1000).fill('word').join(' ');
    expect(calculateReadTime(long)).toBeGreaterThan(calculateReadTime(short));
  });
});
