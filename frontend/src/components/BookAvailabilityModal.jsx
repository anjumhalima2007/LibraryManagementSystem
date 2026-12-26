import ModalDialog from './ModalDialog.jsx';
import { AvailabilityBadge, IssueStatusBadge } from './StatusBadge.jsx';
import { formatDate } from '../utils/format.js';

export default function BookAvailabilityModal({ open, loading, data, onClose, onIssueClick }) {
  const book = data?.book;

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={book ? book.title : 'Book Availability'}
      subtitle={book ? `by ${book.author} • ISBN ${book.isbn}` : 'Checking real-time inventory…'}
      size="wide"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          {book && book.available && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose();
                onIssueClick?.(book);
              }}
            >
              Issue This Book
            </button>
          )}
        </>
      }
    >
      {loading && <div className="loading-state">Checking availability…</div>}
      {!loading && data && book && (
        <>
          <div style={{ marginBottom: '1rem' }}>
            <AvailabilityBadge availableCopies={book.availableCopies} totalCopies={book.totalCopies} />
          </div>

          <div className="info-grid">
            <div className="info-item">
              <div className="info-item-label">Available Copies</div>
              <div className="info-item-value tabular">{data.availableCopies}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Total Copies</div>
              <div className="info-item-value tabular">{data.totalCopies}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Category</div>
              <div className="info-item-value">{book.category}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Shelf Location</div>
              <div className="info-item-value">{book.shelfLocation || 'Not assigned'}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Publisher</div>
              <div className="info-item-value">{book.publisher || '—'}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Publication Year</div>
              <div className="info-item-value tabular">{book.publicationYear || '—'}</div>
            </div>
          </div>

          <h2 style={{ fontSize: '0.96rem', margin: '0 0 0.65rem' }}>
            Currently Borrowed Copies ({data.activeIssuesCount})
          </h2>

          {data.activeIssues.length === 0 ? (
            <div className="form-alert success" style={{ marginBottom: 0 }}>
              All copies are currently on the shelf and ready to be issued.
            </div>
          ) : (
            <div tabIndex={0} role="region" aria-label="Active borrowers" className="table-wrapper" style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Issued</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.activeIssues.map((issue) => (
                    <tr key={issue.id} className={issue.overdue ? 'row-overdue' : ''}>
                      <th>
                        <span className="cell-primary">{issue.studentName}</span>
                        <span className="cell-secondary mono">{issue.studentCode}</span>
                      </th>
                      <td data-label="Issued" className="tabular">{formatDate(issue.issueDate)}</td>
                      <td data-label="Due Date" className="tabular">{formatDate(issue.dueDate)}</td>
                      <td data-label="Status">
                        <IssueStatusBadge status={issue.status} overdue={issue.overdue} daysOverdue={issue.daysOverdue} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </ModalDialog>
  );
}
