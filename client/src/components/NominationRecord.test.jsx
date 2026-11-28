import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NominationRecord } from './NominationRecord.jsx';

const nomination = {
  nominationId: 'OCAI26-00007',
  award: { title: 'Green Champion', track: 'Innovation' },
  nominee: { name: 'Ishaan Verma', ageGroup: '18-25' },
  nominationType: 'other',
  createdAt: '2026-11-12T10:00:00.000Z',
  status: 'rejected',
  remarks: 'Portfolio link was not public.',
};

const renderRecord = (props) =>
  render(
    <ul>
      <NominationRecord nomination={{ ...nomination, ...props }} />
    </ul>,
  );

describe('NominationRecord', () => {
  it('shows the nomination ID, award, nominee, date and status', () => {
    renderRecord();

    expect(screen.getByRole('listitem', { name: 'Nomination OCAI26-00007' })).toBeInTheDocument();
    expect(screen.getByText('Green Champion')).toBeInTheDocument();
    expect(screen.getByText(/Ishaan Verma/)).toBeInTheDocument();
    expect(screen.getByText('Not selected')).toBeInTheDocument();
    expect(screen.getByText('12 Nov 2026')).toBeInTheDocument();
  });

  it('shows the jury remark once a decision is made', () => {
    renderRecord();
    expect(screen.getByText('Portfolio link was not public.')).toBeInTheDocument();
  });

  it('hides the remark while the nomination is under review', () => {
    renderRecord({ status: 'pending' });
    expect(screen.queryByText('Portfolio link was not public.')).not.toBeInTheDocument();
  });
});
