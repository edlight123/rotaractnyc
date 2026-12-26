import fs from 'fs';
import path from 'path';
import { boardPortrait } from '@/lib/media/boardPortraits';

const own = 'https://example.com/me.jpg';
const googleLetter = 'https://lh3.googleusercontent.com/a/abc=s96-c';

describe('boardPortrait', () => {
  it('keeps the photo a member uploaded, with the club headshot behind it', () => {
    const p = boardPortrait({ name: 'Ted Jacquet', photoURL: own });
    expect(p.src).toBe(own);
    expect(p.backup).toMatch(/ted-jacquet/);
  });
  it('replaces a Google avatar with the club headshot', () => {
    expect(boardPortrait({ name: 'Philipp Immler', photoURL: googleLetter }).src).toMatch(/philipp-immler/);
  });
  it('ignores accents, case and extra spaces', () => {
    expect(boardPortrait({ name: ' Nicolò  CARPARELLI ' }).src).toMatch(/nicolo-carparelli/);
  });
  it('never gives someone else a headshot', () => {
    expect(boardPortrait({ name: 'Someone Else', photoURL: googleLetter })).toEqual({ src: googleLetter, backup: undefined });
    expect(boardPortrait({ name: '' }).src).toBeUndefined();
  });
  it('only points to files that exist', () => {
    const source = fs.readFileSync(path.join(process.cwd(), 'lib/media/boardPortraits.ts'), 'utf8');
    const files = (source.match(/'\/media\/[^']+'/g) || []).map((m) => m.slice(1, -1));
    expect(files.length).toBeGreaterThan(5);
    for (const f of files) expect(fs.existsSync(path.join(process.cwd(), 'public', f))).toBe(true);
  });
});
