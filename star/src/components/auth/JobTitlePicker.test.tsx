import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import JobTitlePicker from './JobTitlePicker';

const renderPicker = () =>
  render(
    <JobTitlePicker id="jt" value="" onChange={vi.fn()} lang="en" placeholder="Search and pick a title"
      pickFromList="Pick a title from the list." noMatch="No title matches." listLabel="Job title" style={{}} />,
  );

describe('JobTitlePicker keyboard (#206)', () => {
  it('names its list, reopens on ArrowDown after Escape, and keeps the highlighted title in view', () => {
    const scroll = vi.fn();
    window.HTMLElement.prototype.scrollIntoView = scroll;
    renderPicker();
    const box = screen.getByRole('combobox');
    fireEvent.focus(box);
    expect(screen.getByRole('listbox', { name: 'Job title' })).toBeVisible();
    fireEvent.keyDown(box, { key: 'Escape' });
    expect(box).toHaveAttribute('aria-expanded', 'false');
    fireEvent.keyDown(box, { key: 'ArrowDown' });
    expect(box).toHaveAttribute('aria-expanded', 'true');
    expect(box.getAttribute('aria-activedescendant')).toBe('jt-list-0');
    fireEvent.keyDown(box, { key: 'ArrowDown' });
    expect(box.getAttribute('aria-activedescendant')).toBe('jt-list-1');
    expect(scroll).toHaveBeenCalled();
  });
});
