import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { api } from '../api/client.js';
import { AvailabilityBadge } from '../components/StatusBadge.jsx';
import BookFormModal from '../components/BookFormModal.jsx';
import BookAvailabilityModal from '../components/BookAvailabilityModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

export default function BooksPage({ onDataChanged, onQuickIssue, notify }) {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);

  const [availabilityOpen, setAvailabilityOpen] = useState(false);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityData, setAvailabilityData] = useState(null);

  const [deletingBook, setDeletingBook] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    try {
      const [list, cats] = await Promise.all([
        api.getBooks({ q: query.trim(), category, availableOnly }),
        api.getBookCategories(),
      ]);
      setBooks(list);
      setCategories(cats);
    } catch (err) {
      notify(err.message || 'Failed to load books.', 'error');
    } finally {
      setLoading(false);
    }
  }, [query, category, availableOnly, notify]);

  useEffect(() => {
    const timer = setTimeout(loadBooks, 180);
    return () => clearTimeout(timer);
  }, [loadBooks]);

  const handleSave = async (payload) => {
    if (editingBook) {
      await api.updateBook(editingBook.id, payload);
      notify(`Updated "${payload.title}".`, 'success');
    } else {
      await api.createBook(payload);
      notify(`Added "${payload.title}" to catalog.`, 'success');
    }
    await loadBooks();
    onDataChanged?.();
  };

  const handleDelete = async () => {
    if (!deletingBook) return;
    setDeleteBusy(true);
    try {
      await api.deleteBook(deletingBook.id);
      notify(`Deleted "${deletingBook.title}".`, 'success');
      setDeletingBook(null);
      await loadBooks();
      onDataChanged?.();
    } catch (err) {
      notify(err.message || 'Could not delete book.', 'error');
      setDeletingBook(null);
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleCheckAvailability = async (book) => {
    setAvailabilityOpen(true);
    setAvailabilityLoading(true);
    setAvailabilityData(null);
    try {
      const data = await api.getBookAvailability(book.id);
      setAvailabilityData(data);
    } catch (err) {
      notify(err.message || 'Failed to check availability.', 'error');
      setAvailabilityOpen(false);
    } finally {
      setAvailabilityLoading(false);
    }
  };

  return (
    <div>
      <div className="toolbar">
        <div className="search-box">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            aria-label="Search books by title, author, or ISBN"
            placeholder="Search by title, author, ISBN, or category…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="ALL">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <label className="checkbox-pill">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
          />
          Available only
        </label>

        <button
          type="button"
          className="btn btn-primary"
          style={{ marginLeft: 'auto' }}
          onClick={() => {
            setEditingBook(null);
            setFormOpen(true);
          }}
        >
          <Plus size={17} aria-hidden="true" />
          Add New Book
        </button>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 id="books-table-caption" className="card-title">
              Book Catalog ({books.length})
            </h2>
            <p className="card-desc">
              Manage titles, edit copies, search by title or author, and inspect real-time availability
            </p>
          </div>
        </div>

        {loading && books.length === 0 ? (
          <div className="loading-state">Loading books…</div>
        ) : books.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={34} aria-hidden="true" />
            <h3>No matching books found</h3>
            <p>
              {query || category !== 'ALL' || availableOnly
                ? 'Try adjusting your search query or filters.'
                : 'Start by adding your first book to the library catalog.'}
            </p>
            {!query && category === 'ALL' && !availableOnly && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingBook(null);
                  setFormOpen(true);
                }}
              >
                <Plus size={17} aria-hidden="true" />
                Add Book
              </button>
            )}
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="books-table-caption"
            className="table-wrapper"
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title & Author</th>
                  <th>ISBN</th>
                  <th>Category</th>
                  <th>Shelf</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book.id}>
                    <th>
                      <span className="cell-primary">{book.title}</span>
                      <span className="cell-secondary">{book.author}</span>
                    </th>
                    <td data-label="ISBN" className="mono">
                      {book.isbn}
                    </td>
                    <td data-label="Category">
                      <span className="badge neutral">{book.category}</span>
                    </td>
                    <td data-label="Shelf" className="tabular">
                      {book.shelfLocation || '—'}
                    </td>
                    <td data-label="Availability">
                      <AvailabilityBadge
                        availableCopies={book.availableCopies}
                        totalCopies={book.totalCopies}
                      />
                    </td>
                    <td data-label="Actions">
                      <div className="action-group">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          title="Check availability & borrowers"
                          onClick={() => handleCheckAvailability(book)}
                        >
                          <Eye size={14} aria-hidden="true" />
                          Check
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-icon btn-sm"
                          aria-label={`Edit ${book.title}`}
                          title="Edit book details"
                          onClick={() => {
                            setEditingBook(book);
                            setFormOpen(true);
                          }}
                        >
                          <Pencil size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-soft-danger btn-icon btn-sm"
                          aria-label={`Delete ${book.title}`}
                          title="Delete book"
                          onClick={() => setDeletingBook(book)}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <BookFormModal
        open={formOpen}
        book={editingBook}
        onClose={() => setFormOpen(false)}
        onSave={handleSave}
      />

      <BookAvailabilityModal
        open={availabilityOpen}
        loading={availabilityLoading}
        data={availabilityData}
        onClose={() => setAvailabilityOpen(false)}
        onIssueClick={(book) => onQuickIssue?.(book)}
      />

      <ConfirmDialog
        open={Boolean(deletingBook)}
        title="Delete Book Record"
        message={
          deletingBook
            ? `Permanently delete "${deletingBook.title}" (${deletingBook.isbn}) from the library catalog? Books with active or past borrow history cannot be removed.`
            : ''
        }
        confirmLabel="Delete Book"
        busy={deleteBusy}
        onConfirm={handleDelete}
        onCancel={() => setDeletingBook(null)}
      />
    </div>
  );
}
