import { storyRows } from '@/lib/utils/storyRows';

const fig = (n: number) => `<figure><img src="/${n}.jpg"><figcaption>${n}</figcaption></figure>`;
const join = (html: string) => storyRows(html).map((r) => r.text + r.figure + r.after).join('');

describe('storyRows', () => {
  it('keeps a story without photos whole', () => {
    expect(storyRows('<p>a</p><p>b</p>')).toEqual([{ text: '<p>a</p><p>b</p>', figure: '', after: '' }]);
  });

  it('puts each photo beside the text that leads into it', () => {
    const html = `<p>intro</p><h2>One</h2><p>a</p>${fig(1)}<p>b</p>${fig(2)}<p>c</p><h2>Two</h2><p>d</p>`;
    expect(storyRows(html)).toEqual([
      { text: '<p>intro</p>', figure: '', after: '' },
      { text: '<h2>One</h2><p>a</p>', figure: fig(1), after: '' },
      { text: '<p>b</p>', figure: fig(2), after: '<p>c</p>' },
      { text: '<h2>Two</h2><p>d</p>', figure: '', after: '' },
    ]);
  });

  it('never drops or reorders anything', () => {
    const html = `${fig(1)}${fig(2)}<p>x</p><h2 class="t">T</h2>${fig(3)}`;
    expect(join(html)).toBe(html);
  });

  it('returns nothing for an empty story', () => {
    expect(storyRows('')).toEqual([]);
  });
});
