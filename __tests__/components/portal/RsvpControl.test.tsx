/**
 * @jest-environment jsdom
 */

import '@testing-library/jest-dom';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import RsvpControl from '@/components/portal/RsvpControl';

describe('RsvpControl', () => {
  it('ignores a second tap on the chosen answer', () => {
    const onChange = jest.fn();
    render(<RsvpControl value="going" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Going' }));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: "Can't go" }));
    expect(onChange).toHaveBeenCalledWith('not_going');
  });

  it('closes "Going" on a full event, but not for someone already going', () => {
    const { rerender } = render(<RsvpControl full onChange={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Full' })).toBeDisabled();
    rerender(<RsvpControl full value="going" onChange={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Going' })).toBeEnabled();
  });
});
