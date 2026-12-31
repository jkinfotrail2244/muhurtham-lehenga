import {
  useMemo,
  useSyncExternalStore,
} from "react";

import {
  isConsultationSlotAvailable,
} from "./availabilityService";

/* ==========================================================
   MUHURTHAM COLLECTION
   APPOINTMENT SERVICE
========================================================== */

/* ==========================================================
   TYPES
========================================================== */

export type AppointmentStatus =
  | "Pending"
  | "Accepted"
  | "Rejected"
  | "Modification Requested";

export type ModificationProposal = {
  reason: string;
  proposedDate?: string;
  proposedTime?: string;
  proposedAt: string;
};

export type Appointment = {
  id: string;
  customer: string;
  email: string;
  phone: string;
  service: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  notes?: string;
  rejectionReason?: string;
  modificationProposal?: ModificationProposal;
  createdAt: string;
  updatedAt?: string;
};

export type AppointmentStats = {
  total: number;
  pending: number;
  accepted: number;
  acceptedToday: number;
  rejected: number;
  modificationRequested: number;
};

export type AppointmentDraft = {
  customer: string;
  email: string;
  phone: string;
  service: string;
  date: string;
  time: string;
  notes?: string;
};

export type AppointmentResult = {
  success: boolean;
  appointment?: Appointment;
  error?: string;
};

/* ==========================================================
   STORAGE CONFIGURATION
========================================================== */

const STORAGE_KEY =
  "muhurtham-appointments-v1";

const UPDATE_EVENT =
  "muhurtham-appointments-updated";

export const SHOWROOM_TIMEZONE =
  "Europe/Zurich";

export const MAX_APPOINTMENTS_PER_SLOT = 1;

/* ==========================================================
   DATE HELPERS

   Use Switzerland time instead of the administrator's
   local computer timezone.
========================================================== */

function getShowroomDateTime(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: SHOWROOM_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const getPart = (
    type: Intl.DateTimeFormatPartTypes,
  ) =>
    parts.find((part) => part.type === type)
      ?.value ?? "";

  return {
    year: Number(getPart("year")),
    month: Number(getPart("month")),
    day: Number(getPart("day")),
    hour: Number(getPart("hour")),
    minute: Number(getPart("minute")),
  };
}

export function getTodayDateString(
  offsetDays = 0,
): string {
  const today = getShowroomDateTime();

  const date = new Date(
    Date.UTC(
      today.year,
      today.month - 1,
      today.day + offsetDays,
    ),
  );

  const year = date.getUTCFullYear();

  const month = String(
    date.getUTCMonth() + 1,
  ).padStart(2, "0");

  const day = String(
    date.getUTCDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function isValidAppointmentDate(
  value: string,
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value
    .split("-")
    .map(Number);

  const date = new Date(
    Date.UTC(year, month - 1, day),
  );

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function formatAppointmentDate(
  value: string,
): string {
  if (!value) return "Not set";

  if (!isValidAppointmentDate(value)) {
    return value;
  }

  const date = new Date(
    `${value}T12:00:00Z`,
  );

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: SHOWROOM_TIMEZONE,
  });
}

/* ==========================================================
   TIME HELPERS

   Support both:
   10:00 AM
   10:00
   14:30
   2:30 PM
========================================================== */

export function getAppointmentTimeMinutes(
  value: string,
): number | null {
  const time = value.trim().toUpperCase();

  const twelveHour = time.match(
    /^(\d{1,2}):(\d{2})\s*(AM|PM)$/,
  );

  if (twelveHour) {
    const hours = Number(twelveHour[1]);
    const minutes = Number(twelveHour[2]);
    const period = twelveHour[3];

    if (
      hours < 1 ||
      hours > 12 ||
      minutes < 0 ||
      minutes > 59
    ) {
      return null;
    }

    let normalizedHours = hours % 12;

    if (period === "PM") {
      normalizedHours += 12;
    }

    return normalizedHours * 60 + minutes;
  }

  const twentyFourHour = time.match(
    /^(\d{1,2}):(\d{2})$/,
  );

  if (twentyFourHour) {
    const hours = Number(twentyFourHour[1]);
    const minutes = Number(twentyFourHour[2]);

    if (
      hours < 0 ||
      hours > 23 ||
      minutes < 0 ||
      minutes > 59
    ) {
      return null;
    }

    return hours * 60 + minutes;
  }

  return null;
}

export function normalizeAppointmentTime(
  value: string,
): string {
  const totalMinutes =
    getAppointmentTimeMinutes(value);

  if (totalMinutes === null) {
    return "";
  }

  const hours = Math.floor(
    totalMinutes / 60,
  );

  const minutes = totalMinutes % 60;

  const period = hours >= 12
    ? "PM"
    : "AM";

  const displayHour = hours % 12 || 12;

  return `${displayHour}:${String(
    minutes,
  ).padStart(2, "0")} ${period}`;
}

export function isPastAppointmentSlot(
  date: string,
  time: string,
): boolean {
  const today = getTodayDateString();

  if (date < today) {
    return true;
  }

  if (date > today) {
    return false;
  }

  const slotMinutes =
    getAppointmentTimeMinutes(time);

  if (slotMinutes === null) {
    return true;
  }

  const now = getShowroomDateTime();

  const currentMinutes =
    now.hour * 60 + now.minute;

  return slotMinutes <= currentMinutes;
}

/* ==========================================================
   INITIAL DATA

   Start with an empty appointment list when no saved
   appointments exist.

   Existing saved appointments are preserved.
========================================================== */

const INITIAL_APPOINTMENTS: Appointment[] = [];

/* ==========================================================
   VALIDATION
========================================================== */

function isAppointment(
  value: unknown,
): value is Appointment {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return false;
  }

  const item = value as Partial<Appointment>;

  return (
    typeof item.id === "string" &&
    typeof item.customer === "string" &&
    typeof item.email === "string" &&
    typeof item.phone === "string" &&
    typeof item.service === "string" &&
    typeof item.date === "string" &&
    typeof item.time === "string" &&
    typeof item.createdAt === "string" &&
    (
      item.status === "Pending" ||
      item.status === "Accepted" ||
      item.status === "Rejected" ||
      item.status === "Modification Requested"
    )
  );
}

/* ==========================================================
   STORAGE SNAPSHOTS
========================================================== */

function getSnapshot(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage.getItem(
      STORAGE_KEY,
    );
  } catch {
    return null;
  }
}

function getServerSnapshot(): string | null {
  return null;
}

function parseAppointments(
  raw: string | null,
): Appointment[] {
  if (raw === null) {
    return [...INITIAL_APPOINTMENTS];
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isAppointment);
  } catch {
    return [];
  }
}

/* ==========================================================
   STRICT STORAGE READING

   Prevent overwriting existing records if stored
   appointment data becomes invalid.
========================================================== */

function readAppointmentsForUpdate():
  Appointment[] {
  if (typeof window === "undefined") {
    throw new Error(
      "Browser storage is unavailable.",
    );
  }

  const raw = window.localStorage.getItem(
    STORAGE_KEY,
  );

  if (raw === null) {
    return [...INITIAL_APPOINTMENTS];
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(
      "Existing appointment data could not be read.",
    );
  }

  if (
    !Array.isArray(parsed) ||
    !parsed.every(isAppointment)
  ) {
    throw new Error(
      "Existing appointment data is invalid. No records were changed.",
    );
  }

  return parsed;
}

/* ==========================================================
   READ AND SAVE
========================================================== */

export function readAppointments(): Appointment[] {
  return parseAppointments(
    getSnapshot(),
  );
}

export function saveAppointments(
  appointments: Appointment[],
): string | null {
  if (typeof window === "undefined") {
    return "Browser storage is unavailable.";
  }

  if (!appointments.every(isAppointment)) {
    return "Appointment data is invalid.";
  }

  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(appointments),
    );

    window.dispatchEvent(
      new Event(UPDATE_EVENT),
    );

    return null;
  } catch {
    return "Unable to save appointments.";
  }
}

/* ==========================================================
   REACTIVE SUBSCRIPTION
========================================================== */

function subscribe(
  callback: () => void,
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  function onStorage(
    event: StorageEvent,
  ) {
    if (
      event.key === STORAGE_KEY ||
      event.key === null
    ) {
      callback();
    }
  }

  window.addEventListener(
    UPDATE_EVENT,
    callback,
  );

  window.addEventListener(
    "storage",
    onStorage,
  );

  return () => {
    window.removeEventListener(
      UPDATE_EVENT,
      callback,
    );

    window.removeEventListener(
      "storage",
      onStorage,
    );
  };
}

export function useAppointments(): Appointment[] {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return useMemo(
    () => parseAppointments(snapshot),
    [snapshot],
  );
}

/* ==========================================================
   APPOINTMENT RESERVATION STATUS

   Pending and Accepted appointments reserve a time slot.

   Rejected and Modification Requested appointments
   release the original slot.
========================================================== */

export function isAppointmentReserved(
  appointment: Appointment,
): boolean {
  return (
    appointment.status === "Pending" ||
    appointment.status === "Accepted"
  );
}

/* ==========================================================
   SLOT BOOKING COUNT
========================================================== */

export function getSlotBookingCount(
  date: string,
  time: string,
  appointments = readAppointments(),
  excludeAppointmentId?: string,
): number {
  const targetMinutes =
    getAppointmentTimeMinutes(time);

  if (targetMinutes === null) {
    return 0;
  }

  return appointments.filter(
    (appointment) =>
      appointment.id !== excludeAppointmentId &&
      appointment.date === date &&
      getAppointmentTimeMinutes(
        appointment.time,
      ) === targetMinutes &&
      isAppointmentReserved(appointment),
  ).length;
}

/* ==========================================================
   SINGLE BOOKING VALIDATION

   Only one appointment may reserve the same date
   and time, regardless of appointment type.
========================================================== */

export function isAppointmentSlotBooked(
  date: string,
  time: string,
  appointments = readAppointments(),
  excludeAppointmentId?: string,
): boolean {
  return (
    getSlotBookingCount(
      date,
      time,
      appointments,
      excludeAppointmentId,
    ) >= MAX_APPOINTMENTS_PER_SLOT
  );
}

export function isAppointmentSlotAvailable(
  date: string,
  time: string,
  appointments = readAppointments(),
  excludeAppointmentId?: string,
): boolean {
  return validateBookingSlot(
    date,
    time,
    appointments,
    excludeAppointmentId,
  ) === null;
}

function validateBookingSlot(
  date: string,
  time: string,
  appointments: Appointment[],
  excludeAppointmentId?: string,
): string | null {
  if (!isValidAppointmentDate(date)) {
    return "Please select a valid appointment date.";
  }

  if (
    getAppointmentTimeMinutes(time) === null
  ) {
    return "Please select a valid appointment time.";
  }

  if (isPastAppointmentSlot(date, time)) {
    return "You cannot book an appointment in the past.";
  }

  if (
    isAppointmentSlotBooked(
      date,
      time,
      appointments,
      excludeAppointmentId,
    )
  ) {
    return "This time slot is already reserved. Please select another available time.";
  }

  // Check the administrator's current schedule, date blocks,
  // time blocks and available standard consultation times.
  // Exclude the appointment itself when accepting or rescheduling.
  const otherAppointments = appointments.filter(
    (appointment) =>
      appointment.id !== excludeAppointmentId,
  );

  if (
    !isConsultationSlotAvailable(
      date,
      time,
      otherAppointments,
    )
  ) {
    return "This consultation time is unavailable. Please select another time.";
  }

  return null;
}

/* ==========================================================
   STATISTICS
========================================================== */

function calculateStats(
  appointments: Appointment[],
): AppointmentStats {
  const today = getTodayDateString();

  return {
    total: appointments.length,

    pending: appointments.filter(
      (appointment) =>
        appointment.status === "Pending",
    ).length,

    accepted: appointments.filter(
      (appointment) =>
        appointment.status === "Accepted",
    ).length,

    acceptedToday: appointments.filter(
      (appointment) =>
        appointment.status === "Accepted" &&
        appointment.date === today,
    ).length,

    rejected: appointments.filter(
      (appointment) =>
        appointment.status === "Rejected",
    ).length,

    modificationRequested:
      appointments.filter(
        (appointment) =>
          appointment.status ===
          "Modification Requested",
      ).length,
  };
}

export function getAppointmentStats():
  AppointmentStats {
  return calculateStats(
    readAppointments(),
  );
}

export function useAppointmentStats():
  AppointmentStats {
  const appointments = useAppointments();

  return calculateStats(appointments);
}

/* ==========================================================
   APPOINTMENT ID
========================================================== */

function createAppointmentId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `MC-APT-${crypto
      .randomUUID()
      .toUpperCase()}`;
  }

  const timePart = Date.now()
    .toString(36)
    .toUpperCase();

  const randomPart = Math.random()
    .toString(36)
    .slice(2, 10)
    .toUpperCase();

  return `MC-APT-${timePart}-${randomPart}`;
}

/* ==========================================================
   ERROR HANDLER
========================================================== */

function failure(
  error: unknown,
): AppointmentResult {
  return {
    success: false,

    error:
      error instanceof Error
        ? error.message
        : "Unable to complete the appointment request.",
  };
}

/* ==========================================================
   CREATE APPOINTMENT

   Validate duplicate bookings before saving.
========================================================== */

export function createAppointment(
  draft: AppointmentDraft,
): AppointmentResult {
  try {
    const customer = draft.customer.trim();

    const email = draft.email
      .trim()
      .toLowerCase();

    const phone = draft.phone.trim();

    const service = draft.service.trim();

    const date = draft.date.trim();

    const time =
      normalizeAppointmentTime(draft.time);

    if (
      !customer ||
      !email ||
      !phone ||
      !service ||
      !date ||
      !time
    ) {
      return {
        success: false,

        error:
          "All required fields must be completed.",
      };
    }

    const validEmail =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email,
      );

    if (!validEmail) {
      return {
        success: false,

        error:
          "Please enter a valid email address.",
      };
    }

    const current =
      readAppointmentsForUpdate();

    const slotError = validateBookingSlot(
      date,
      time,
      current,
    );

    if (slotError) {
      return {
        success: false,
        error: slotError,
      };
    }

    const now =
      new Date().toISOString();

    const newAppointment: Appointment = {
      id: createAppointmentId(),

      customer,
      email,
      phone,
      service,
      date,
      time,

      status: "Pending",

      notes:
        draft.notes?.trim() || "",

      createdAt: now,
      updatedAt: now,
    };

    const next = [
      newAppointment,
      ...current,
    ];

    const error =
      saveAppointments(next);

    if (error) {
      return {
        success: false,
        error,
      };
    }

    return {
      success: true,

      appointment:
        newAppointment,
    };
  } catch (error) {
    return failure(error);
  }
}

/* ==========================================================
   ACCEPT APPOINTMENT

   Recheck the requested slot immediately before
   accepting the appointment.
========================================================== */

export function acceptAppointment(
  id: string,
): AppointmentResult {
  try {
    const current =
      readAppointmentsForUpdate();

    const target = current.find(
      (appointment) =>
        appointment.id === id,
    );

    if (!target) {
      return {
        success: false,
        error: "Appointment not found.",
      };
    }

    if (target.status !== "Pending") {
      return {
        success: false,

        error:
          "Only pending appointments can be accepted.",
      };
    }

    const slotError =
      validateBookingSlot(
        target.date,
        target.time,
        current,
        target.id,
      );

    if (slotError) {
      return {
        success: false,
        error: slotError,
      };
    }

    const updatedAppointment:
      Appointment = {
        ...target,

        status: "Accepted",

        rejectionReason: undefined,

        modificationProposal: undefined,

        updatedAt:
          new Date().toISOString(),
      };

    const next = current.map(
      (appointment) =>
        appointment.id === id
          ? updatedAppointment
          : appointment,
    );

    const error =
      saveAppointments(next);

    if (error) {
      return {
        success: false,
        error,
      };
    }

    return {
      success: true,

      appointment:
        updatedAppointment,
    };
  } catch (error) {
    return failure(error);
  }
}

/* ==========================================================
   REJECT APPOINTMENT

   Rejected appointments no longer occupy a time slot.
========================================================== */

export function rejectAppointment(
  id: string,
  reason: string,
): AppointmentResult {
  try {
    const trimmedReason =
      reason.trim();

    if (!trimmedReason) {
      return {
        success: false,

        error:
          "A rejection reason is required.",
      };
    }

    const current =
      readAppointmentsForUpdate();

    const target = current.find(
      (appointment) =>
        appointment.id === id,
    );

    if (!target) {
      return {
        success: false,
        error: "Appointment not found.",
      };
    }

    if (
      target.status === "Rejected"
    ) {
      return {
        success: false,

        error:
          "This appointment has already been rejected.",
      };
    }

    const updatedAppointment:
      Appointment = {
        ...target,

        status: "Rejected",

        rejectionReason:
          trimmedReason,

        modificationProposal:
          undefined,

        updatedAt:
          new Date().toISOString(),
      };

    const next = current.map(
      (appointment) =>
        appointment.id === id
          ? updatedAppointment
          : appointment,
    );

    const error =
      saveAppointments(next);

    if (error) {
      return {
        success: false,
        error,
      };
    }

    return {
      success: true,

      appointment:
        updatedAppointment,
    };
  } catch (error) {
    return failure(error);
  }
}

/* ==========================================================
   REQUEST APPOINTMENT MODIFICATION

   A proposed date and time must be provided together.

   A reason-only request is also supported.
========================================================== */

export function modifyAppointment(
  id: string,

  proposal: {
    reason: string;
    proposedDate?: string;
    proposedTime?: string;
  },
): AppointmentResult {
  try {
    const reason =
      proposal.reason.trim();

    if (!reason) {
      return {
        success: false,

        error:
          "An explanation is required.",
      };
    }

    const current =
      readAppointmentsForUpdate();

    const target = current.find(
      (appointment) =>
        appointment.id === id,
    );

    if (!target) {
      return {
        success: false,
        error: "Appointment not found.",
      };
    }

    if (
      target.status === "Rejected"
    ) {
      return {
        success: false,

        error:
          "Rejected appointments cannot be modified.",
      };
    }

    const proposedDate =
      proposal.proposedDate?.trim() || "";

    const rawProposedTime =
      proposal.proposedTime?.trim() || "";

    const proposedTime =
      rawProposedTime
        ? normalizeAppointmentTime(
            rawProposedTime,
          )
        : "";

    if (
      rawProposedTime &&
      !proposedTime
    ) {
      return {
        success: false,

        error:
          "Select a valid proposed time.",
      };
    }

    if (
      Boolean(proposedDate) !==
      Boolean(proposedTime)
    ) {
      return {
        success: false,

        error:
          "Select both a proposed date and time, or leave both empty.",
      };
    }

    if (
      proposedDate &&
      proposedTime
    ) {
      const slotError =
        validateBookingSlot(
          proposedDate,
          proposedTime,
          current,
          target.id,
        );

      if (slotError) {
        return {
          success: false,

          error: slotError,
        };
      }
    }

    const now =
      new Date().toISOString();

    const updatedAppointment:
      Appointment = {
        ...target,

        status:
          "Modification Requested",

        rejectionReason:
          undefined,

        modificationProposal: {
          reason,

          proposedDate:
            proposedDate ||
            undefined,

          proposedTime:
            proposedTime ||
            undefined,

          proposedAt:
            now,
        },

        updatedAt:
          now,
      };

    const next = current.map(
      (appointment) =>
        appointment.id === id
          ? updatedAppointment
          : appointment,
    );

    const error =
      saveAppointments(next);

    if (error) {
      return {
        success: false,
        error,
      };
    }

    return {
      success: true,

      appointment:
        updatedAppointment,
    };
  } catch (error) {
    return failure(error);
  }
}