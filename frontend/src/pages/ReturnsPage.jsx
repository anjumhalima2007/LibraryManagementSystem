import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RotateCcw,
  Search,
} from 'lucide-react';
import { api } from '../api/client.js';
import { IssueStatusBadge } from '../components/StatusBadge.jsx';
import { formatDate, formatMoney } from '../utils/format.js';

export default function ReturnsPage({
  finePerDay = 5,
  currencySymbol = '\u20B9',
  onOpenReturn,
  notify,
  refreshKey,
}) {
  const [tab, setTab] = useState('ISSUED');
  const [search, setSearch] = useState('');
  const [pendingIssues, setPendingIssues] = useState([]);
  const [returnedIssues, setReturnedIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pending, returned] = await Promise.all([
        api.getIssues('ISSUED', ''),
        api.getIssues('RETURNED', ''),
      ]);
      // Sort pending so overdue books appear first
      pending.sort((a, b) => {
        if (a.overdue !== b.overdue) return a.overdue ? -1 : 1;
        return a.dueDate.localeCompare(b.dueDate);
      });
      setPendingIssues(pending);
      setReturnedIssues(returned);
    } catch (err) {
      notify(err.message || 'Failed to load return records.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadData();
  }, [loadData, refreshKey]);

  const overdueCount = useMemo(
    () => pendingIssues.filter((i) => i.overdue).length,
    [pendingIssues]
  );

  const estimatedPendingFines = useMemo(
    () => pendingIssues.reduce((sum, i) => sum + Number(i.estimatedFine || 0), 0),
    [pendingIssues]
  );

  const visibleList = useMemo(() => {
    const source = tab === 'ISSUED' ? pendingIssues : returnedIssues;
    const q = search.trim().toLowerCase();
    if (!q) return source;
    return source.filter(
      (i) =>
        i.bookTitle.toLowerCase().includes(q) ||
        i.bookAuthor.toLowerCase().includes(q) ||
        i.studentName.toLowerCase().includes(q) ||
        i.studentCode.toLowerCase().includes(q)
    );
  }, [tab, pendingIssues, returnedIssues, search]);

  return (
    <div>
      <section className="stats-grid three" aria-label="Return summary">
        <div className="stat-card">
          <div>
            <p className="stat-label">Pending Returns</p>
            <p className="stat-value">{pendingIssues.length}</p>
            <p className="stat-meta">Currently checked out</p>
          </div>
          <div className="stat-icon blue">
            <Clock size={22} aria-hidden="true" />
          </div>
        </div>

        <div className={`stat-card ${overdueCount > 0 ? 'alert' : ''}`}>
          <div>
            <p className="stat-label">Overdue Returns</p>
            <p
              className="stat-value"
              style={{ color: overdueCount > 0 ? 'var(--danger)' : 'var(--text)' }}
            >
              {overdueCount}
            </p>
            <p className="stat-meta">
              Fine rate: {formatMoney(finePerDay, currencySymbol)} / day
            </p>
          </div>
          <div className={`stat-icon ${overdueCount > 0 ? 'red' : 'green'}`}>
            <AlertTriangle size={22} aria-hidden="true" />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <p className="stat-label">Estimated Pending Fines</p>
            <p className="stat-value">{formatMoney(estimatedPendingFines, currencySymbol)}</p>
            <p className="stat-meta">Calculated as of today</p>
          </div>
          <div className="stat-icon amber">
            <CheckCircle2 size={22} aria-hidden="true" />
          </div>
        </div>
      </section>

      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Return views">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'ISSUED'}
            className="tab-btn"
            onClick={() => setTab('ISSUED')}
          >
            Pending Returns ({pendingIssues.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'RETURNED'}
            className="tab-btn"
            onClick={() => setTab('RETURNED')}
          >
            Returned History ({returnedIssues.length})
          </button>
        </div>

        <div className="search-box" style={{ marginLeft: 'auto' }}>
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            aria-label="Search returns"
            placeholder="Search by book, student name, or reg. number…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 id="returns-table-caption" className="card-title">
              {tab === 'ISSUED' ? 'Pending Book Returns' : 'Completed Return History'}
            </h2>
            <p className="card-desc">
              {tab === 'ISSUED'
                ? 'Process returns to restore copy availability and automatically compute late fines'
                : 'Archive of returned books with recorded return dates and fines'}
            </p>
          </div>
        </div>

        {loading && visibleList.length === 0 ? (
          <div className="loading-state">Loading return records…</div>
        ) : visibleList.length === 0 ? (
          <div className="empty-state">
            <CheckCircle2 size={34} aria-hidden="true" />
            <h3>{tab === 'ISSUED' ? 'No pending returns!' : 'No returned books yet'}</h3>
            <p>
              {tab === 'ISSUED'
                ? 'Every borrowed book has been returned on time or no books match your search.'
                : 'Returned books and calculated fines will appear here.'}
            </p>
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="returns-table-caption"
            className="table-wrapper"
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Student</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  {tab === 'RETURNED' && <th>Returned Date</th>}
                  <th>{tab === 'ISSUED' ? 'Estimated Fine' : 'Recorded Fine'}</th>
                  <th>Status</th>
                  {tab === 'ISSUED' && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {visibleList.map((issue) => (
                  <tr key={issue.id} className={issue.overdue ? 'row-overdue' : ''}>
                    <th>
                      <span className="cell-primary">{issue.bookTitle}</span>
                      <span className="cell-secondary">{issue.bookAuthor}</span>
                    </th>
                    <td data-label="Student">
                      <span className="cell-primary">{issue.studentName}</span>
                      <span className="cell-secondary mono">{issue.studentCode}</span>
                    </td>
                    <td data-label="Issue Date" className="tabular">
                      {formatDate(issue.issueDate)}
                    </td>
                    <td data-label="Due Date" className="tabular">
                      {formatDate(issue.dueDate)}
                    </td>
                    {tab === 'RETURNED' && (
                      <td data-label="Returned Date" className="tabular">
                        {formatDate(issue.returnDate)}
                      </td>
                    )}
                    <td
                      data-label={tab === 'ISSUED' ? 'Estimated Fine' : 'Recorded Fine'}
                      className="tabular"
                      style={{
                        fontWeight:
                          (tab === 'ISSUED' ? issue.estimatedFine : issue.fineAmount) > 0
                            ? 700
                            : 500,
                        color:
                          (tab === 'ISSUED' ? issue.estimatedFine : issue.fineAmount) > 0
                            ? 'var(--danger)'
                            : 'var(--text-secondary)',
                      }}
                    >
                      {formatMoney(
                        tab === 'ISSUED' ? issue.estimatedFine : issue.fineAmount,
                        currencySymbol
                      )}
                    </td>
                    <td data-label="Status">
                      <IssueStatusBadge
                        status={issue.status}
                        overdue={issue.overdue}
                        daysOverdue={issue.daysOverdue}
                      />
                    </td>
                    {tab === 'ISSUED' && (
                      <td data-label="Actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => onOpenReturn(issue)}
                        >
                          <RotateCcw size={14} aria-hidden="true" />
                          Return Book
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
