import { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { api } from '../api/client.js';
import { formatMoney } from '../utils/format.js';
import StudentFormModal from '../components/StudentFormModal.jsx';
import StudentDetailModal from '../components/StudentDetailModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

export default function StudentsPage({ currencySymbol = '\u20B9', onDataChanged, notify }) {
  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailData, setDetailData] = useState(null);

  const [deletingStudent, setDeletingStudent] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const list = await api.getStudents(query.trim());
      setStudents(list);
    } catch (err) {
      notify(err.message || 'Failed to load students.', 'error');
    } finally {
      setLoading(false);
    }
  }, [query, notify]);

  useEffect(() => {
    const timer = setTimeout(loadStudents, 180);
    return () => clearTimeout(timer);
  }, [loadStudents]);

  const handleSave = async (payload) => {
    if (editingStudent) {
      await api.updateStudent(editingStudent.id, payload);
      notify(`Updated ${payload.fullName}.`, 'success');
    } else {
      await api.createStudent(payload);
      notify(`Registered ${payload.fullName} (${payload.studentCode}).`, 'success');
    }
    await loadStudents();
    onDataChanged?.();
  };

  const handleDelete = async () => {
    if (!deletingStudent) return;
    setDeleteBusy(true);
    try {
      await api.deleteStudent(deletingStudent.id);
      notify(`Removed ${deletingStudent.fullName}.`, 'success');
      setDeletingStudent(null);
      await loadStudents();
      onDataChanged?.();
    } catch (err) {
      notify(err.message || 'Could not delete student.', 'error');
      setDeletingStudent(null);
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleViewDetails = async (student) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailData(null);
    try {
      const data = await api.getStudentDetails(student.id);
      setDetailData(data);
    } catch (err) {
      notify(err.message || 'Failed to load student details.', 'error');
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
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
            aria-label="Search students by name or registration number"
            placeholder="Search by name, 11-digit registration number, or email…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <button
          type="button"
          className="btn btn-primary"
          style={{ marginLeft: 'auto' }}
          onClick={() => {
            setEditingStudent(null);
            setFormOpen(true);
          }}
        >
          <Plus size={17} aria-hidden="true" />
          Register Student
        </button>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 id="students-table-caption" className="card-title">
              Student Directory ({students.length})
            </h2>
            <p className="card-desc">
              Register new members, view borrowing history, update contact details, or remove records
            </p>
          </div>
        </div>

        {loading && students.length === 0 ? (
          <div className="loading-state">Loading students…</div>
        ) : students.length === 0 ? (
          <div className="empty-state">
            <Users size={34} aria-hidden="true" />
            <h3>No students found</h3>
            <p>
              {query
                ? 'No registered student matches your search query.'
                : 'Register your first student to start issuing books.'}
            </p>
            {!query && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingStudent(null);
                  setFormOpen(true);
                }}
              >
                <Plus size={17} aria-hidden="true" />
                Register Student
              </button>
            )}
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="students-table-caption"
            className="table-wrapper"
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Reg. Number</th>
                  <th>Department</th>
                  <th>Active Loans</th>
                  <th>Total Fines</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <th>
                      <span className="cell-primary">{student.fullName}</span>
                      <span className="cell-secondary">{student.email}</span>
                    </th>
                    <td data-label="Reg. Number" className="mono">
                      {student.studentCode}
                    </td>
                    <td data-label="Department">
                      <span className="cell-primary">{student.department}</span>
                      <span className="cell-secondary">{student.academicYear || '—'}</span>
                    </td>
                    <td data-label="Active Loans">
                      <span className={`badge ${student.activeBorrowedCount > 0 ? 'info' : 'neutral'} tabular`}>
                        {student.activeBorrowedCount} active
                      </span>
                    </td>
                    <td data-label="Total Fines" className="tabular">
                      {formatMoney(student.totalFines, currencySymbol)}
                    </td>
                    <td data-label="Actions">
                      <div className="action-group">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleViewDetails(student)}
                        >
                          <Eye size={14} aria-hidden="true" />
                          Details
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-icon btn-sm"
                          aria-label={`Edit ${student.fullName}`}
                          title="Edit student information"
                          onClick={() => {
                            setEditingStudent(student);
                            setFormOpen(true);
                          }}
                        >
                          <Pencil size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-soft-danger btn-icon btn-sm"
                          aria-label={`Delete ${student.fullName}`}
                          title="Delete student record"
                          onClick={() => setDeletingStudent(student)}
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

      <StudentFormModal
        open={formOpen}
        student={editingStudent}
        onClose={() => setFormOpen(false)}
        onSave={handleSave}
      />

      <StudentDetailModal
        open={detailOpen}
        loading={detailLoading}
        data={detailData}
        currencySymbol={currencySymbol}
        onClose={() => setDetailOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deletingStudent)}
        title="Delete Student Record"
        message={
          deletingStudent
            ? `Permanently delete ${deletingStudent.fullName} (${deletingStudent.studentCode})? Students with active or historical borrow records cannot be removed.`
            : ''
        }
        confirmLabel="Delete Student"
        busy={deleteBusy}
        onConfirm={handleDelete}
        onCancel={() => setDeletingStudent(null)}
      />
    </div>
  );
}
