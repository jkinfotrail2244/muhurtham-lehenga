import {
  useEffect,
  useState,
  useRef,
} from "react";

import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Flower2,
  Lock,
  Unlock,
  ShieldCheck,
  AlertTriangle,
  Users,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";

import Swal from "sweetalert2";

import {
  useAvailability,
  blockDate,
  unblockDate,
  toggleBlockSlot,
  getSlotsForDate,
  isDateBlocked,
  getBlockedDateReason,
  isDayOfWeekOpen,
  isTimeSlotBlocked,
  addTimeSlot,
  updateTimeSlot,
  deleteTimeSlot,
} from "../services/availabilityService";

import {
  useAppointments,
  getTodayDateString,
  formatAppointmentDate,
  getAppointmentTimeMinutes,
  normalizeAppointmentTime,
  isAppointmentReserved,
  isPastAppointmentSlot,
} from "../services/appointmentService";

import {
  confirmAction,
  notifyError,
  notifySuccess,
} from "../services/adminAlerts";

import "./availability.css";

/* ==========================================================
   SWEETALERT2 CONFIGURATION

   MUHURTHAM THEME
========================================================== */

const dialog = Swal.mixin({
  background: "#FCF7F0",
  color: "#28190F",

  confirmButtonColor: "#49301F",
  cancelButtonColor: "#87623E",

  showCancelButton: true,
  cancelButtonText: "Cancel",

  reverseButtons: true,
  heightAuto: false,

  customClass: {
    popup: "mc-swal-popup",
  },
});

/* ==========================================================
   CALENDAR CONSTANTS
========================================================== */

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAY_NAMES = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

/* ==========================================================
   CALENDAR HELPERS
========================================================== */

function dateKey(date: Date): string {
  return [
    date.getFullYear(),

    String(
      date.getMonth() + 1,
    ).padStart(2, "0"),

    String(
      date.getDate(),
    ).padStart(2, "0"),
  ].join("-");
}

function calendarDays(
  year: number,
  month: number,
) {
  const first = new Date(
    year,
    month,
    1,
    12,
  );

  const offset =
    (first.getDay() + 6) % 7;

  return Array.from(
    { length: 42 },

    (_, index) => {
      const date = new Date(
        year,
        month,
        index - offset + 1,
        12,
      );

      return {
        date,

        dateStr: dateKey(date),

        isCurrentMonth:
          date.getMonth() === month,
      };
    },
  );
}

/* ==========================================================
   MAIN AVAILABILITY PAGE
========================================================== */

export default function AvailabilityPage() {
  const availability =
    useAvailability();

  const appointments =
    useAppointments();

  /* ========================================================
     COMPONENT STATE
  ======================================================== */

  const [selectedDate, setSelectedDate] =
    useState(getTodayDateString);

  const [month, setMonth] = useState(
    () =>
      new Date(
        getTodayDateString() +
          "T12:00:00",
      ),
  );

  const [, setClock] =
    useState(0);

  const [busy, setBusy] =
    useState(false);

  const busyRef =
    useRef(false);

  /* ========================================================
     AUTOMATIC TIME REFRESH
  ======================================================== */

  useEffect(() => {
    const timer =
      window.setInterval(() => {
        setClock(Date.now());
      }, 30_000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  /* ========================================================
     SELECTED DATE INFORMATION
  ======================================================== */

  const today =
    getTodayDateString();

  const selectedDateObj =
    new Date(
      selectedDate + "T12:00:00",
    );

  const selectedBlocked =
    isDateBlocked(
      selectedDate,
      availability,
    );

  const selectedReason =
    getBlockedDateReason(
      selectedDate,
      availability,
    );

  const selectedOpen =
    isDayOfWeekOpen(
      selectedDateObj.getDay(),
      availability,
    );

  const selectedPast =
    selectedDate < today;

  const selectedSlots =
    getSlotsForDate(
      selectedDate,
      appointments,
      availability,
    );

  /* ========================================================
     ACTIVE APPOINTMENTS
  ======================================================== */

  const activeBookings =
    appointments.filter(
      (item) =>
        item.date >= today &&
        isAppointmentReserved(item),
    );

  const selectedBookings =
    appointments.filter(
      (item) =>
        item.date === selectedDate &&
        isAppointmentReserved(item),
    );

  const openDays =
    availability.weeklySchedule.filter(
      (day) => day.isOpen,
    );

  /* ========================================================
     CALENDAR NAVIGATION
  ======================================================== */

  function selectDate(date: string) {
    setSelectedDate(date);

    setMonth(
      new Date(
        date + "T12:00:00",
      ),
    );
  }

  function moveMonth(offset: number) {
    setMonth(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth() + offset,
          1,
          12,
        ),
    );
  }

  /* ========================================================
     PROTECT EXISTING APPOINTMENTS
  ======================================================== */

  function hasFutureBookings(
    time: string,
  ): boolean {
    const minutes =
      getAppointmentTimeMinutes(
        time,
      );

    return (
      minutes !== null &&
      activeBookings.some(
        (item) =>
          getAppointmentTimeMinutes(
            item.time,
          ) === minutes,
      )
    );
  }

  /* ========================================================
     SHARED ACTION HANDLER

     Prevent simultaneous admin actions.
  ======================================================== */

  async function runAction(
    action: () => Promise<void>,
  ) {
    if (busyRef.current) {
      return;
    }

    busyRef.current = true;

    setBusy(true);

    try {
      await action();
    } catch (error) {
      await notifyError(error);
    } finally {
      busyRef.current = false;

      setBusy(false);
    }
  }

  /* ========================================================
     SAVE ACTION HANDLER
  ======================================================== */

  async function saveAction(
    action: () => string | null,

    success: string,
  ) {
    const error = action();

    if (error) {
      await notifyError(error);

      return;
    }

    await notifySuccess(success);
  }

  /* ========================================================
     ADD AND EDIT CONSULTATION TIME

     Standard consultation times apply to all dates.
  ======================================================== */

  async function editTime(
    oldTime?: string,
  ) {
    const result =
      await dialog.fire({
        title: oldTime
          ? "Edit consultation time"
          : "Add consultation time",

        text:
          "This changes the standard consultation schedule for all dates.",

        input: "text",

        inputLabel:
          "Consultation time",

        inputValue:
          oldTime ?? "",

        inputPlaceholder:
          "e.g. 4:30 PM or 16:30",

        confirmButtonText:
          oldTime
            ? "Save time"
            : "Add time",

        preConfirm: (value: string) => {
          const time =
            normalizeAppointmentTime(
              value,
            );

          if (!time) {
            Swal.showValidationMessage(
              "Enter a valid time, e.g. 4:30 PM or 16:30.",
            );

            return false;
          }

          try {
            const error = oldTime
              ? updateTimeSlot(
                  oldTime,
                  time,
                )
              : addTimeSlot(time);

            if (error) {
              Swal.showValidationMessage(
                error,
              );

              return false;
            }

            return true;
          } catch (error) {
            Swal.showValidationMessage(
              error instanceof Error
                ? error.message
                : "Unable to save consultation time.",
            );

            return false;
          }
        },
      });

    if (result.isConfirmed) {
      await notifySuccess(
        oldTime
          ? "Consultation time updated"
          : "Consultation time added",
      );
    }
  }

  /* ========================================================
     DELETE CONSULTATION TIME
  ======================================================== */

  async function removeTime(
    time: string,
  ) {
    if (hasFutureBookings(time)) {
      await notifyError(
        "Resolve existing appointments before deleting this time.",
      );

      return;
    }

    const confirmed =
      await confirmAction(
        "Delete consultation time?",

        `${time} will be removed from the standard schedule for all dates.`,

        "Delete time",
      );

    if (confirmed) {
      await saveAction(
        () => deleteTimeSlot(time),

        "Consultation time deleted",
      );
    }
  }

  /* ========================================================
     BLOCK OR UNBLOCK SELECTED DATE
  ======================================================== */

  async function toggleDate() {
    const date = selectedDate;

    /* Unblock date */

    if (selectedBlocked) {
      const confirmed =
        await confirmAction(
          "Unblock date?",

          `Reopen ${formatAppointmentDate(
            date,
          )} for booking?`,

          "Unblock",
        );

      if (confirmed) {
        await saveAction(
          () => unblockDate(date),

          "Date reopened",
        );
      }

      return;
    }

    /* Validate date blocking */

    if (
      selectedPast ||
      !selectedOpen ||
      selectedBookings.length > 0
    ) {
      await notifyError(
        "Choose an open, current or future date without existing appointments.",
      );

      return;
    }

    /* Block-date SweetAlert2 form */

    const result =
      await dialog.fire({
        icon: "warning",

        title:
          "Block showroom date",

        text:
          `Customers cannot book ${formatAppointmentDate(
            date,
          )} once it is blocked.`,

        input: "textarea",

        inputLabel:
          "Reason for closing",

        inputValue:
          "Showroom closed for private event",

        confirmButtonText:
          "Block date",

        preConfirm: (value: string) => {
          if (!value.trim()) {
            Swal.showValidationMessage(
              "Please enter a reason.",
            );

            return false;
          }

          try {
            const error = blockDate(
              date,
              value.trim(),
            );

            if (error) {
              Swal.showValidationMessage(
                error,
              );

              return false;
            }

            return true;
          } catch (error) {
            Swal.showValidationMessage(
              error instanceof Error
                ? error.message
                : "Unable to block date.",
            );

            return false;
          }
        },
      });

    if (result.isConfirmed) {
      await notifySuccess(
        "Date blocked",
      );
    }
  }

  /* ========================================================
     BLOCK OR UNBLOCK INDIVIDUAL TIME

     Applies only to the selected date.
  ======================================================== */

  async function toggleTime(
    time: string,

    blocked: boolean,
  ) {
    const date = selectedDate;

    const confirmed =
      await confirmAction(
        blocked
          ? "Unblock time slot?"
          : "Block time slot?",

        `${time} on ${formatAppointmentDate(
          date,
        )}`,

        blocked
          ? "Unblock"
          : "Block",
      );

    if (confirmed) {
      await saveAction(
        () =>
          toggleBlockSlot(
            date,
            time,
          ),

        blocked
          ? "Time slot reopened"
          : "Time slot blocked",
      );
    }
  }

  /* ========================================================
     PAGE RENDER
  ======================================================== */

  return (
    <div className="mc-availability-page">

      {/* ====================================================
          PAGE HEADER
      ===================================================== */}

      <section className="mc-avail-header">
        <div>
          <div className="mc-avail-eyebrow">

            <Flower2 size={15} />

            MUHURTHAM COLLECTION · SHOWROOM SCHEDULE

          </div>

          <h1>
            Availability & Calendar
          </h1>

          <p>
            Manage consultation times and
            showroom booking availability.
          </p>
        </div>
      </section>

      {/* ====================================================
          STATISTICS
      ===================================================== */}

      <section
        className="mc-avail-stats"
        aria-label="Availability overview"
      >

        {/* Showroom Schedule */}

        <div className="mc-avail-stat-card">
          <div className="mc-avail-stat-icon">
            <ShieldCheck size={20} />
          </div>

          <span>
            Showroom Schedule
          </span>

          <strong>
            {openDays.length} days
          </strong>

          <small>
            Opening days per week
          </small>
        </div>

        {/* Blocked Dates */}

        <div className="mc-avail-stat-card">
          <div className="mc-avail-stat-icon">
            <Lock size={20} />
          </div>

          <span>
            Blocked Dates
          </span>

          <strong>
            {
              Object.keys(
                availability.blockedDates,
              ).filter(
                (date) =>
                  date >= today,
              ).length
            }
          </strong>

          <small>
            Current and future closures
          </small>
        </div>

        {/* Fixed Slot Capacity */}

        <div className="mc-avail-stat-card">
          <div className="mc-avail-stat-icon">
            <Users size={20} />
          </div>

          <span>
            Slot Capacity
          </span>

          <strong>
            1 / slot
          </strong>

          <small>
            One appointment per start time
          </small>
        </div>

        {/* Active Bookings */}

        <div className="mc-avail-stat-card">
          <div className="mc-avail-stat-icon">
            <Clock3 size={20} />
          </div>

          <span>
            Active Bookings
          </span>

          <strong>
            {activeBookings.length}
          </strong>

          <small>
            Accepted and pending appointments
          </small>
        </div>
      </section>

      {/* ====================================================
          CALENDAR AND TIME MANAGEMENT
      ===================================================== */}

      <div className="mc-avail-workspace">

        {/* ==================================================
            CALENDAR PANEL
        =================================================== */}

        <section className="mc-avail-calendar-panel">

          {/* Calendar Navigation */}

          <div className="mc-avail-cal-nav">

            <div className="mc-avail-cal-title">
              <h2>
                {
                  MONTH_NAMES[
                    month.getMonth()
                  ]
                }{" "}

                {month.getFullYear()}
              </h2>
            </div>

            <div className="mc-avail-cal-buttons">

              <button
                type="button"
                className="mc-avail-cal-btn"
                aria-label="Previous month"
                onClick={() =>
                  moveMonth(-1)
                }
              >
                <ChevronLeft size={18} />
              </button>

              <button
                type="button"
                className="mc-avail-cal-btn"
                aria-label="Next month"
                onClick={() =>
                  moveMonth(1)
                }
              >
                <ChevronRight size={18} />
              </button>

            </div>
          </div>

          {/* Weekday Names */}

          <div className="mc-avail-weekdays">
            {WEEKDAY_NAMES.map(
              (name) => (
                <span
                  key={name}
                  className="mc-avail-weekday"
                >
                  {name}
                </span>
              ),
            )}
          </div>

          {/* Calendar Date Grid */}

          <div className="mc-avail-days-grid">
            {calendarDays(
              month.getFullYear(),
              month.getMonth(),
            ).map((cell) => {
              const blocked =
                isDateBlocked(
                  cell.dateStr,
                  availability,
                );

              const open =
                isDayOfWeekOpen(
                  cell.date.getDay(),
                  availability,
                );

              const past =
                cell.dateStr < today;

              const slots =
                getSlotsForDate(
                  cell.dateStr,
                  appointments,
                  availability,
                );

              const available =
                slots.filter(
                  (slot) =>
                    slot.isAvailable,
                ).length;

              const full =
                !past &&
                open &&
                !blocked &&
                slots.length > 0 &&
                slots.every(
                  (slot) =>
                    slot.isCapacityReached,
                );

              const status = past
                ? "Past"
                : blocked
                  ? "Blocked"
                  : !open
                    ? "Closed"
                    : full
                      ? "Full"
                      : available > 0
                        ? `${available} open`
                        : "Unavailable";

              const tag =
                past ||
                !open ||
                (
                  !blocked &&
                  !full &&
                  available === 0
                )
                  ? "mc-tag-closed"
                  : blocked
                    ? "mc-tag-blocked"
                    : full
                      ? "mc-tag-full"
                      : "mc-tag-available";

              return (
                <button
                  type="button"
                  key={cell.dateStr}
                  className={`
                    mc-avail-day-cell

                    ${
                      !cell.isCurrentMonth
                        ? "other-month"
                        : ""
                    }

                    ${
                      cell.dateStr ===
                      selectedDate
                        ? "selected"
                        : ""
                    }

                    ${
                      blocked
                        ? "blocked"
                        : ""
                    }

                    ${
                      full
                        ? "fully-booked"
                        : ""
                    }
                  `}
                  aria-label={`
                    ${formatAppointmentDate(
                      cell.dateStr,
                    )}, ${status}
                  `}
                  aria-pressed={
                    cell.dateStr ===
                    selectedDate
                  }
                  onClick={() =>
                    selectDate(
                      cell.dateStr,
                    )
                  }
                >
                  <span className="mc-avail-day-num">
                    {cell.date.getDate()}
                  </span>

                  <span
                    className={`
                      mc-avail-day-tag
                      ${tag}
                    `}
                  >
                    {status}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ==================================================
            SELECTED DATE INSPECTOR
        =================================================== */}

        <section className="mc-avail-inspector">

          {/* Selected Date Heading */}

          <div className="mc-avail-inspector-header">

            <span className="mc-avail-eyebrow">
              SELECTED DATE
            </span>

            <h3>
              {formatAppointmentDate(
                selectedDate,
              )}
            </h3>

            <p
              style={{
                color: "#876B51",
                fontSize: 13,
                margin: 0,
              }}
            >
              {selectedDateObj.toLocaleDateString(
                "en-GB",

                {
                  weekday: "long",
                },
              )}
            </p>
          </div>

          {/* =================================================
              SELECTED DATE STATUS
          ================================================== */}

          <div
            className={`
              mc-avail-inspector-status

              ${
                selectedBlocked ||
                !selectedOpen ||
                selectedPast

                  ? "mc-avail-status-blocked"

                  : "mc-avail-status-open"
              }
            `}
          >
            <div>
              <strong
                style={{
                  display: "block",
                  fontSize: 13,
                }}
              >
                {selectedPast
                  ? "Past date"
                  : selectedBlocked
                    ? "Date blocked"
                    : selectedOpen
                      ? "Showroom open"
                      : "Showroom closed"}
              </strong>

              {selectedReason && (
                <small>
                  {selectedReason}
                </small>
              )}
            </div>

            {/* Block or Unblock Date */}

            <button
              type="button"
              className={`
                mc-avail-btn-toggle-block

                ${
                  selectedBlocked
                    ? "mc-btn-unblock"
                    : "mc-btn-block"
                }
              `}
              disabled={
                busy ||
                selectedPast ||
                (
                  !selectedBlocked &&
                  !selectedOpen
                )
              }
              onClick={() =>
                void runAction(
                  toggleDate,
                )
              }
            >
              {selectedBlocked ? (
                <>
                  <Unlock size={12} />
                  Unblock date
                </>
              ) : (
                <>
                  <Lock size={12} />
                  Block date
                </>
              )}
            </button>
          </div>

          {/* Existing Booking Warning */}

          {selectedBlocked &&
            selectedBookings.length > 0 && (
              <p
                role="alert"
                style={{
                  display: "flex",
                  gap: 8,
                  color: "#97582B",
                  fontSize: 13,
                }}
              >
                <AlertTriangle size={16} />

                {selectedBookings.length} existing
                booking(s) on this date.
              </p>
            )}

          {/* =================================================
              CONSULTATION TIME HEADER
          ================================================== */}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              flexWrap: "wrap",
              marginBottom: 12,
            }}
          >
            <div
              className="mc-avail-slots-title"
              style={{
                margin: 0,
              }}
            >
              Consultation times
              ({selectedSlots.length})
            </div>

            {/* ADD TIME BUTTON */}

            <button
              type="button"
              className="mc-primary-button"
              disabled={busy}
              onClick={() =>
                void runAction(
                  () => editTime(),
                )
              }
            >
              <Plus size={16} />

              Add time
            </button>
          </div>

          <p
            style={{
              color: "#876B51",
              fontSize: 12,
              margin: "0 0 14px",
              lineHeight: 1.6,
            }}
          >
            Add, edit and delete change the
            standard schedule for all dates.
            Blocking a time affects only the
            selected date.
          </p>

          {/* =================================================
              CONSULTATION TIME SLOT LIST
          ================================================== */}

          <div className="mc-avail-slots-list">

            {selectedSlots.length === 0 && (
              <p>
                No consultation times configured.
                Add a time to begin.
              </p>
            )}

            {selectedSlots.map((slot) => {
              const blocked =
                isTimeSlotBlocked(
                  selectedDate,
                  slot.time,
                  availability,
                );

              const protectedTime =
                hasFutureBookings(
                  slot.time,
                );

              const pastTime =
                isPastAppointmentSlot(
                  selectedDate,
                  slot.time,
                );

              const status =
                slot.bookedCount > 0

                  ? "Booked"

                  : blocked
                    ? "Blocked"

                    : pastTime
                      ? "Past"

                      : slot.isAvailable
                        ? "Available"

                        : "Unavailable";

              const canToggle =
                !busy &&
                !selectedPast &&
                selectedOpen &&
                !selectedBlocked &&
                (
                  blocked ||
                  (
                    !pastTime &&
                    !slot.isCapacityReached &&
                    slot.isAvailable
                  )
                );

              return (
                <div
                  key={slot.time}
                  className={`
                    mc-avail-slot-row

                    ${
                      blocked
                        ? "blocked"
                        : ""
                    }

                    ${
                      slot.isCapacityReached
                        ? "full"
                        : ""
                    }
                  `}
                  style={{
                    flexWrap: "wrap",
                    gap: 10,
                  }}
                >

                  {/* Time and Status */}

                  <div
                    style={{
                      display: "grid",
                      gap: 5,
                    }}
                  >
                    <div className="mc-avail-slot-time">

                      <Clock3
                        size={14}
                        color="#87623E"
                      />

                      <span>
                        {slot.time}
                      </span>

                    </div>

                    <span
                      className="mc-avail-slot-capacity"
                      title={slot.reason}
                    >
                      {status}
                    </span>
                  </div>

                  {/* Time Slot Actions */}

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 7,
                    }}
                  >

                    {/* BLOCK / UNBLOCK */}

                    <button
                      type="button"
                      className="mc-avail-slot-toggle"
                      disabled={!canToggle}
                      onClick={() =>
                        void runAction(
                          () =>
                            toggleTime(
                              slot.time,
                              blocked,
                            ),
                        )
                      }
                    >
                      {blocked
                        ? "Unblock"
                        : "Block"}
                    </button>

                    {/* EDIT TIME */}

                    <button
                      type="button"
                      className="mc-management-icon"
                      disabled={
                        busy ||
                        protectedTime
                      }
                      aria-label={`
                        Edit time ${slot.time}
                      `}
                      title={
                        protectedTime

                          ? "Existing appointments use this time"

                          : "Edit standard consultation time"
                      }
                      onClick={() =>
                        void runAction(
                          () =>
                            editTime(
                              slot.time,
                            ),
                        )
                      }
                    >
                      <Pencil size={15} />
                    </button>

                    {/* DELETE TIME */}

                    <button
                      type="button"
                      className="mc-management-icon danger"
                      disabled={
                        busy ||
                        protectedTime
                      }
                      aria-label={`
                        Delete time ${slot.time}
                      `}
                      title={
                        protectedTime

                          ? "Existing appointments use this time"

                          : "Delete standard consultation time"
                      }
                      onClick={() =>
                        void runAction(
                          () =>
                            removeTime(
                              slot.time,
                            ),
                        )
                      }
                    >
                      <Trash2 size={15} />
                    </button>

                  </div>
                </div>
              );
            })}
          </div>

          {/* =================================================
              FIXED CAPACITY INFORMATION

              No capacity dropdown.
          ================================================== */}

          <div className="mc-avail-capacity-card">

            <p
              style={{
                margin: 0,
              }}
            >
              Only one appointment is permitted
              per consultation start time.
            </p>

          </div>

        </section>
      </div>
    </div>
  );
}