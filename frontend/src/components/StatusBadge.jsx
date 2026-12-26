import { AlertCircle, CheckCircle2, Clock, RotateCcw } from 'lucide-react';

export function AvailabilityBadge({ availableCopies, totalCopies }) {
  if (availableCopies <= 0) {
    return (
      <span className="badge danger">
        <AlertCircle size={13} aria-hidden="true" />
        Unavailable (0/{totalCopies})
      </span>
    );
  }
  if (availableCopies === 1) {
    return (
      <span className="badge warning">
        <Clock size={13} aria-hidden="true" />
        Low Stock ({availableCopies}/{totalCopies})
      </span>
    );
  }
  return (
    <span className="badge success">
      <CheckCircle2 size={13} aria-hidden="true" />
      Available ({availableCopies}/{totalCopies})
    </span>
  );
}

export function IssueStatusBadge({ status, overdue, daysOverdue }) {
  if (status === 'RETURNED') {
    return (
      <span className="badge success">
        <RotateCcw size={13} aria-hidden="true" />
        Returned
      </span>
    );
  }
  if (overdue) {
    return (
      <span className="badge danger">
        <AlertCircle size={13} aria-hidden="true" />
        Overdue ({daysOverdue}d)
      </span>
    );
  }
  return (
    <span className="badge info">
      <Clock size={13} aria-hidden="true" />
      Borrowed
    </span>
  );
}
