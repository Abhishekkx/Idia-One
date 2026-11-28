import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Ticket } from './Ticket.jsx';

const nomination = {
  nominationId: 'OCAI26-00007',
  award: { title: 'Green Champion', track: 'Innovation' },
  nominee: { name: 'Ishaan Verma', ageGroup: '18-25' },
  nominationType: 'other',
  createdAt: '2026-11-12T10:00:00.000Z',
  status: 'rejected',
  remarks: 'Portfolio link was not public.',
};

describe('Ticket', () => {
  it('shows the nomination ID, award, nominee and status', () => {
    render(<Ticket nomination={nomination} />);

    expect(screen.getByRole('article', { name: 'Nomination OCAI26-00007' })).toBeInTheDocument();
    expect(screen.getByText('Green Champion')).toBeInTheDocument();
    expect(screen.getByText('Ishaan Verma')).toBeInTheDocument();
    expect(screen.getByText('Not selected')).toBeInTheDocument();
    expect(screen.getByText('12 Nov 2026')).toBeInTheDocument();
  });

  it('shows admin remarks once a decision is made', () => {
    render(<Ticket nomination={nomination} />);
    expect(screen.getByText('Portfolio link was not public.')).toBeInTheDocument();
  });

  it('hides remarks while the nomination is pending', () => {
    render(<Ticket nomination={{ ...nomination, status: 'pending' }} />);
    expect(screen.queryByText('Portfolio link was not public.')).not.toBeInTheDocument();
  });
});
