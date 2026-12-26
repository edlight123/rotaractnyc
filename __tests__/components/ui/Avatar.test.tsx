/**
 * @jest-environment jsdom
 */

import '@testing-library/jest-dom';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Avatar from '@/components/ui/Avatar';

const own = 'https://example.com/me.jpg';

describe('Avatar', () => {
  it('shows the photo a member uploaded', () => {
    render(<Avatar src={own} alt="Alex Chen" />);
    expect(screen.getByRole('img')).toHaveAttribute('src', own);
  });
  it('falls back to initials when the photo is broken', () => {
    render(<Avatar src={own} alt="Alex Chen" />);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByText('AC')).toBeInTheDocument();
  });
  it('tries the club headshot before initials for a board member', () => {
    render(<Avatar src={own} alt="Ted Jacquet" />);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByRole('img').getAttribute('src')).toMatch(/ted-jacquet/);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByText('TJ')).toBeInTheDocument();
  });
});
