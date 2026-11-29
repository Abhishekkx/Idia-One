import { useState } from 'react';
import { Pencil, Plus, Search } from 'lucide-react';
import { adminApi } from '../../api/index.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { EmptyState, ErrorNotice, Spinner } from '../../components/ui/Feedback.jsx';
import { TRACKS, ageLabel } from '../../lib/constants.js';
import { AwardEditor } from './AwardEditor.jsx';

export default function AdminAwards() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const q = useDebounce(search);
  const [track, setTrack] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [toggling, setToggling] = useState(null);

  const { data, meta, loading, error, reload } = useAsync(
    () => adminApi.awards({ q, track, status, page, limit: 10 }),
    [q, track, status, page],
  );

  const toggle = async (award) => {
    setToggling(award._id);
    try {
      await adminApi.updateAward(award._id, { isActive: !award.isActive });
      toast.success(`${award.title} is now ${award.isActive ? 'closed' : 'open'} for nominations`);
      await reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setToggling(null);
    }
  };

  const resetPage = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };

  return (
    <div className="admin-page">
      <header className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Award categories</h1>
          <p className="muted">Create categories, set who can enter, and open or close them.</p>
        </div>
        <Button onClick={() => setEditing('new')}>
          <Plus size={18} /> New category
        </Button>
      </header>

      <div className="filters filters--admin">
        <label className="search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search categories</span>
          <input type="search" className="search__input" placeholder="Search categories" value={search} onChange={resetPage(setSearch)} />
        </label>
        <select className="input select" value={track} onChange={resetPage(setTrack)} aria-label="Track">
          <option value="">All tracks</option>
          {TRACKS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select className="input select" value={status} onChange={resetPage(setStatus)} aria-label="Status">
          <option value="">Open and closed</option>
          <option value="active">Open</option>
          <option value="inactive">Closed</option>
        </select>
      </div>

      <ErrorNotice error={error} onRetry={reload} />

      {loading && !data ? (
        <Spinner label="Loading categories" />
      ) : data?.length ? (
        <div className={`table-wrap ${loading ? 'is-loading' : ''}`}>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Category</th>
                <th scope="col">Age groups</th>
                <th scope="col">Nominations</th>
                <th scope="col">Open</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((award) => (
                <tr key={award._id} className={award.isActive ? '' : 'is-muted'}>
                  <td>
                    <span className="cell-strong">{award.title}</span>
                    <span className="cell-sub">
                      {award.track}, {award.eligibility.length} criteria
                    </span>
                  </td>
                  <td className="cell-wrap">{award.ageGroups.map(ageLabel).join(', ')}</td>
                  <td>{award.nominationCount}</td>
                  <td>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={award.isActive}
                        disabled={toggling === award._id}
                        onChange={() => toggle(award)}
                        aria-label={`${award.title} accepting nominations`}
                      />
                      <span className="switch__track" aria-hidden="true" />
                    </label>
                  </td>
                  <td className="cell-actions">
                    <button type="button" className="icon-btn" onClick={() => setEditing(award)} aria-label={`Edit ${award.title}`}>
                      <Pencil size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !error && (
          <EmptyState title="No categories found" action={<Button onClick={() => setEditing('new')}>Create a category</Button>}>
            Categories you create appear on the public awards page while they are open.
          </EmptyState>
        )
      )}

      <Pagination meta={meta} onChange={setPage} />

      {editing && (
        <AwardEditor
          award={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
    </div>
  );
}
