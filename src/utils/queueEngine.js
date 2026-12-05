/**
 * Real-world SALON Discovery, Live Crowd & Queue Wait Engine.
 * Calculates location-aware distances, duration-weighted wait times,
 * turn clock predictions, "leave home by" timing, nearby faster/cheaper
 * alternatives, and booking slot conflict checks.
 */

const LOCATION_DISTANCE_OFFSETS = {
  Indore: {
    'salon-urban': 1.2,
    'salon-atelier': 0.8,
    'salon-grooming': 2.4,
    'salon-spa': 3.1,
    'salon-bridal': 4.5,
    'salon-velour': 0.9,
  },
  'Vijay Nagar, Indore': {
    'salon-urban': 0.7,
    'salon-atelier': 1.4,
    'salon-grooming': 1.1,
    'salon-spa': 2.6,
    'salon-bridal': 3.2,
    'salon-velour': 1.8,
  },
  'Indiranagar, Bengaluru': {
    'salon-urban': 0.6,
    'salon-atelier': 0.9,
    'salon-grooming': 2.2,
    'salon-spa': 1.8,
    'salon-bridal': 3.9,
    'salon-velour': 1.3,
  },
  'Koramangala 4th Block': {
    'salon-urban': 2.5,
    'salon-atelier': 2.1,
    'salon-grooming': 0.5,
    'salon-spa': 1.4,
    'salon-bridal': 4.1,
    'salon-velour': 1.6,
  },
  'Bandra West, Mumbai': {
    'salon-urban': 1.9,
    'salon-atelier': 1.1,
    'salon-grooming': 2.8,
    'salon-spa': 0.9,
    'salon-bridal': 2.3,
    'salon-velour': 0.8,
  },
};

export function formatDurationLabel(totalMinutes) {
  const mins = Math.max(0, Math.round(Number(totalMinutes) || 0));
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `${hrs}h` : `${hrs}h ${rem}m`;
}

export function formatClockAfterMinutes(offsetMinutes = 0, nowDate = new Date()) {
  const target = new Date(nowDate.getTime() + Math.max(0, offsetMinutes) * 60000);
  let hours = target.getHours();
  const minutes = String(target.getMinutes()).padStart(2, '0');
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${suffix}`;
}

export function getLocationDistanceKm(salon, selectedLocation) {
  const map = LOCATION_DISTANCE_OFFSETS[selectedLocation];
  if (map && typeof map[salon.id] === 'number') {
    return map[salon.id];
  }
  return typeof salon.distanceKm === 'number' ? salon.distanceKm : 1.5;
}

export function estimateTravelMinutes(distanceKm) {
  return Math.max(3, Math.round((Number(distanceKm) || 1) * 4));
}

/**
 * Compute real-time wait, crowd load, budget tier, and travel metrics for a salon
 * using actual service durations of currently waiting & serving guests.
 */
export function computeSalonMetrics({
  salon,
  queueEntries = [],
  selectedLocation = 'Indore',
  nowDate = new Date(),
}) {
  const salonQueue = queueEntries.filter((q) => q.salonId === salon.id);
  const waitingEntries = salonQueue.filter((q) => q.status === 'waiting');
  const servingEntries = salonQueue.filter((q) => q.status === 'serving');

  const waitingCount = waitingEntries.length;
  const offlineWaitingCount = waitingEntries.filter((q) => !q.isCurrentUser).length;
  const onlineWaitingCount = waitingEntries.filter((q) => q.isCurrentUser).length;
  const servingCount = servingEntries.length;

  const activeStaffCount = Math.max(
    (salon.staff || []).filter((s) => s.available).length,
    1
  );
  const effectiveChairs = Math.min(activeStaffCount, 3);

  // Sum real service durations of guests currently waiting in line
  const queuedMinutes = waitingEntries.reduce(
    (sum, item) => sum + (Number(item.durationMinutes) || salon.avgServiceDuration || 25),
    0
  );

  // If all chairs are currently busy serving, factor ~45% remaining service time
  const servingMinutes = servingEntries.reduce(
    (sum, item) => sum + (Number(item.durationMinutes) || salon.avgServiceDuration || 25),
    0
  );
  const activeChairCarryOver =
    servingCount >= effectiveChairs ? Math.round((servingMinutes * 0.45) / effectiveChairs) : 0;

  let estimatedWaitMinutes = 0;
  if (salon.isOpen) {
    if (waitingCount === 0 && servingCount < effectiveChairs) {
      estimatedWaitMinutes = 0;
    } else if (waitingCount === 0) {
      estimatedWaitMinutes = Math.max(5, activeChairCarryOver);
    } else {
      estimatedWaitMinutes = Math.max(
        8,
        Math.round(queuedMinutes / effectiveChairs) + activeChairCarryOver
      );
    }
  }

  const prices = (salon.services || []).map((s) => Number(s.price) || 0).filter((p) => p > 0);
  const startingPrice = prices.length > 0 ? Math.min(...prices) : 199;
  const averagePrice =
    prices.length > 0
      ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length)
      : startingPrice;

  const budgetTier =
    startingPrice <= 200 ? 'Budget' : startingPrice <= 400 ? 'Mid-Range' : 'Premium';

  const distanceKm = getLocationDistanceKm(salon, selectedLocation);
  const travelMinutes = estimateTravelMinutes(distanceKm);
  const expectedTurnClock = formatClockAfterMinutes(estimatedWaitMinutes, nowDate);
  const leaveHomeInMinutes = Math.max(0, estimatedWaitMinutes - travelMinutes);

  return {
    ...salon,
    distanceKm,
    travelMinutes,
    waitingCount,
    offlineWaitingCount,
    onlineWaitingCount,
    servingCount,
    activeStaffCount,
    estimatedWaitMinutes,
    expectedTurnClock,
    leaveHomeInMinutes,
    startingPrice,
    averagePrice,
    budgetTier,
  };
}

/**
 * Compute position-accurate wait estimate for a specific customer queue entry
 * based on exact guests ahead of them in that salon.
 */
export function computeEntryPositionMetrics({
  entry,
  salon,
  queueEntries = [],
  nowDate = new Date(),
}) {
  if (!entry) {
    return {
      aheadCount: 0,
      estimatedWaitMinutes: 0,
      expectedTurnClock: formatClockAfterMinutes(0, nowDate),
      leaveHomeInMinutes: 0,
    };
  }

  if (entry.status === 'serving') {
    return {
      aheadCount: 0,
      estimatedWaitMinutes: 0,
      expectedTurnClock: 'Now',
      leaveHomeInMinutes: 0,
    };
  }

  const salonWaiting = queueEntries.filter(
    (q) => q.salonId === entry.salonId && q.status === 'waiting'
  );
  const salonServing = queueEntries.filter(
    (q) => q.salonId === entry.salonId && q.status === 'serving'
  );
  const idx = salonWaiting.findIndex((q) => q.id === entry.id);
  const aheadEntries = idx === -1 ? salonWaiting : salonWaiting.slice(0, idx);
  const aheadCount = aheadEntries.length;

  const effectiveChairs = Math.min(Math.max(salon?.activeStaffCount || 1, 1), 3);
  const aheadMinutes = aheadEntries.reduce(
    (sum, item) => sum + (Number(item.durationMinutes) || salon?.avgServiceDuration || 25),
    0
  );
  const chairCarryOver =
    salonServing.length >= effectiveChairs
      ? Math.round(
          (salonServing.reduce(
            (sum, item) => sum + (Number(item.durationMinutes) || salon?.avgServiceDuration || 25),
            0
          ) *
            0.4) /
            effectiveChairs
        )
      : 0;

  const estimatedWaitMinutes =
    aheadCount === 0 && salonServing.length < effectiveChairs
      ? 0
      : Math.max(5, Math.round(aheadMinutes / effectiveChairs) + chairCarryOver);

  const travelMinutes = salon?.travelMinutes || estimateTravelMinutes(salon?.distanceKm || 1.2);
  const expectedTurnClock = formatClockAfterMinutes(estimatedWaitMinutes, nowDate);
  const leaveHomeInMinutes = Math.max(0, estimatedWaitMinutes - travelMinutes);

  return {
    aheadCount,
    estimatedWaitMinutes,
    expectedTurnClock,
    leaveHomeInMinutes,
  };
}

/**
 * When a user's chosen salon has heavy crowd or is paused/closed, find the closest
 * open alternative offering significantly shorter wait or lower starting budget.
 */
export function findBetterAlternativeSalon({ currentSalon, allSalons = [] }) {
  if (!currentSalon) return null;

  const isCrowdedOrUnavailable =
    !currentSalon.isOpen ||
    currentSalon.isQueuePaused ||
    currentSalon.waitingCount >= 3 ||
    currentSalon.estimatedWaitMinutes >= 30;

  if (!isCrowdedOrUnavailable) return null;

  const candidates = allSalons
    .filter(
      (s) =>
        s.id !== currentSalon.id &&
        s.isOpen &&
        !s.isQueuePaused &&
        (s.estimatedWaitMinutes + 8 <= currentSalon.estimatedWaitMinutes ||
          !currentSalon.isOpen ||
          currentSalon.isQueuePaused)
    )
    .sort((a, b) => {
      const scoreA = a.estimatedWaitMinutes + a.distanceKm * 5;
      const scoreB = b.estimatedWaitMinutes + b.distanceKm * 5;
      return scoreA - scoreB;
    });

  if (candidates.length === 0) return null;

  const best = candidates[0];
  const timeSavedMinutes = currentSalon.isOpen
    ? Math.max(0, currentSalon.estimatedWaitMinutes - best.estimatedWaitMinutes)
    : 0;
  const priceDifference = currentSalon.startingPrice - best.startingPrice;

  return {
    salon: best,
    timeSavedMinutes,
    priceDifference,
  };
}

/**
 * Checks whether an active appointment already occupies the selected date & time.
 */
export function checkSlotConflict({ bookings = [], salonId, date, time }) {
  return (
    bookings.find(
      (b) =>
        (b.status === 'upcoming' || b.status === 'confirmed') &&
        b.date === date &&
        b.time === time &&
        (!salonId || b.salonId === salonId || true)
    ) || null
  );
}
