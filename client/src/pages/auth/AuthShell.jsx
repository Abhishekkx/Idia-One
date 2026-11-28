import { Ticket } from '../../components/Ticket.jsx';

const sample = {
  nominationId: 'OCAI26-00042',
  award: { title: 'Green Champion', track: 'Innovation' },
  nominee: { name: 'Ishaan Verma', ageGroup: '18-25' },
  createdAt: '2026-11-12T10:00:00.000Z',
  status: 'accepted',
};

export function AuthShell({ title, intro, children }) {
  return (
    <section className="auth container">
      <div className="auth__panel">
        <h1 className="auth__title">{title}</h1>
        <p className="auth__intro">{intro}</p>
        {children}
      </div>
      <div className="auth__aside" aria-hidden="true">
        <p className="auth__aside-text">Every nomination gets its own entry pass. Track it from review to result.</p>
        <Ticket nomination={sample} compact />
      </div>
    </section>
  );
}
