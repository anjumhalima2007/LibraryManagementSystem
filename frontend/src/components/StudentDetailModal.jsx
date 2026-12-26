import ModalDialog from './ModalDialog.jsx';
import { IssueStatusBadge } from './StatusBadge.jsx';
import { formatDate, formatMoney } from '../utils/format.js';

export default function StudentDetailModal({ open, loading, data, currencySymbol = '\u20B9', onClose }) {
  const student = data?.student;

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={student ? student.fullName : 'Student Details'}
      subtitle={student ? `${student.studentCode} • ${student.department}` : 'Loading student profile…'}
      size="wide"
      footer={
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
      }
    >
      {loading && <div className="loading-state">Loading student details…</div>}
      {!loading && student && (
        <>
          <div className="info-grid">
            <div className="info-item">
              <div className="info-item-label">Registration Number</div>
              <div className="info-item-value mono">{student.studentCode}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Email</div>
              <div className="info-item-value">{student.email}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Phone</div>
              <div className="info-item-value">{student.phone || 'Not provided'}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Academic Year</div>
              <div className="info-item-value">{student.academicYear || '—'}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Active Borrowed Books</div>
              <div className="info-item-value tabular">{student.activeBorrowedCount}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Total Recorded Fines</div>
              <div className="info-item-value tabular">{formatMoney(student.totalFines, currencySymbol)}</div>
            </div>
          </div>

          <h2 style={{ fontSize: '0.96rem', margin: '0 0 0.65rem' }}>
            Borrowing History ({data.history.length})
          </h2>

          {data.history.length === 0 ? (
            <div className="form-alert info" style={{ marginBottom: 0 }}>
              This student has not borrowed any books yet.
            </div>
          ) : (
            <div tabIndex={0} role="region" aria-label="Student borrowing history" className="table-wrapper" style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Issued</th>
                    <th>Due Date</th>
                    <th>Returned</th>
                    <th>Fine</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.history.map((issue) => (
                    <tr key={issue.id} className={issue.overdue ? 'row-overdue' : ''}>
                      <th>
                        <span className="cell-primary">{issue.bookTitle}</span>
                        <span className="cell-secondary">{issue.bookAuthor}</span>
                      </th>
                      <td data-label="Issued" className="tabular">{formatDate(issue.issueDate)}</td>
                      <td data-label="Due Date" className="tabular">{formatDate(issue.dueDate)}</td>
                      <td data-label="Returned" className="tabular">{formatDate(issue.returnDate)}</td>
                      <td data-label="Fine" className="tabular">
                        {issue.status === 'RETURNED'
                          ? formatMoney(issue.fineAmount, currencySymbol)
                          : issue.estimatedFine > 0
                            ? `${formatMoney(issue.estimatedFine, currencySymbol)} (est.)`
                            : '—'}
                      </td>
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
