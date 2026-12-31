import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarClock,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  Flower2,
  Inbox,
  Search,
  UserX,
  X,
} from "lucide-react";

import {
  useAppointments,
  useAppointmentStats,
  acceptAppointment,
  rejectAppointment,
  modifyAppointment,
  formatAppointmentDate,
  getTodayDateString,
  normalizeAppointmentTime,
  readAppointments,
  type AppointmentResult,
  type Appointment,
  type AppointmentStatus,
} from "../services/appointmentService";

import {
  getSlotsForDate,
  isConsultationSlotAvailable,
  useAvailability,
} from "../services/availabilityService";

import AdminDropdown from "../components/AdminDropdown";
import { confirmAction, notifyError, notifySuccess } from "../services/adminAlerts";

import "./appointment.css";

/* ============================================================
   STATUS BADGE COMPONENT
============================================================ */

function StatusBadge({ status }: { status: AppointmentStatus }) {
  const classes: Record<string, string> = {
    Pending: "mc-apt-status-pending",
    Accepted: "mc-apt-status-accepted",
    Rejected: "mc-apt-status-rejected",
    "Modification Requested": "mc-apt-status-modification",
  };
  const statusClass = classes[status] ?? "";

  return (
    <span className={`mc-apt-status ${statusClass}`}>
      <span className="mc-apt-status-dot" />
      {status}
    </span>
  );
}

/* ============================================================
   APPOINTMENT MANAGEMENT PAGE
============================================================ */

export default function AppointmentPage() {
  const appointments = useAppointments();
  const stats = useAppointmentStats();
  const availability = useAvailability();

  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState<"ALL" | AppointmentStatus>("ALL");

  // Dialog states
  const [rejectItem, setRejectItem] = useState<Appointment | null>(null);
  const [modifyItem, setModifyItem] = useState<Appointment | null>(null);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const detailsItem = appointments.find((item) => item.id === detailsId) ?? null;

  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const modalOpen = Boolean(rejectItem || modifyItem || detailsItem);

  // Form states for dialogs
  const [rejectionReason, setRejectionReason] = useState("Requested time unavailable");
  const [customRejectReason, setCustomRejectReason] = useState("");
  const [modifyReason, setModifyReason] = useState("");
  const [proposedDate, setProposedDate] = useState("");
  const [proposedTime, setProposedTime] = useState("");
  const [actionError, setActionError] = useState("");
  // Keep the calendar and KPI date current in the showroom timezone.
  const [, setClock] = useState(() => Date.now());
  useEffect(() => {
    const refresh = () => setClock(Date.now());
    const timer = window.setInterval(refresh, 30_000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const todayDate = getTodayDateString();
  const proposedSlots = proposedDate && modifyItem && proposedDate >= todayDate
    ? getSlotsForDate(
        proposedDate,
        appointments.filter((item) => item.id !== modifyItem.id),
        availability,
      ).filter((slot) => slot.isAvailable)
    : [];
  const proposedTimeValid = Boolean(
    proposedTime && proposedSlots.some((slot) => slot.time === proposedTime),
  );

  // A second administrator/tab may have handled the request already.
  const pendingItem = (id: string) =>
    appointments.find((item) => item.id === id && item.status === "Pending");

  useEffect(() => {
    if (!modalOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const dialog = document.querySelector<HTMLElement>(".mc-apt-dialog");
    dialog?.querySelector<HTMLElement>("button:not(:disabled)")?.focus();

    function handleKeyboard(event: KeyboardEvent) {
      // SweetAlert2 owns focus while a confirmation or notification is open.
      if (busyRef.current || event.defaultPrevented) return;
      if (event.key === "Escape") {
        setRejectItem(null);
        setModifyItem(null);
        setDetailsId(null);
        setActionError("");
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
        'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]',
      )).filter((element) => element.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", handleKeyboard);
    return () => {
      document.removeEventListener("keydown", handleKeyboard);
      if (!busyRef.current && previousFocus?.isConnected) previousFocus.focus();
    };
  }, [modalOpen]);

  function canAccept(item: Appointment) {
    const current = pendingItem(item.id);
    if (!current || current.date < todayDate) return false;
    return getSlotsForDate(
      current.date,
      appointments.filter((appointment) => appointment.id !== current.id),
      availability,
    ).some((slot) =>
      slot.time === normalizeAppointmentTime(current.time) && slot.isAvailable,
    );
  }

  /* ==========================================================
     FILTERED APPOINTMENTS
  ========================================================== */

  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return appointments.filter((item) => {
      const matchesSearch = [
        item.id,
        item.customer,
        item.service,
        item.date,
        item.time,
        item.status,
        item.email,
        item.phone,
      ].some((val) => String(val ?? "").toLowerCase().includes(query));

      const matchesTab = filterTab === "ALL" || item.status === filterTab;

      return matchesSearch && matchesTab;
    });
  }, [appointments, search, filterTab]);

  /* ==========================================================
     SHARED CONFIRMATION AND MUTATION FLOW
  ========================================================== */

  async function runAction(
    item: Appointment,
    title: string,
    description: string,
    confirmLabel: string,
    mutate: (current: Appointment) => AppointmentResult,
    onSaved: () => void,
    successTitle: string,
    successMessage: string,
  ) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setActionError("");

    try {
      const confirmed = await confirmAction(title, description, confirmLabel);
      if (!confirmed) return;

      // Re-read storage after the administrator confirms, not before.
      const current = readAppointments().find((row) => row.id === item.id);
      if (!current || current.status !== "Pending" ||
          current.date !== item.date ||
          normalizeAppointmentTime(current.time) !== normalizeAppointmentTime(item.time)) {
        throw new Error("This request has changed or has already been handled. Close this dialog and review the latest appointment.");
      }

      const response = mutate(current);
      if (!response.success) {
        throw new Error(response.error || "Unable to update this appointment.");
      }

      onSaved();
      await notifySuccess(successTitle, successMessage);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to update this appointment.");
      await notifyError(error);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function handleConfirmAccept(item: Appointment) {
    if (!canAccept(item)) {
      await notifyError("This request or time slot is no longer available. Please propose another time.");
      return;
    }

    await runAction(
      item,
      "Accept appointment?",
      `${item.customer} · ${formatAppointmentDate(item.date)} at ${item.time}. This will confirm the reserved consultation.`,
      "Confirm acceptance",
      (current) => {
        const others = readAppointments().filter((row) => row.id !== current.id);
        if (!isConsultationSlotAvailable(current.date, current.time, others)) {
          return { success: false, error: "The requested time is no longer available. Please propose another time." };
        }
        return acceptAppointment(current.id);
      },
      () => {},
      "Appointment accepted",
      "The appointment status has been updated. Contact the customer separately to confirm their visit.",
    );
  }

  async function reportFormError(message: string) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setActionError(message);
    try {
      await notifyError(message);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function handleConfirmReject() {
    if (!rejectItem || busyRef.current) return;
    const finalReason = rejectionReason === "Other"
      ? customRejectReason.trim()
      : rejectionReason.trim();

    if (!finalReason) {
      await reportFormError("Please provide a reason for rejection.");
      return;
    }

    await runAction(
      rejectItem,
      "Reject appointment?",
      "The pending request will be rejected and its reserved time slot released.",
      "Reject appointment",
      (current) => rejectAppointment(current.id, finalReason),
      () => {
        setRejectItem(null);
        setCustomRejectReason("");
      },
      "Appointment rejected",
      "The appointment status has been updated and the slot released. Please notify the customer separately.",
    );
  }

  async function handleConfirmModify() {
    if (!modifyItem || busyRef.current) return;
    const trimmedReason = modifyReason.trim();

    if (!trimmedReason) {
      await reportFormError("Please provide an explanation for the customer.");
      return;
    }

    if (Boolean(proposedDate) !== Boolean(proposedTime)) {
      await reportFormError("Select both a proposed date and time, or leave both empty.");
      return;
    }

    if (proposedDate && !proposedTimeValid) {
      await reportFormError("The proposed time is no longer available. Choose another slot.");
      return;
    }

    await runAction(
      modifyItem,
      "Request a modification?",
      "The original reservation will be released. A proposed time is not reserved until a new booking request is created.",
      "Save modification",
      (current) => {
        if (proposedDate && proposedTime) {
          const others = readAppointments().filter((row) => row.id !== current.id);
          if (!isConsultationSlotAvailable(proposedDate, proposedTime, others)) {
            return { success: false, error: "The proposed time is no longer available. Choose another slot." };
          }
        }
        return modifyAppointment(current.id, {
          reason: trimmedReason,
          proposedDate: proposedDate || undefined,
          proposedTime: proposedTime || undefined,
        });
      },
      () => {
        setModifyItem(null);
        setModifyReason("");
        setProposedDate("");
        setProposedTime("");
      },
      "Modification saved",
      "The proposal was saved. Contact the customer to agree on a new booking; no proposed slot has been reserved.",
    );
  }

  return (
    <div className="mc-appointments-view">
      {/* =====================================================
          PAGE HEADER
      ===================================================== */}

      <section className="mc-apt-header">
        <div>
          <div className="mc-apt-eyebrow">
            <Flower2 size={15} />
            MUHURTHAM COLLECTION · SHOWROOM
          </div>
          <h1>Appointment requests</h1>
          <p>
            Manage private consultations, view customer requests, and plan your
            showroom calendar.
          </p>
        </div>
      </section>

      {/* =====================================================
          KPI STAT CARDS
      ===================================================== */}

      <section className="mc-apt-stats" aria-label="Appointment overview">
        <div className="mc-apt-stat-card">
          <div className="mc-apt-stat-icon">
            <Inbox size={20} />
          </div>
          <span className="mc-apt-stat-title">Pending requests</span>
          <strong>{stats.pending}</strong>
          <small>Awaiting your decision</small>
        </div>

        <div className="mc-apt-stat-card">
          <div className="mc-apt-stat-icon">
            <CheckCircle2 size={20} />
          </div>
          <span className="mc-apt-stat-title">Accepted total</span>
          <strong>{stats.accepted}</strong>
          <small>{stats.acceptedToday} confirmed for today</small>
        </div>

        <div className="mc-apt-stat-card">
          <div className="mc-apt-stat-icon">
            <CalendarClock size={20} />
          </div>
          <span className="mc-apt-stat-title">Modifications</span>
          <strong>{stats.modificationRequested}</strong>
          <small>Awaiting a new booking</small>
        </div>

        <div className="mc-apt-stat-card">
          <div className="mc-apt-stat-icon">
            <UserX size={20} />
          </div>
          <span className="mc-apt-stat-title">Rejected</span>
          <strong>{stats.rejected}</strong>
          <small>Released showroom slots</small>
        </div>
      </section>

      {/* =====================================================
          MAIN APPOINTMENTS PANEL
      ===================================================== */}

      <section className="mc-apt-panel">
        {/* TOOLBAR */}
        <div className="mc-apt-toolbar">
          <label className="mc-apt-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search by customer, service or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search appointments"
            />
          </label>

          <div className="mc-apt-filter-group">
            <div className="mc-apt-tabs" role="group" aria-label="Filter appointments by status">
              {(
                [
                  "ALL",
                  "Pending",
                  "Accepted",
                  "Modification Requested",
                  "Rejected",
                ] as const
              ).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`mc-apt-tab ${filterTab === tab ? "active" : ""}`}
                  onClick={() => setFilterTab(tab)}
                  aria-pressed={filterTab === tab}
                >
                  {tab === "Modification Requested" ? "Modifications" : tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* APPOINTMENTS TABLE */}
        <div className="mc-apt-table-wrap">
          <table className="mc-apt-table">
            <thead>
              <tr>
                <th scope="col">Customer</th>
                <th scope="col">Service</th>
                <th scope="col">Date</th>
                <th scope="col">Time</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map((item) => (
                <tr key={item.id}>
                  {/* CUSTOMER */}
                  <td>
                    <div className="mc-apt-customer-cell">
                      <span className="mc-apt-avatar">
                        {item.customer.charAt(0)}
                      </span>
                      <div className="mc-apt-customer-info">
                        <strong>{item.customer}</strong>
                        <small>{item.id}</small>
                      </div>
                    </div>
                  </td>

                  {/* SERVICE */}
                  <td className="mc-apt-service-cell">{item.service}</td>

                  {/* DATE */}
                  <td className="mc-apt-date-cell">
                    {formatAppointmentDate(item.date)}
                  </td>

                  {/* TIME */}
                  <td>
                    <span className="mc-apt-time-badge">
                      <Clock3 size={12} />
                      {item.time}
                    </span>
                  </td>

                  {/* STATUS */}
                  <td>
                    <StatusBadge status={item.status} />
                  </td>

                  {/* DIRECT ACTION BUTTONS (NO DROPDOWN) */}
                  <td>
                    <div className="mc-apt-actions">
                      {item.status === "Pending" ? (
                        <>
                          {/* ACCEPT */}
                          <button
                            type="button"
                            className="mc-btn-accept"
                            title={canAccept(item) ? "Accept appointment" : "Requested time unavailable"}
                            disabled={busy || !canAccept(item)}
                            onClick={() => void handleConfirmAccept(item)}
                          >
                            <Check size={14} />
                            Accept
                          </button>

                          {/* REJECT */}
                          <button
                            type="button"
                            className="mc-btn-reject"
                            title="Reject appointment"
                            disabled={busy}
                            onClick={() => {
                              setActionError("");
                              setRejectionReason("Requested time unavailable");
                              setCustomRejectReason("");
                              setRejectItem(item);
                            }}
                          >
                            <X size={14} />
                            Reject
                          </button>

                          {/* ASK TO MODIFY */}
                          <button
                            type="button"
                            className="mc-btn-modify"
                            title="Ask to modify date or time"
                            disabled={busy}
                            onClick={() => {
                              setActionError("");
                              setModifyReason("");
                              setProposedDate("");
                              setProposedTime("");
                              setModifyItem(item);
                            }}
                          >
                            <CalendarClock size={14} />
                            Ask to Modify
                          </button>

                          {/* VIEW DETAILS */}
                          <button
                            type="button"
                            className="mc-btn-view-details"
                            title="View full details"
                            aria-label={`View details for ${item.customer}`}
                            disabled={busy}
                            onClick={() => setDetailsId(item.id)}
                          >
                            <Eye size={14} />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="mc-btn-view-details"
                          disabled={busy}
                          onClick={() => setDetailsId(item.id)}
                        >
                          <Eye size={14} />
                          View details
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredAppointments.length === 0 && (
                <tr>
                  <td colSpan={6} className="mc-apt-empty">
                    No appointments match your search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* =====================================================
          REJECT REASON MODAL
      ===================================================== */}

      {rejectItem && (
        <div className="mc-apt-modal-overlay" role="presentation">
          <div
            className="mc-apt-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mc-reject-title"
          >
            <div className="mc-apt-dialog-header">
              <div className="mc-apt-dialog-title">
                <span className="mc-apt-eyebrow">DECLINE REQUEST</span>
                <h3 id="mc-reject-title">Reject Appointment</h3>
              </div>
              <button
                type="button"
                className="mc-apt-dialog-close"
                disabled={busy}
                onClick={() => setRejectItem(null)}
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mc-apt-summary-box">
              <div className="mc-apt-summary-item">
                <span>Customer</span>
                <strong>{rejectItem.customer}</strong>
              </div>
              <div className="mc-apt-summary-item">
                <span>Date & Time</span>
                <strong>
                  {formatAppointmentDate(rejectItem.date)} at {rejectItem.time}
                </strong>
              </div>
            </div>

            <div className="mc-apt-form-field">
              <AdminDropdown
                label="Reason for rejection *"
                value={rejectionReason}
                disabled={busy}
                onChange={(value) => {
                  setRejectionReason(value);
                  setActionError("");
                }}
                options={[
                  { value: "Requested time unavailable", label: "Requested time unavailable" },
                  { value: "Showroom closed for private event", label: "Showroom closed for private event" },
                  { value: "Appointment slot fully booked", label: "Appointment slot fully booked" },
                  { value: "Stylist unavailable on this date", label: "Stylist unavailable on this date" },
                  { value: "Other", label: "Other custom reason" },
                ]}
              />
            </div>

            {!pendingItem(rejectItem.id) && (
              <p role="alert" className="mc-apt-field-error">
                This request has already changed. Close the dialog and review its latest status.
              </p>
            )}

            {rejectionReason === "Other" && (
              <div className="mc-apt-form-field">
                <label htmlFor="custom-reject-reason">
                  Specify reason *
                </label>
                <textarea
                  id="custom-reject-reason"
                  rows={3}
                  value={customRejectReason}
                  disabled={busy}
                  placeholder="Explain why this request is being declined..."
                  onChange={(e) => setCustomRejectReason(e.target.value)}
                />
              </div>
            )}

            {actionError && (
              <p role="alert" className="mc-apt-field-error">
                {actionError}
              </p>
            )}

            <div className="mc-apt-dialog-actions">
              <button
                type="button"
                className="mc-apt-dialog-cancel"
                disabled={busy}
                onClick={() => setRejectItem(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="mc-apt-dialog-confirm-reject"
                disabled={busy || !pendingItem(rejectItem.id)}
                onClick={() => void handleConfirmReject()}
              >
                Reject Appointment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          ASK TO MODIFY MODAL
      ===================================================== */}

      {modifyItem && (
        <div className="mc-apt-modal-overlay" role="presentation">
          <div
            className="mc-apt-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mc-modify-title"
          >
            <div className="mc-apt-dialog-header">
              <div className="mc-apt-dialog-title">
                <span className="mc-apt-eyebrow">SCHEDULE MODIFICATION</span>
                <h3 id="mc-modify-title">Ask to Modify</h3>
              </div>
              <button
                type="button"
                className="mc-apt-dialog-close"
                disabled={busy}
                onClick={() => setModifyItem(null)}
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mc-apt-summary-box">
              <div className="mc-apt-summary-item">
                <span>Customer</span>
                <strong>{modifyItem.customer}</strong>
              </div>
              <div className="mc-apt-summary-item">
                <span>Original Request</span>
                <strong>
                  {formatAppointmentDate(modifyItem.date)} at {modifyItem.time}
                </strong>
              </div>
            </div>

            <div className="mc-apt-form-field">
              <label htmlFor="modify-explanation">
                Explanation for customer *
              </label>
              <textarea
                id="modify-explanation"
                rows={3}
                placeholder="e.g. We have a bridal party at 10:00 AM. Would 2:30 PM on the same date or the following Saturday work for you?"
                value={modifyReason}
                disabled={busy}
                onChange={(e) => setModifyReason(e.target.value)}
                required
              />
            </div>

            <div className="mc-apt-date-time-grid">
              <div className="mc-apt-form-field">
                <label htmlFor="proposed-date">Proposed date (optional)</label>
                <input
                  id="proposed-date"
                  type="date"
                  min={todayDate}
                  disabled={busy}
                  value={proposedDate}
                  onChange={(e) => {
                    setProposedDate(e.target.value);
                    setProposedTime("");
                    setActionError("");
                  }}
                />
              </div>

              <div className="mc-apt-form-field">
                <AdminDropdown
                  label="Proposed time (optional)"
                  value={proposedTimeValid ? proposedTime : ""}
                  disabled={busy || !proposedDate || !proposedSlots.length}
                  onChange={(value) => {
                    setProposedTime(value);
                    setActionError("");
                  }}
                  options={[
                    { value: "", label: "No specific time proposed" },
                    ...proposedSlots.map((slot) => ({ value: slot.time, label: slot.time })),
                  ]}
                />
                {proposedDate && !proposedSlots.length && (
                  <small className="mc-apt-field-note" role="status">
                    No available consultation times on this date.
                  </small>
                )}
                {proposedTime && !proposedTimeValid && (
                  <small className="mc-apt-field-note mc-apt-field-error" role="alert">
                    The selected time has become unavailable.
                  </small>
                )}
              </div>
            </div>

            {!pendingItem(modifyItem.id) && (
              <p role="alert" className="mc-apt-field-error">
                This request has already changed. Close the dialog and review its latest status.
              </p>
            )}

            <p className="mc-apt-field-note">
              All times use Switzerland time. A modification releases the original slot; the proposed slot is not held.
            </p>

            {actionError && (
              <p role="alert" className="mc-apt-field-error">{actionError}</p>
            )}

            <div className="mc-apt-dialog-actions">
              <button
                type="button"
                className="mc-apt-dialog-cancel"
                disabled={busy}
                onClick={() => setModifyItem(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="mc-apt-dialog-confirm-modify"
                disabled={busy || !pendingItem(modifyItem.id)}
                onClick={() => void handleConfirmModify()}
              >
                Submit Modification
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          VIEW DETAILS MODAL
      ===================================================== */}

      {detailsItem && (
        <div className="mc-apt-modal-overlay" role="presentation">
          <div
            className="mc-apt-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mc-details-title"
          >
            <div className="mc-apt-dialog-header">
              <div className="mc-apt-dialog-title">
                <span className="mc-apt-eyebrow">APPOINTMENT DOSSIER</span>
                <h3 id="mc-details-title">{detailsItem.customer}</h3>
              </div>
              <button
                type="button"
                className="mc-apt-dialog-close"
                onClick={() => setDetailsId(null)}
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mc-apt-summary-box">
              <div className="mc-apt-summary-item">
                <span>Reference</span>
                <strong>{detailsItem.id}</strong>
              </div>
              <div className="mc-apt-summary-item">
                <span>Status</span>
                <StatusBadge status={detailsItem.status} />
              </div>
              <div className="mc-apt-summary-item">
                <span>Service</span>
                <strong>{detailsItem.service}</strong>
              </div>
              <div className="mc-apt-summary-item">
                <span>Schedule</span>
                <strong>
                  {formatAppointmentDate(detailsItem.date)} · {detailsItem.time}
                </strong>
              </div>
              <div className="mc-apt-summary-item">
                <span>Email</span>
                <strong>{detailsItem.email || "—"}</strong>
              </div>
              <div className="mc-apt-summary-item">
                <span>Phone</span>
                <strong>{detailsItem.phone || "—"}</strong>
              </div>
            </div>

            {detailsItem.notes && (
              <div className="mc-apt-form-field">
                <label>Customer message & notes</label>
                <div
                  style={{
                    background: "#fbf6ec",
                    padding: "12px 14px",
                    borderRadius: 8,
                    border: "1px solid #ebd9b8",
                    color: "#604531",
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                    fontSize: 13,
                    lineHeight: 1.6,
                  }}
                >
                  {detailsItem.notes}
                </div>
              </div>
            )}

            {detailsItem.rejectionReason && (
              <div className="mc-apt-form-field">
                <label style={{ color: "#9c412f" }}>Reason for rejection</label>
                <div
                  style={{
                    background: "#fff2ee",
                    padding: "10px 14px",
                    borderRadius: 8,
                    border: "1px solid #eccbc4",
                    color: "#9c412f",
                    fontSize: 13,
                  }}
                >
                  {detailsItem.rejectionReason}
                </div>
              </div>
            )}

            {detailsItem.modificationProposal && (
              <div className="mc-apt-form-field">
                <label style={{ color: "#875f28" }}>Modification proposal (not reserved)</label>
                <div
                  style={{
                    background: "#fbf5e7",
                    padding: "12px 14px",
                    borderRadius: 8,
                    border: "1px solid #e7d4b4",
                    color: "#6b4f24",
                    fontSize: 13,
                    lineHeight: 1.6,
                  }}
                >
                  <p>
                    <strong>Explanation:</strong>{" "}
                    {detailsItem.modificationProposal.reason}
                  </p>
                  {detailsItem.modificationProposal.proposedDate && (
                    <p style={{ marginTop: 4 }}>
                      <strong>Proposed Date:</strong>{" "}
                      {formatAppointmentDate(
                        detailsItem.modificationProposal.proposedDate,
                      )}
                    </p>
                  )}
                  {detailsItem.modificationProposal.proposedTime && (
                    <p style={{ marginTop: 4 }}>
                      <strong>Proposed Time:</strong>{" "}
                      {detailsItem.modificationProposal.proposedTime}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="mc-apt-dialog-actions">
              <button
                type="button"
                className="mc-apt-dialog-cancel"
                onClick={() => setDetailsId(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
