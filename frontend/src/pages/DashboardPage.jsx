import {
  AlertTriangle,
  ArrowRight,
  BookCopy,
  BookOpen,
  RotateCcw,
  Users,
} from 'lucide-react';
import { IssueStatusBadge } from '../components/StatusBadge.jsx';
import { formatDate, formatMoney } from '../utils/format.js';

export default function DashboardPage({ dashboard, loading, onNavigate, onOpenReturn }) {
  if (loading && !dashboard) {
    return <div className="loading-state">Loading dashboard summary…</div>;
  }

  const stats = dashboard || {
    totalBookTitles: 0,
    totalBookCopies: 0,
    availableBookCopies: 0,
    totalStudents: 0,
    currentlyBorrowedBooks: 0,
    overdueBooks: 0,
    totalFinesCollected: 0,
    finePerDay: 5,
    currencySymbol: '\u20B9',
    recentlyBorrowedBooks: [],
  };

  return (
    <div>
      <section className="stats-grid" aria-label="Library key metrics">
        <button
          type="button"
          className="stat-card clickable"
          onClick={() => onNavigate('books')}
        >
          <div>
            <p className="stat-label">Total Books</p>
            <p className="stat-value">{stats.totalBookCopies}</p>
            <p className="stat-meta">
              {stats.totalBookTitles} unique titles • {stats.availableBookCopies} available
            </p>
          </div>
          <div className="stat-icon green">
            <BookOpen size={22} aria-hidden="true" />
          </div>
        </button>

        <button
          type="button"
          className="stat-card clickable"
          onClick={() => onNavigate('students')}
        >
          <div>
            <p className="stat-label">Registered Students</p>
            <p className="stat-value">{stats.totalStudents}</p>
            <p className="stat-meta">Active library members</p>
          </div>
          <div className="stat-icon blue">
            <Users size={22} aria-hidden="true" />
          </div>
        </button>

        <button
          type="button"
          className="stat-card clickable"
          onClick={() => onNavigate('issue')}
        >
          <div>
            <p className="stat-label">Currently Borrowed</p>
            <p className="stat-value">{stats.currentlyBorrowedBooks}</p>
            <p className="stat-meta">Books pending return</p>
          </div>
          <div className="stat-icon amber">
            <BookCopy size={22} aria-hidden="true" />
          </div>
        </button>

        <button
          type="button"
          className={`stat-card clickable ${stats.overdueBooks > 0 ? 'alert' : ''}`}
          onClick={() => onNavigate('returns')}
        >
          <div>
            <p className="stat-label">Overdue Books</p>
            <p
              className="stat-value"
              style={{ color: stats.overdueBooks > 0 ? 'var(--danger)' : 'var(--text)' }}
            >
              {stats.overdueBooks}
            </p>
            <p className="stat-meta">
              {stats.overdueBooks > 0 ? 'Requires follow-up' : 'All loans on schedule'}
            </p>
          </div>
          <div className={`stat-icon ${stats.overdueBooks > 0 ? 'red' : 'green'}`}>
            <AlertTriangle size={22} aria-hidden="true" />
          </div>
        </button>
      </section>

      <div className="dashboard-strip">
        <div className="strip-metrics">
          <div>
            <span className="strip-metric-label">Late Fine Policy</span>
            <span className="strip-metric-value">
              {formatMoney(stats.finePerDay, stats.currencySymbol)} / overdue day
            </span>
          </div>
          <div>
            <span className="strip-metric-label">Collected Fines</span>
            <span className="strip-metric-value">
              {formatMoney(stats.totalFinesCollected, stats.currencySymbol)}
            </span>
          </div>
          <div>
            <span className="strip-metric-label">Catalog Utilization</span>
            <span className="strip-metric-value">
              {stats.totalBookCopies > 0
                ? `${Math.round(((stats.totalBookCopies - stats.availableBookCopies) / stats.totalBookCopies) * 100)}%`
                : '0%'}
            </span>
          </div>
        </div>

        <div className="action-group" style={{ flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('issue')}>
            Issue a Book
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('returns')}>
            Pending Returns
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 id="recent-borrowed-caption" className="card-title">
              Recently Borrowed Books
            </h2>
            <p className="card-desc">Latest lending activity across the library</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('issue')}
          >
            View All Issues
          </button>
        </div>

        {stats.recentlyBorrowedBooks.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={32} aria-hidden="true" />
            <h3>No borrowing activity yet</h3>
            <p>Issue your first book to a registered student to see it here.</p>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('issue')}>
              Issue First Book
            </button>
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="recent-borrowed-caption"
            className="table-wrapper"
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Book Title</th>
                  <th>Student</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentlyBorrowedBooks.map((issue) => (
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
                    <td data-label="Status">
                      <IssueStatusBadge
                        status={issue.status}
                        overdue={issue.overdue}
                        daysOverdue={issue.daysOverdue}
                      />
                    </td>
                    <td data-label="Actions">
                      {issue.status === 'ISSUED' ? (
                        <button
                          type="button"
                          className="btn btn-soft-primary btn-sm"
                          onClick={() => onOpenReturn(issue)}
                        >
                          <RotateCcw size={14} aria-hidden="true" />
                          Return
                        </button>
                      ) : (
                        <span className="cell-secondary tabular">
                          Returned {formatDate(issue.returnDate)}
                        </span>
                      )}
                    </td>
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
