import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookCheck,
  CheckCircle2,
  RotateCcw,
  Search,
} from 'lucide-react';
import { api } from '../api/client.js';
import { IssueStatusBadge } from '../components/StatusBadge.jsx';
import { addDaysISO, formatDate, todayISO } from '../utils/format.js';

export default function IssuePage({
  preselectedBook,
  onClearPreselectedBook,
  defaultLoanDays = 14,
  onDataChanged,
  onOpenReturn,
  notify,
  refreshKey,
}) {
  const [books, setBooks] = useState([]);
  const [students, setStudents] = useState([]);
  const [issues, setIssues] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ISSUED');
  const [search, setSearch] = useState('');
  const [loadingList, setLoadingList] = useState(true);

  const [bookId, setBookId] = useState('');
  const [studentId, setStudentId] = useState('');
  const [issueDate, setIssueDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState(addDaysISO(todayISO(), defaultLoanDays));
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const loadFormOptions = useCallback(async () => {
    try {
      const [bookList, studentList] = await Promise.all([api.getBooks(), api.getStudents()]);
      setBooks(bookList);
      setStudents(studentList);
    } catch (err) {
      notify(err.message || 'Failed to load books or students.', 'error');
    }
  }, [notify]);

  const loadIssues = useCallback(async () => {
    setLoadingList(true);
    try {
      const list = await api.getIssues(statusFilter, search.trim());
      setIssues(list);
    } catch (err) {
      notify(err.message || 'Failed to load issued books.', 'error');
    } finally {
      setLoadingList(false);
    }
  }, [statusFilter, search, notify]);

  useEffect(() => {
    loadFormOptions();
  }, [loadFormOptions, refreshKey]);

  useEffect(() => {
    const timer = setTimeout(loadIssues, 160);
    return () => clearTimeout(timer);
  }, [loadIssues, refreshKey]);

  useEffect(() => {
    if (preselectedBook) {
      setBookId(String(preselectedBook.id));
      onClearPreselectedBook?.();
    }
  }, [preselectedBook, onClearPreselectedBook]);

  const selectedBook = useMemo(
    () => books.find((b) => String(b.id) === String(bookId)) || null,
    [books, bookId]
  );

  const isSelectedUnavailable = selectedBook ? selectedBook.availableCopies <= 0 : false;

  const handleIssueDateChange = (value) => {
    setIssueDate(value);
    if (dueDate && value && dueDate < value) {
      setDueDate(addDaysISO(value, defaultLoanDays));
    }
  };

  const applyLoanPreset = (days) => {
    setDueDate(addDaysISO(issueDate || todayISO(), days));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!bookId || !studentId) {
      setFormError('Please select both a student and a book.');
      return;
    }
    if (isSelectedUnavailable) {
      setFormError('This book has 0 available copies and cannot be issued.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.issueBook({
        bookId: Number(bookId),
        studentId: Number(studentId),
        issueDate,
        dueDate,
        notes: notes.trim() || null,
      });
      notify(`Issued "${created.bookTitle}" to ${created.studentName}.`, 'success');
      setBookId('');
      setNotes('');
      setDueDate(addDaysISO(issueDate, defaultLoanDays));
      await Promise.all([loadFormOptions(), loadIssues()]);
      onDataChanged?.();
    } catch (err) {
      setFormError(err.message || 'Unable to issue book.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="split-layout">
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Issue a Book</h2>
            <p className="card-desc">Unavailable books are automatically blocked from checkout</p>
          </div>
        </div>

        <div className="card-body">
          {formError && (
            <div className="form-alert error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-grid">
            <div className="field full">
              <label htmlFor="issue-student">
                Select Student<span className="required-mark">*</span>
              </label>
              <select
                id="issue-student"
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              >
                <option value="">Choose a registered student…</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.studentCode})
                  </option>
                ))}
              </select>
              <div className="error-msg">
                <span role="img" aria-label="Error">⚠</span> Select a student.
              </div>
            </div>

            <div className="field full">
              <label htmlFor="issue-book">
                Select Book<span className="required-mark">*</span>
              </label>
              <select
                id="issue-book"
                required
                value={bookId}
                onChange={(e) => setBookId(e.target.value)}
              >
                <option value="">Choose a book from catalog…</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} — {b.author} ({b.availableCopies}/{b.totalCopies} available)
                    {b.availableCopies <= 0 ? ' [UNAVAILABLE]' : ''}
                  </option>
                ))}
              </select>
              <div className="error-msg">
                <span role="img" aria-label="Error">⚠</span> Select a book.
              </div>

              {selectedBook && (
                <div className={`availability-box ${isSelectedUnavailable ? 'empty' : 'ok'}`}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.88rem' }}>
                    {isSelectedUnavailable ? (
                      <AlertCircle size={17} aria-hidden="true" />
                    ) : (
                      <CheckCircle2 size={17} aria-hidden="true" />
                    )}
                    <span>
                      {isSelectedUnavailable
                        ? 'Currently unavailable — issuing blocked'
                        : `${selectedBook.availableCopies} of ${selectedBook.totalCopies} copies available`}
                    </span>
                  </div>
                  {selectedBook.shelfLocation && (
                    <span className="mono" style={{ fontSize: '0.8rem' }}>
                      Shelf {selectedBook.shelfLocation}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="field">
              <label htmlFor="issue-date">
                Issue Date<span className="required-mark">*</span>
              </label>
              <input
                id="issue-date"
                type="date"
                required
                value={issueDate}
                onChange={(e) => handleIssueDateChange(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="due-date">
                Return Due Date<span className="required-mark">*</span>
              </label>
              <input
                id="due-date"
                type="date"
                required
                min={issueDate}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
              <div className="error-msg">
                <span role="img" aria-label="Error">⚠</span> Due date must be on or after the issue date.
              </div>
            </div>

            <div className="field full" style={{ marginTop: '-0.35rem' }}>
              <span className="hint">Quick due-date presets from issue date:</span>
              <div className="preset-row">
                <button type="button" className="preset-btn" onClick={() => applyLoanPreset(7)}>
                  +7 Days
                </button>
                <button type="button" className="preset-btn" onClick={() => applyLoanPreset(14)}>
                  +14 Days
                </button>
                <button type="button" className="preset-btn" onClick={() => applyLoanPreset(30)}>
                  +30 Days
                </button>
              </div>
            </div>

            <div className="field full">
              <label htmlFor="issue-notes">Notes (optional)</label>
              <textarea
                id="issue-notes"
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Course reference, exam prep, special permission…"
              />
            </div>

            <div className="field full">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || isSelectedUnavailable}
              >
                <BookCheck size={17} aria-hidden="true" />
                {submitting
                  ? 'Issuing Book…'
                  : isSelectedUnavailable
                    ? 'Unavailable — Cannot Issue'
                    : 'Confirm Book Issue'}
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 id="issued-books-caption" className="card-title">
              Issued Books ({issues.length})
            </h2>
            <p className="card-desc">Track active loans, due dates, and overdue items</p>
          </div>
          <div className="tabs" role="tablist" aria-label="Filter issued books">
            {[
              { id: 'ISSUED', label: 'Active' },
              { id: 'OVERDUE', label: 'Overdue' },
              { id: 'RETURNED', label: 'Returned' },
              { id: 'ALL', label: 'All' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.id}
                className="tab-btn"
                onClick={() => setStatusFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ padding: '1rem 1.25rem 0' }}>
          <div className="search-box" style={{ maxWidth: '100%' }}>
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              className="search-input"
              aria-label="Filter issued records"
              placeholder="Filter by book title, author, student name, or reg. number…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div style={{ marginTop: '0.9rem' }}>
          {loadingList && issues.length === 0 ? (
            <div className="loading-state">Loading issued books…</div>
          ) : issues.length === 0 ? (
            <div className="empty-state">
              <BookCheck size={32} aria-hidden="true" />
              <h3>No issue records found</h3>
              <p>Try switching tabs or issuing a new book using the form.</p>
            </div>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="issued-books-caption"
              className="table-wrapper"
            >
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Student</th>
                    <th>Issued</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {issues.map((issue) => (
                    <tr key={issue.id} className={issue.overdue ? 'row-overdue' : ''}>
                      <th>
                        <span className="cell-primary">{issue.bookTitle}</span>
                        <span className="cell-secondary">{issue.bookAuthor}</span>
                      </th>
                      <td data-label="Student">
                        <span className="cell-primary">{issue.studentName}</span>
                        <span className="cell-secondary mono">{issue.studentCode}</span>
                      </td>
                      <td data-label="Issued" className="tabular">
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
                            {formatDate(issue.returnDate)}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
