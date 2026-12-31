import {
  useMemo,
  useSyncExternalStore,
} from "react";

import {
  readAppointments,
  getTodayDateString,
  getAppointmentTimeMinutes,
  normalizeAppointmentTime,
  isValidAppointmentDate,
  isPastAppointmentSlot,
  isAppointmentReserved,
  getSlotBookingCount,
  type Appointment,
} from "./appointmentService";

/* ==========================================================
   MUHURTHAM COLLECTION
   SHOWROOM AVAILABILITY SERVICE
========================================================== */

/* ==========================================================
   TYPES
========================================================== */

export type DaySchedule = {
  dayOfWeek: number;
  name: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
};

export type AvailabilityConfig = {
  weeklySchedule: DaySchedule[];
  standardTimeSlots: string[];
  maxAppointmentsPerSlot: number;
  blockedDates: Record<string, string>;
  blockedTimeSlots: Record<string, string[]>;
};

export type SlotAvailability = {
  time: string;
  isAvailable: boolean;
  bookedCount: number;
  maxCapacity: number;
  isBlockedByAdmin: boolean;
  isCapacityReached: boolean;
  reason?: string;
};

/* ==========================================================
   STORAGE CONFIGURATION
========================================================== */

const STORAGE_KEY = "muhurtham-availability-v1";

const UPDATE_EVENT = "muhurtham-availability-updated";

/* ==========================================================
   FIXED APPOINTMENT CAPACITY

   Defined locally to avoid circular initialization errors.
========================================================== */

const FIXED_SLOT_CAPACITY = 1;

/* ==========================================================
   DEFAULT CONSULTATION TIMES
========================================================== */

export const DEFAULT_TIME_SLOTS = [
  "10:00 AM",
  "11:30 AM",
  "1:00 PM",
  "2:30 PM",
  "3:30 PM",
  "5:00 PM",
];

/* ==========================================================
   DEFAULT WEEKLY SCHEDULE

   Sunday: Closed
   Monday to Saturday: 10 AM - 6 PM
========================================================== */

const DEFAULT_SCHEDULE: DaySchedule[] = [
  {
    dayOfWeek: 0,
    name: "Sunday",
    isOpen: false,
    openTime: "Closed",
    closeTime: "Closed",
  },
  {
    dayOfWeek: 1,
    name: "Monday",
    isOpen: true,
    openTime: "10:00 AM",
    closeTime: "6:00 PM",
  },
  {
    dayOfWeek: 2,
    name: "Tuesday",
    isOpen: true,
    openTime: "10:00 AM",
    closeTime: "6:00 PM",
  },
  {
    dayOfWeek: 3,
    name: "Wednesday",
    isOpen: true,
    openTime: "10:00 AM",
    closeTime: "6:00 PM",
  },
  {
    dayOfWeek: 4,
    name: "Thursday",
    isOpen: true,
    openTime: "10:00 AM",
    closeTime: "6:00 PM",
  },
  {
    dayOfWeek: 5,
    name: "Friday",
    isOpen: true,
    openTime: "10:00 AM",
    closeTime: "6:00 PM",
  },
  {
    dayOfWeek: 6,
    name: "Saturday",
    isOpen: true,
    openTime: "10:00 AM",
    closeTime: "6:00 PM",
  },
];

/* ==========================================================
   INITIAL AVAILABILITY

   No imported appointment-service constants are accessed
   during module initialization.
========================================================== */

export const INITIAL_AVAILABILITY: AvailabilityConfig = {
  weeklySchedule: DEFAULT_SCHEDULE.map(
    (schedule) => ({ ...schedule }),
  ),

  standardTimeSlots: [...DEFAULT_TIME_SLOTS],

  maxAppointmentsPerSlot: FIXED_SLOT_CAPACITY,

  blockedDates: {},

  blockedTimeSlots: {},
};

/* ==========================================================
   CONFIGURATION HELPERS
========================================================== */

function createInitialAvailability(): AvailabilityConfig {
  return {
    weeklySchedule: DEFAULT_SCHEDULE.map(
      (schedule) => ({ ...schedule }),
    ),

    standardTimeSlots: [...DEFAULT_TIME_SLOTS],

    maxAppointmentsPerSlot: FIXED_SLOT_CAPACITY,

    blockedDates: {},

    blockedTimeSlots: {},
  };
}

function createUnavailableConfig(): AvailabilityConfig {
  return {
    ...createInitialAvailability(),

    weeklySchedule: DEFAULT_SCHEDULE.map(
      (schedule) => ({
        ...schedule,
        isOpen: false,
      }),
    ),

    standardTimeSlots: [],
  };
}

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

/* ==========================================================
   TIME SLOT SORTING
========================================================== */

export function sortTimeSlots(
  slots: string[],
): string[] {
  const normalized = slots
    .filter(
      (slot) =>
        getAppointmentTimeMinutes(slot) !== null,
    )
    .map((slot) => normalizeAppointmentTime(slot))
    .filter(Boolean);

  return [...new Set(normalized)].sort((a, b) => {
    const first =
      getAppointmentTimeMinutes(a) ?? 0;

    const second =
      getAppointmentTimeMinutes(b) ?? 0;

    return first - second;
  });
}

/* ==========================================================
   WEEKLY SCHEDULE VALIDATION
========================================================== */

function isValidDaySchedule(
  value: unknown,
): value is DaySchedule {
  if (!isRecord(value)) {
    return false;
  }

  const day = value as Partial<DaySchedule>;

  if (
    typeof day.dayOfWeek !== "number" ||
    !Number.isInteger(day.dayOfWeek) ||
    day.dayOfWeek < 0 ||
    day.dayOfWeek > 6 ||
    typeof day.name !== "string" ||
    typeof day.isOpen !== "boolean" ||
    typeof day.openTime !== "string" ||
    typeof day.closeTime !== "string"
  ) {
    return false;
  }

  if (!day.isOpen) {
    return true;
  }

  const opening =
    getAppointmentTimeMinutes(day.openTime);

  const closing =
    getAppointmentTimeMinutes(day.closeTime);

  return (
    opening !== null &&
    closing !== null &&
    opening < closing
  );
}

function isValidWeeklySchedule(
  value: unknown,
): value is DaySchedule[] {
  if (
    !Array.isArray(value) ||
    value.length !== 7 ||
    !value.every(isValidDaySchedule)
  ) {
    return false;
  }

  return (
    new Set(
      value.map(
        (schedule) => schedule.dayOfWeek,
      ),
    ).size === 7
  );
}

/* ==========================================================
   STORAGE SNAPSHOTS
========================================================== */

const STORAGE_UNAVAILABLE =
  "__muhurtham_availability_storage_unavailable__";

function getSnapshot(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage.getItem(
      STORAGE_KEY,
    );
  } catch {
    return STORAGE_UNAVAILABLE;
  }
}

function getServerSnapshot(): string | null {
  return null;
}

/* ==========================================================
   PARSE AND VALIDATE EXISTING CONFIGURATION
========================================================== */

function decodeAvailability(
  raw: string | null,
): AvailabilityConfig {
  if (raw === null) {
    return createInitialAvailability();
  }

  if (raw === STORAGE_UNAVAILABLE) {
    throw new Error(
      "Browser storage is unavailable.",
    );
  }

  const parsed: unknown = JSON.parse(raw);

  if (!isRecord(parsed)) {
    throw new Error(
      "Invalid availability configuration.",
    );
  }

  const config =
    parsed as Partial<AvailabilityConfig>;

  const weeklySchedule =
    config.weeklySchedule ?? DEFAULT_SCHEDULE;

  const standardTimeSlots =
    config.standardTimeSlots ?? DEFAULT_TIME_SLOTS;

  const rawBlockedDates =
    config.blockedDates ?? {};

  const rawBlockedTimeSlots =
    config.blockedTimeSlots ?? {};

  /* Validate weekly schedule */

  if (!isValidWeeklySchedule(weeklySchedule)) {
    throw new Error(
      "Invalid weekly showroom schedule.",
    );
  }

  /* Validate consultation times */

  if (
    !Array.isArray(standardTimeSlots) ||
    !standardTimeSlots.every(
      (time) =>
        typeof time === "string" &&
        getAppointmentTimeMinutes(time) !== null,
    )
  ) {
    throw new Error(
      "Invalid consultation time slots.",
    );
  }

  /* Validate blocked dates */

  if (!isRecord(rawBlockedDates)) {
    throw new Error(
      "Invalid blocked-date information.",
    );
  }

  const blockedDates: Record<string, string> = {};

  for (const [date, reason] of Object.entries(
    rawBlockedDates,
  )) {
    if (
      !isValidAppointmentDate(date) ||
      typeof reason !== "string" ||
      !reason.trim()
    ) {
      throw new Error(
        "Invalid blocked-date record.",
      );
    }

    blockedDates[date] = reason.trim();
  }

  /* Validate blocked time slots */

  if (!isRecord(rawBlockedTimeSlots)) {
    throw new Error(
      "Invalid blocked time-slot information.",
    );
  }

  const blockedTimeSlots: Record<
    string,
    string[]
  > = {};

  for (const [date, slots] of Object.entries(
    rawBlockedTimeSlots,
  )) {
    if (
      !isValidAppointmentDate(date) ||
      !Array.isArray(slots) ||
      !slots.every(
        (slot) =>
          typeof slot === "string" &&
          getAppointmentTimeMinutes(slot) !== null,
      )
    ) {
      throw new Error(
        "Invalid blocked time-slot record.",
      );
    }

    blockedTimeSlots[date] = sortTimeSlots(slots);
  }

  return {
    weeklySchedule: weeklySchedule.map(
      (schedule) => ({ ...schedule }),
    ),

    standardTimeSlots:
      sortTimeSlots(standardTimeSlots),

    maxAppointmentsPerSlot: FIXED_SLOT_CAPACITY,

    blockedDates,

    blockedTimeSlots,
  };
}

function parseAvailability(
  raw: string | null,
): AvailabilityConfig {
  try {
    return decodeAvailability(raw);
  } catch {
    /*
     * Fail closed if saved availability is invalid
     * or browser storage cannot be accessed.
     */

    return createUnavailableConfig();
  }
}

/* ==========================================================
   STRICT READ FOR ADMIN MUTATIONS
========================================================== */

function readAvailabilityForUpdate():
  AvailabilityConfig {
  if (typeof window === "undefined") {
    throw new Error(
      "Browser storage is unavailable.",
    );
  }

  const raw = window.localStorage.getItem(
    STORAGE_KEY,
  );

  return decodeAvailability(raw);
}

/* ==========================================================
   READ AVAILABILITY
========================================================== */

export function readAvailability():
  AvailabilityConfig {
  return parseAvailability(getSnapshot());
}

/* ==========================================================
   SAVE AVAILABILITY
========================================================== */

export function saveAvailability(
  config: AvailabilityConfig,
): string | null {
  if (typeof window === "undefined") {
    return "Browser storage is unavailable.";
  }

  try {
    const normalized = decodeAvailability(
      JSON.stringify(config),
    );

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...normalized,
        maxAppointmentsPerSlot: FIXED_SLOT_CAPACITY,
      }),
    );

    window.dispatchEvent(
      new Event(UPDATE_EVENT),
    );

    return null;
  } catch (error) {
    return error instanceof Error
      ? error.message
      : "Unable to save availability settings.";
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

  function onStorage(event: StorageEvent) {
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

/* ==========================================================
   REACT AVAILABILITY HOOK
========================================================== */

export function useAvailability():
  AvailabilityConfig {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return useMemo(
    () => parseAvailability(snapshot),
    [snapshot],
  );
}

/* ==========================================================
   DATE HELPERS
========================================================== */

function getDayOfWeek(
  dateStr: string,
): number {
  if (!isValidAppointmentDate(dateStr)) {
    return -1;
  }

  const date = new Date(
    `${dateStr}T12:00:00Z`,
  );

  return date.getUTCDay();
}

/* ==========================================================
   CHECK BLOCKED DATE
========================================================== */

export function isDateBlocked(
  dateStr: string,
  config = readAvailability(),
): boolean {
  return Boolean(
    config.blockedDates[dateStr],
  );
}

export function getBlockedDateReason(
  dateStr: string,
  config = readAvailability(),
): string | null {
  return config.blockedDates[dateStr] || null;
}

/* ==========================================================
   CHECK WEEKLY OPENING DAY
========================================================== */

export function isDayOfWeekOpen(
  dayOfWeek: number,
  config = readAvailability(),
): boolean {
  const schedule = config.weeklySchedule.find(
    (item) => item.dayOfWeek === dayOfWeek,
  );

  return schedule?.isOpen ?? false;
}

export function isShowroomOpenOnDate(
  dateStr: string,
  config = readAvailability(),
): boolean {
  if (!isValidAppointmentDate(dateStr)) {
    return false;
  }

  const dayOfWeek = getDayOfWeek(dateStr);

  return (
    isDayOfWeekOpen(dayOfWeek, config) &&
    !isDateBlocked(dateStr, config)
  );
}

/* ==========================================================
   SHOWROOM OPENING HOURS
========================================================== */

function isWithinSchedule(
  time: string,
  schedule: DaySchedule,
): boolean {
  if (!schedule.isOpen) {
    return false;
  }

  const slotTime =
    getAppointmentTimeMinutes(time);

  const openingTime =
    getAppointmentTimeMinutes(
      schedule.openTime,
    );

  const closingTime =
    getAppointmentTimeMinutes(
      schedule.closeTime,
    );

  if (
    slotTime === null ||
    openingTime === null ||
    closingTime === null
  ) {
    return false;
  }

  return (
    slotTime >= openingTime &&
    slotTime < closingTime
  );
}

export function isTimeWithinOpeningHours(
  dateStr: string,
  time: string,
  config = readAvailability(),
): boolean {
  const dayOfWeek = getDayOfWeek(dateStr);

  const schedule = config.weeklySchedule.find(
    (item) => item.dayOfWeek === dayOfWeek,
  );

  if (!schedule) {
    return false;
  }

  return isWithinSchedule(time, schedule);
}

/* ==========================================================
   CHECK BLOCKED INDIVIDUAL TIME SLOT
========================================================== */

export function isTimeSlotBlocked(
  dateStr: string,
  timeSlot: string,
  config = readAvailability(),
): boolean {
  const target =
    getAppointmentTimeMinutes(timeSlot);

  if (target === null) {
    return false;
  }

  const blockedSlots =
    config.blockedTimeSlots[dateStr] || [];

  return blockedSlots.some(
    (slot) =>
      getAppointmentTimeMinutes(slot) === target,
  );
}

/* ==========================================================
   CALCULATE SLOTS FOR DATE
========================================================== */

export function getSlotsForDate(
  dateStr: string,
  appointments: Appointment[],
  config = readAvailability(),
): SlotAvailability[] {
  if (!isValidAppointmentDate(dateStr)) {
    return [];
  }

  const dateBlocked =
    isDateBlocked(dateStr, config);

  const dateReason =
    getBlockedDateReason(dateStr, config);

  const dayOpen = isDayOfWeekOpen(
    getDayOfWeek(dateStr),
    config,
  );

  const maxCapacity = FIXED_SLOT_CAPACITY;

  return sortTimeSlots(
    config.standardTimeSlots,
  ).map((time) => {
    /* Check existing reservations */

    const bookedCount = getSlotBookingCount(
      dateStr,
      time,
      appointments,
    );

    const capacityReached =
      bookedCount >= maxCapacity;

    /* Check administrator blocks */

    const slotBlocked = isTimeSlotBlocked(
      dateStr,
      time,
      config,
    );

    /* Check opening hours */

    const withinHours = isTimeWithinOpeningHours(
      dateStr,
      time,
      config,
    );

    /* Check past consultation times */

    const pastSlot = isPastAppointmentSlot(
      dateStr,
      time,
    );

    /* Final availability */

    const isAvailable =
      dayOpen &&
      withinHours &&
      !dateBlocked &&
      !slotBlocked &&
      !pastSlot &&
      !capacityReached;

    let reason: string | undefined;

    if (dateBlocked) {
      reason = dateReason || "Showroom closed";
    } else if (!dayOpen) {
      reason = "Showroom closed";
    } else if (!withinHours) {
      reason = "Outside showroom opening hours";
    } else if (slotBlocked) {
      reason = "Blocked by administrator";
    } else if (capacityReached) {
      reason = "Already booked";
    } else if (pastSlot) {
      reason = "Past consultation time";
    }

    return {
      time,

      isAvailable,

      bookedCount,

      maxCapacity,

      isBlockedByAdmin:
        dateBlocked || slotBlocked,

      isCapacityReached:
        capacityReached,

      reason,
    };
  });
}

/* ==========================================================
   CHECK INDIVIDUAL SLOT AVAILABILITY
========================================================== */

export function isConsultationSlotAvailable(
  dateStr: string,
  timeSlot: string,
  appointments = readAppointments(),
  config = readAvailability(),
): boolean {
  const target =
    getAppointmentTimeMinutes(timeSlot);

  if (target === null) {
    return false;
  }

  return getSlotsForDate(
    dateStr,
    appointments,
    config,
  ).some(
    (slot) =>
      slot.isAvailable &&
      getAppointmentTimeMinutes(slot.time) === target,
  );
}

/* ==========================================================
   MUTATION ERROR HELPER
========================================================== */

function mutationError(
  error: unknown,
): string {
  return error instanceof Error
    ? error.message
    : "Unable to update availability.";
}

/* ==========================================================
   CHECK ACTIVE BOOKINGS

   Protect current-day and future reservations.
========================================================== */

function hasProtectedBookings(
  timeSlot: string,
  appointments = readAppointments(),
): boolean {
  const target =
    getAppointmentTimeMinutes(timeSlot);

  const today = getTodayDateString();

  if (target === null) {
    return false;
  }

  return appointments.some(
    (appointment) =>
      appointment.date >= today &&
      isAppointmentReserved(appointment) &&
      getAppointmentTimeMinutes(
        appointment.time,
      ) === target,
  );
}

/* ==========================================================
   VALIDATE STANDARD CONSULTATION TIME
========================================================== */

function validateStandardTimeSlot(
  timeSlot: string,
  config: AvailabilityConfig,
): string | null {
  if (
    getAppointmentTimeMinutes(timeSlot) === null
  ) {
    return "Please enter a valid consultation time.";
  }

  const withinOpeningHours =
    config.weeklySchedule.some(
      (schedule) =>
        isWithinSchedule(timeSlot, schedule),
    );

  if (!withinOpeningHours) {
    return "The time slot must be within showroom opening hours.";
  }

  return null;
}

/* ==========================================================
   ADD NEW CONSULTATION TIME
========================================================== */

export function addTimeSlot(
  timeSlot: string,
): string | null {
  try {
    const current =
      readAvailabilityForUpdate();

    const normalized =
      normalizeAppointmentTime(timeSlot);

    const validationError =
      validateStandardTimeSlot(
        normalized,
        current,
      );

    if (validationError) {
      return validationError;
    }

    const target =
      getAppointmentTimeMinutes(normalized);

    const exists =
      current.standardTimeSlots.some(
        (slot) =>
          getAppointmentTimeMinutes(slot) === target,
      );

    if (exists) {
      return "This consultation time already exists.";
    }

    return saveAvailability({
      ...current,

      standardTimeSlots: sortTimeSlots([
        ...current.standardTimeSlots,
        normalized,
      ]),

      maxAppointmentsPerSlot: FIXED_SLOT_CAPACITY,
    });
  } catch (error) {
    return mutationError(error);
  }
}

/* ==========================================================
   UPDATE EXISTING CONSULTATION TIME
========================================================== */

export function updateTimeSlot(
  oldTime: string,
  newTime: string,
): string | null {
  try {
    const current =
      readAvailabilityForUpdate();

    const oldMinutes =
      getAppointmentTimeMinutes(oldTime);

    const normalizedNewTime =
      normalizeAppointmentTime(newTime);

    const newMinutes =
      getAppointmentTimeMinutes(
        normalizedNewTime,
      );

    if (
      oldMinutes === null ||
      newMinutes === null
    ) {
      return "Please enter a valid consultation time.";
    }

    const exists =
      current.standardTimeSlots.some(
        (slot) =>
          getAppointmentTimeMinutes(slot) ===
          oldMinutes,
      );

    if (!exists) {
      return "Consultation time not found.";
    }

    if (oldMinutes === newMinutes) {
      return null;
    }

    /* Validate new time */

    const validationError =
      validateStandardTimeSlot(
        normalizedNewTime,
        current,
      );

    if (validationError) {
      return validationError;
    }

    /* Prevent duplicate consultation times */

    const duplicate =
      current.standardTimeSlots.some(
        (slot) =>
          getAppointmentTimeMinutes(slot) ===
          newMinutes,
      );

    if (duplicate) {
      return "Another consultation slot already uses this time.";
    }

    /* Protect existing appointments */

    if (hasProtectedBookings(oldTime)) {
      return "This consultation time has existing appointments. Resolve those bookings before changing the time.";
    }

    /* Preserve blocked-slot configuration */

    const updatedBlockedSlots: Record<
      string,
      string[]
    > = {};

    const today = getTodayDateString();

    for (const [date, slots] of Object.entries(
      current.blockedTimeSlots,
    )) {
      if (date < today) {
        updatedBlockedSlots[date] = [...slots];

        continue;
      }

      updatedBlockedSlots[date] = sortTimeSlots(
        slots.map((slot) =>
          getAppointmentTimeMinutes(slot) ===
          oldMinutes
            ? normalizedNewTime
            : slot,
        ),
      );
    }

    return saveAvailability({
      ...current,

      standardTimeSlots: sortTimeSlots(
        current.standardTimeSlots.map(
          (slot) =>
            getAppointmentTimeMinutes(slot) ===
            oldMinutes
              ? normalizedNewTime
              : slot,
        ),
      ),

      blockedTimeSlots: updatedBlockedSlots,

      maxAppointmentsPerSlot: FIXED_SLOT_CAPACITY,
    });
  } catch (error) {
    return mutationError(error);
  }
}

/* ==========================================================
   DELETE CONSULTATION TIME
========================================================== */

export function deleteTimeSlot(
  timeSlot: string,
): string | null {
  try {
    const current =
      readAvailabilityForUpdate();

    const target =
      getAppointmentTimeMinutes(timeSlot);

    if (target === null) {
      return "Invalid consultation time.";
    }

    const exists =
      current.standardTimeSlots.some(
        (slot) =>
          getAppointmentTimeMinutes(slot) === target,
      );

    if (!exists) {
      return "Consultation time not found.";
    }

    /* Protect existing appointments */

    if (hasProtectedBookings(timeSlot)) {
      return "This time slot has existing appointments and cannot be deleted.";
    }

    const updatedBlockedSlots: Record<
      string,
      string[]
    > = {};

    const today = getTodayDateString();

    for (const [date, slots] of Object.entries(
      current.blockedTimeSlots,
    )) {
      /* Preserve past-date records */

      if (date < today) {
        updatedBlockedSlots[date] = [...slots];

        continue;
      }

      const remainingSlots = slots.filter(
        (slot) =>
          getAppointmentTimeMinutes(slot) !== target,
      );

      if (remainingSlots.length > 0) {
        updatedBlockedSlots[date] = remainingSlots;
      }
    }

    return saveAvailability({
      ...current,

      standardTimeSlots:
        current.standardTimeSlots.filter(
          (slot) =>
            getAppointmentTimeMinutes(slot) !== target,
        ),

      blockedTimeSlots: updatedBlockedSlots,

      maxAppointmentsPerSlot: FIXED_SLOT_CAPACITY,
    });
  } catch (error) {
    return mutationError(error);
  }
}

/* ==========================================================
   BLOCK ENTIRE DATE
========================================================== */

export function blockDate(
  dateStr: string,
  reason = "Showroom unavailable",
): string | null {
  try {
    if (!isValidAppointmentDate(dateStr)) {
      return "Please select a valid date.";
    }

    if (dateStr < getTodayDateString()) {
      return "Past dates cannot be blocked.";
    }

    const finalReason = reason.trim();

    if (!finalReason) {
      return "Please enter a reason for blocking this date.";
    }

    const appointments = readAppointments();

    const existingBookings = appointments.some(
      (appointment) =>
        appointment.date === dateStr &&
        isAppointmentReserved(appointment),
    );

    if (existingBookings) {
      return "This date contains existing appointments. Resolve the appointments before blocking the date.";
    }

    const current =
      readAvailabilityForUpdate();

    return saveAvailability({
      ...current,

      blockedDates: {
        ...current.blockedDates,
        [dateStr]: finalReason,
      },
    });
  } catch (error) {
    return mutationError(error);
  }
}

/* ==========================================================
   UNBLOCK ENTIRE DATE
========================================================== */

export function unblockDate(
  dateStr: string,
): string | null {
  try {
    if (!isValidAppointmentDate(dateStr)) {
      return "Please select a valid date.";
    }

    const current =
      readAvailabilityForUpdate();

    const updatedBlockedDates = {
      ...current.blockedDates,
    };

    delete updatedBlockedDates[dateStr];

    return saveAvailability({
      ...current,

      blockedDates: updatedBlockedDates,
    });
  } catch (error) {
    return mutationError(error);
  }
}

/* ==========================================================
   BLOCK OR UNBLOCK INDIVIDUAL TIME SLOT
========================================================== */

export function toggleBlockSlot(
  dateStr: string,
  timeSlot: string,
): string | null {
  try {
    if (!isValidAppointmentDate(dateStr)) {
      return "Please select a valid date.";
    }

    const normalized =
      normalizeAppointmentTime(timeSlot);

    const target =
      getAppointmentTimeMinutes(normalized);

    if (target === null) {
      return "Invalid consultation time.";
    }

    const current =
      readAvailabilityForUpdate();

    const currentSlots =
      current.blockedTimeSlots[dateStr] || [];

    const exists = currentSlots.some(
      (slot) =>
        getAppointmentTimeMinutes(slot) === target,
    );

    /* Validate new blocks */

    if (!exists) {
      if (
        isPastAppointmentSlot(
          dateStr,
          normalized,
        )
      ) {
        return "Past consultation times cannot be blocked.";
      }

      if (
        !isShowroomOpenOnDate(
          dateStr,
          current,
        )
      ) {
        return "The showroom is closed on this date.";
      }

      const slotExists =
        current.standardTimeSlots.some(
          (slot) =>
            getAppointmentTimeMinutes(slot) === target,
        );

      if (!slotExists) {
        return "Consultation time not found.";
      }

      if (
        !isTimeWithinOpeningHours(
          dateStr,
          normalized,
          current,
        )
      ) {
        return "This consultation time is outside showroom opening hours.";
      }

      const bookedCount = getSlotBookingCount(
        dateStr,
        normalized,
        readAppointments(),
      );

      if (bookedCount > 0) {
        return "This consultation time already has an appointment.";
      }
    }

    const nextSlots = exists
      ? currentSlots.filter(
          (slot) =>
            getAppointmentTimeMinutes(slot) !== target,
        )
      : sortTimeSlots([
          ...currentSlots,
          normalized,
        ]);

    const updatedBlockedSlots = {
      ...current.blockedTimeSlots,
    };

    if (nextSlots.length === 0) {
      delete updatedBlockedSlots[dateStr];
    } else {
      updatedBlockedSlots[dateStr] = nextSlots;
    }

    return saveAvailability({
      ...current,

      blockedTimeSlots: updatedBlockedSlots,
    });
  } catch (error) {
    return mutationError(error);
  }
}

/* ==========================================================
   FIXED APPOINTMENT CAPACITY

   Retained for existing component compatibility.
   Only one appointment is allowed per consultation time.
========================================================== */

export function updateMaxCapacity(
  max: number,
): string | null {
  if (max !== FIXED_SLOT_CAPACITY) {
    return "Only one appointment is allowed per consultation time slot.";
  }

  try {
    const current =
      readAvailabilityForUpdate();

    return saveAvailability({
      ...current,

      maxAppointmentsPerSlot: FIXED_SLOT_CAPACITY,
    });
  } catch (error) {
    return mutationError(error);
  }
}