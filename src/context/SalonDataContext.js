import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_BOOKINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUEUE_ENTRIES,
  INITIAL_SALONS,
  LOCATIONS,
  SALON_IMAGES,
} from '../data/mockSalons';
import {
  clearSalonAppState,
  loadSalonAppState,
  saveSalonAppState,
} from '../services/storageService';
import {
  checkSlotConflict,
  computeEntryPositionMetrics,
  computeSalonMetrics,
  findBetterAlternativeSalon,
  formatClockAfterMinutes,
} from '../utils/queueEngine';

const SalonDataContext = createContext(null);

function getNextTokenNumber(entries, salonIndex = 0) {
  const prefix = String.fromCharCode(65 + (salonIndex % 6));
  const maxNumeric = entries.reduce((max, item) => {
    const match = String(item.tokenNumber || '').match(/\d+/);
    const num = match ? parseInt(match[0], 10) : 0;
    return num > max ? num : max;
  }, 20);
  const nextNum = String(maxNumeric + 1).padStart(3, '0');
  return `${prefix}-${nextNum}`;
}

export function SalonDataProvider({ children }) {
  const [appMode, setAppMode] = useState('customer'); // 'customer' | 'owner'
  const [selectedLocation, setSelectedLocation] = useState(LOCATIONS[0]);
  const [customerProfile, setCustomerProfile] = useState({
    name: 'Priya Sharma',
    email: 'priya@email.com',
    phone: '+91 98765 43210',
  });

  const [salons, setSalons] = useState(INITIAL_SALONS);
  const [queueEntries, setQueueEntries] = useState(INITIAL_QUEUE_ENTRIES);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [favoriteIds, setFavoriteIds] = useState(['salon-urban', 'salon-atelier']);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState([
    'salon-urban',
    'salon-grooming',
    'salon-velour',
  ]);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [activeOwnerSalonId, setActiveOwnerSalonId] = useState('salon-urban');
  const [vendorSession, setVendorSession] = useState({
    isAuthenticated: false,
    salonId: 'salon-urban',
    vendorName: 'Rohan',
    phone: '+91 98260 11223',
  });
  const [clockNow, setClockNow] = useState(() => new Date());

  const hydratedRef = useRef(false);

  // Hydrate persisted salon/queue/booking state across app launches
  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await loadSalonAppState();
      if (!active) return;
      if (saved) {
        if (saved.selectedLocation) setSelectedLocation(saved.selectedLocation);
        if (saved.customerProfile) setCustomerProfile(saved.customerProfile);
        if (Array.isArray(saved.salons) && saved.salons.length > 0) {
          // Restore local require() images cleanly by matching IDs against mockSalons
          const imageById = new Map(
            INITIAL_SALONS.map((s) => [s.id, { coverImage: s.coverImage, gallery: s.gallery }])
          );
          setSalons(
            saved.salons.map((s) => {
              const fallback = imageById.get(s.id);
              return {
                ...s,
                coverImage: fallback?.coverImage || SALON_IMAGES.discover,
                gallery: fallback?.gallery || [SALON_IMAGES.discover, SALON_IMAGES.urban],
              };
            })
          );
        }
        if (Array.isArray(saved.queueEntries)) setQueueEntries(saved.queueEntries);
        if (Array.isArray(saved.bookings)) setBookings(saved.bookings);
        if (Array.isArray(saved.favoriteIds)) setFavoriteIds(saved.favoriteIds);
        if (Array.isArray(saved.recentlyViewedIds)) setRecentlyViewedIds(saved.recentlyViewedIds);
        if (Array.isArray(saved.notifications)) setNotifications(saved.notifications);
        if (saved.activeOwnerSalonId) setActiveOwnerSalonId(saved.activeOwnerSalonId);
        if (saved.vendorSession) setVendorSession(saved.vendorSession);
      }
      hydratedRef.current = true;
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persist operational changes cleanly after initial hydration
  useEffect(() => {
    if (!hydratedRef.current) return;
    const serializableSalons = salons.map(({ coverImage, gallery, ...rest }) => rest);
    saveSalonAppState({
      selectedLocation,
      customerProfile,
      salons: serializableSalons,
      queueEntries,
      bookings,
      favoriteIds,
      recentlyViewedIds,
      notifications,
      activeOwnerSalonId,
      vendorSession,
    });
  }, [
    selectedLocation,
    customerProfile,
    salons,
    queueEntries,
    bookings,
    favoriteIds,
    recentlyViewedIds,
    notifications,
    activeOwnerSalonId,
    vendorSession,
  ]);

  // Live 30s heartbeat so expectedTurnClock & wait estimates stay accurate
  useEffect(() => {
    const timer = setInterval(() => {
      setClockNow(new Date());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  // Compute live duration-weighted crowd & distance metrics via queueEngine
  const salonsWithQueueMetrics = useMemo(() => {
    return salons.map((salon) =>
      computeSalonMetrics({
        salon,
        queueEntries,
        selectedLocation,
        nowDate: clockNow,
      })
    );
  }, [salons, queueEntries, selectedLocation, clockNow]);

  function pushNotification({ type, title, body, salonId }) {
    const newNotif = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      type,
      title,
      body,
      time: 'Just now',
      read: false,
      salonId,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  }

  function recordRecentlyViewed(salonId) {
    setRecentlyViewedIds((prev) => [
      salonId,
      ...prev.filter((id) => id !== salonId),
    ].slice(0, 6));
  }

  function toggleFavorite(salonId) {
    setFavoriteIds((prev) =>
      prev.includes(salonId)
        ? prev.filter((id) => id !== salonId)
        : [salonId, ...prev]
    );
  }

  function getActiveUserQueueForSalon(salonId) {
    return queueEntries.find(
      (q) =>
        q.salonId === salonId &&
        q.isCurrentUser &&
        (q.status === 'waiting' || q.status === 'serving')
    );
  }

  const activeUserQueueEntry = useMemo(
    () =>
      queueEntries.find(
        (q) =>
          q.isCurrentUser &&
          (q.status === 'waiting' || q.status === 'serving')
      ) || null,
    [queueEntries]
  );

  function getEntryTurnDetails(entry) {
    if (!entry) {
      return computeEntryPositionMetrics({
        entry: null,
        salon: null,
        queueEntries,
        nowDate: clockNow,
      });
    }
    const salon = salonsWithQueueMetrics.find((s) => s.id === entry.salonId);
    return computeEntryPositionMetrics({
      entry,
      salon,
      queueEntries,
      nowDate: clockNow,
    });
  }

  function getQueueAheadCount(entry) {
    return getEntryTurnDetails(entry).aheadCount;
  }

  function getEstimatedWaitForEntry(entry) {
    return getEntryTurnDetails(entry).estimatedWaitMinutes;
  }

  function getBetterAlternative(salonId) {
    const currentSalon = salonsWithQueueMetrics.find((s) => s.id === salonId);
    return findBetterAlternativeSalon({
      currentSalon,
      allSalons: salonsWithQueueMetrics,
    });
  }

  function getBookingConflict({ salonId, date, time }) {
    return checkSlotConflict({ bookings, salonId, date, time });
  }

  function joinQueue({ salonId, selectedServices, staffName, replaceExisting = false }) {
    const salonIndex = salonsWithQueueMetrics.findIndex((s) => s.id === salonId);
    const salon = salonsWithQueueMetrics[salonIndex];
    if (!salon || !salon.isOpen || salon.isQueuePaused) {
      return null;
    }

    const existingHere = getActiveUserQueueForSalon(salonId);
    if (existingHere) return existingHere;

    // Release active token at another salon if switching spots cleanly
    const existingElsewhere = activeUserQueueEntry;
    const salonEntries = queueEntries.filter((q) => q.salonId === salonId);
    const tokenNumber = getNextTokenNumber(salonEntries, Math.max(salonIndex, 0));

    const summary =
      selectedServices && selectedServices.length > 0
        ? selectedServices.map((s) => s.name).join(', ')
        : salon?.services[0]?.name || 'Salon Service';

    const durationMinutes =
      selectedServices && selectedServices.length > 0
        ? selectedServices.reduce((sum, s) => sum + s.duration, 0)
        : salon?.avgServiceDuration || 25;

    const newEntry = {
      id: `q-${Date.now()}`,
      salonId,
      tokenNumber,
      customerName: customerProfile.name,
      isCurrentUser: true,
      serviceSummary: summary,
      staffName: staffName || 'Any Available Stylist',
      durationMinutes,
      status: 'waiting',
      joinedAt: formatClockAfterMinutes(0),
    };

    setQueueEntries((prev) => {
      const cleaned =
        replaceExisting && existingElsewhere
          ? prev.map((q) =>
              q.id === existingElsewhere.id ? { ...q, status: 'cancelled' } : q
            )
          : prev;
      return [...cleaned, newEntry];
    });

    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId ? { ...s, lastUpdated: 'Just now' } : s
      )
    );

    const estMin = salon.estimatedWaitMinutes;
    pushNotification({
      type: 'queue',
      title: `Queue Token ${tokenNumber} Issued`,
      body:
        estMin <= 10
          ? `Minimal wait at ${salon.name} (~${estMin} min). Head in now!`
          : `Joined ${salon.name} (${salon.waitingCount} ahead • ~${estMin} min wait). Step out around ${formatClockAfterMinutes(salon.leaveHomeInMinutes)}.`,
      salonId,
    });

    return newEntry;
  }

  function cancelQueueEntry(entryId) {
    const target = queueEntries.find((q) => q.id === entryId);
    setQueueEntries((prev) =>
      prev.map((q) => (q.id === entryId ? { ...q, status: 'cancelled' } : q))
    );
    if (target) {
      setSalons((prev) =>
        prev.map((s) =>
          s.id === target.salonId ? { ...s, lastUpdated: 'Just now' } : s
        )
      );
      if (target.isCurrentUser) {
        pushNotification({
          type: 'cancelled',
          title: 'Queue Entry Cancelled',
          body: `Your token ${target.tokenNumber} has been released.`,
          salonId: target.salonId,
        });
      }
    }
  }

  function createAppointment({
    salonId,
    selectedServices,
    staffName,
    date,
    time,
  }) {
    const salon = salons.find((s) => s.id === salonId);
    const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
    const totalDuration = selectedServices.reduce((sum, s) => sum + s.duration, 0);
    const serviceSummary = selectedServices.map((s) => s.name).join(', ');
    const bookingId = `SLN-${Math.floor(4900 + Math.random() * 4900)}`;

    const newBooking = {
      id: bookingId,
      salonId,
      salonName: salon?.name || 'SALON Partner',
      customerName: customerProfile.name,
      serviceSummary,
      serviceIds: selectedServices.map((s) => s.id),
      staffName: staffName || 'Any Available Stylist',
      date,
      time,
      totalPrice,
      totalDuration,
      status: 'upcoming',
    };

    setBookings((prev) => [newBooking, ...prev]);
    pushNotification({
      type: 'confirmed',
      title: 'Booking Confirmed',
      body: `${newBooking.salonName} • ${date} at ${time} (${bookingId}).`,
      salonId,
    });
    return newBooking;
  }

  function cancelBooking(bookingId) {
    const target = bookings.find((b) => b.id === bookingId);
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
    );
    if (target) {
      pushNotification({
        type: 'cancelled',
        title: 'Booking Cancelled',
        body: `Your booking ${target.id} at ${target.salonName} was cancelled.`,
        salonId: target.salonId,
      });
    }
  }

  function rescheduleBooking(bookingId, newDate, newTime) {
    const target = bookings.find((b) => b.id === bookingId);
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, date: newDate, time: newTime, status: 'upcoming' }
          : b
      )
    );
    if (target) {
      pushNotification({
        type: 'confirmed',
        title: 'Appointment Rescheduled',
        body: `${target.salonName} updated to ${newDate} at ${newTime}.`,
        salonId: target.salonId,
      });
    }
  }

  // --- Owner / Manager Operations ---

  function toggleSalonOpen(salonId) {
    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId
          ? { ...s, isOpen: !s.isOpen, lastUpdated: 'Just now' }
          : s
      )
    );
  }

  function toggleQueuePaused(salonId) {
    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId
          ? { ...s, isQueuePaused: !s.isQueuePaused, lastUpdated: 'Just now' }
          : s
      )
    );
  }

  function callNextCustomer(salonId) {
    const salonQueue = queueEntries.filter((q) => q.salonId === salonId);
    const nextWaiting = salonQueue.find((q) => q.status === 'waiting');
    if (!nextWaiting) return null;

    const currentServing = salonQueue.find((q) => q.status === 'serving');

    setQueueEntries((prev) =>
      prev.map((q) => {
        if (currentServing && q.id === currentServing.id) {
          return { ...q, status: 'completed' };
        }
        if (q.id === nextWaiting.id) {
          return { ...q, status: 'serving' };
        }
        return q;
      })
    );

    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId ? { ...s, lastUpdated: 'Just now' } : s
      )
    );

    if (nextWaiting.isCurrentUser) {
      pushNotification({
        type: 'turn',
        title: 'Your Turn Has Arrived!',
        body: `Token ${nextWaiting.tokenNumber} is now being called at the salon.`,
        salonId,
      });
    } else {
      const remainingWaiting = salonQueue.filter(
        (q) => q.status === 'waiting' && q.id !== nextWaiting.id
      );
      if (remainingWaiting[0]?.isCurrentUser) {
        pushNotification({
          type: 'turn',
          title: 'Your Turn Is Next — Leave Now',
          body: `Token ${remainingWaiting[0].tokenNumber} is next in line. Head to the salon now!`,
          salonId,
        });
      }
    }

    return nextWaiting;
  }

  function startQueueService(salonId, entryId) {
    const target = queueEntries.find((q) => q.id === entryId);
    setQueueEntries((prev) =>
      prev.map((q) => (q.id === entryId ? { ...q, status: 'serving' } : q))
    );
    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId ? { ...s, lastUpdated: 'Just now' } : s
      )
    );
    if (target?.isCurrentUser) {
      pushNotification({
        type: 'turn',
        title: 'Chair Ready For You!',
        body: `Token ${target.tokenNumber} has been seated at the salon.`,
        salonId,
      });
    }
  }

  function completeQueueService(salonId, entryId) {
    const resolvedEntryId = entryId || salonId;
    const target = queueEntries.find((q) => q.id === resolvedEntryId);
    const resolvedSalonId = target?.salonId || salonId;

    const updated = queueEntries.map((q) =>
      q.id === resolvedEntryId ? { ...q, status: 'completed' } : q
    );
    setQueueEntries(updated);
    setSalons((prev) =>
      prev.map((s) =>
        s.id === resolvedSalonId ? { ...s, lastUpdated: 'Just now' } : s
      )
    );
    if (target?.isCurrentUser) {
      pushNotification({
        type: 'completed',
        title: 'Service Completed',
        body: `Thank you for visiting! Token ${target.tokenNumber} is marked completed.`,
        salonId: resolvedSalonId,
      });
    } else {
      const nextWaiting = updated.find(
        (q) => q.salonId === resolvedSalonId && q.status === 'waiting'
      );
      if (nextWaiting?.isCurrentUser) {
        pushNotification({
          type: 'turn',
          title: 'Your Turn Is Next — Head In Now',
          body: `Token ${nextWaiting.tokenNumber} is up next. Leave now for your haircut!`,
          salonId: resolvedSalonId,
        });
      }
    }
  }

  function addWalkInCustomer(salonId, { customerName, serviceName, durationMinutes } = {}) {
    const salonIndex = salons.findIndex((s) => s.id === salonId);
    const salonEntries = queueEntries.filter((q) => q.salonId === salonId);
    const tokenNumber = getNextTokenNumber(salonEntries, Math.max(salonIndex, 0));
    const walkInCount = salonEntries.filter((q) => q.isWalkIn && q.status === 'waiting').length + 1;

    const entry = {
      id: `q-walkin-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      salonId,
      tokenNumber,
      customerName: customerName?.trim() || `Walk-In Guest #${walkInCount}`,
      isCurrentUser: false,
      serviceSummary: serviceName || 'Haircut',
      durationMinutes: Number(durationMinutes) || 25,
      status: 'waiting',
      isWalkIn: true,
      joinedAt: formatClockAfterMinutes(0),
    };

    setQueueEntries((prev) => [...prev, entry]);
    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId ? { ...s, lastUpdated: 'Just now' } : s
      )
    );
    return entry;
  }

  function removeLastWaitingWalkIn(salonId) {
    const waitingWalkIns = queueEntries.filter(
      (q) => q.salonId === salonId && q.status === 'waiting' && !q.isCurrentUser
    );
    if (waitingWalkIns.length === 0) return false;
    const lastEntry = waitingWalkIns[waitingWalkIns.length - 1];
    const updated = queueEntries.map((q) =>
      q.id === lastEntry.id ? { ...q, status: 'cancelled' } : q
    );
    setQueueEntries(updated);
    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId ? { ...s, lastUpdated: 'Just now' } : s
      )
    );
    const nextWaiting = updated.find(
      (q) => q.salonId === salonId && q.status === 'waiting'
    );
    if (nextWaiting?.isCurrentUser) {
      pushNotification({
        type: 'turn',
        title: "You're Up Next — Head to Salon",
        body: `Walk-in cleared! Token ${nextWaiting.tokenNumber} is now first in line.`,
        salonId,
      });
    }
    return true;
  }

  /**
   * 1-Tap Vendor Crowd Preset ('free' -> 0 offline, 'moderate' -> 2 offline, 'busy' -> 4 offline).
   * Lets a busy barber update offline walk-in rush in a single tap without typing.
   */
  function setQuickCrowdLevel(salonId, level) {
    const targetOfflineCount = level === 'free' ? 0 : level === 'moderate' ? 2 : 4;
    const salonIndex = Math.max(salons.findIndex((s) => s.id === salonId), 0);
    const salon = salons[salonIndex];

    setQueueEntries((prev) => {
      const others = prev.filter((q) => q.salonId !== salonId);
      const here = prev.filter((q) => q.salonId === salonId);
      const nonWalkInHere = here.filter(
        (q) => q.status !== 'waiting' || q.isCurrentUser
      );
      const existingOffline = here.filter(
        (q) => q.status === 'waiting' && !q.isCurrentUser
      );

      if (existingOffline.length === targetOfflineCount) {
        return prev;
      }

      if (existingOffline.length > targetOfflineCount) {
        const kept = existingOffline.slice(0, targetOfflineCount);
        return [...others, ...nonWalkInHere, ...kept];
      }

      const needed = targetOfflineCount - existingOffline.length;
      const added = [];
      let allSalonEntries = [...here];
      for (let i = 0; i < needed; i += 1) {
        const tokenNumber = getNextTokenNumber(allSalonEntries, salonIndex);
        const newEntry = {
          id: `q-quick-${Date.now()}-${i}-${Math.floor(Math.random() * 100)}`,
          salonId,
          tokenNumber,
          customerName: `Offline Guest #${existingOffline.length + i + 1}`,
          isCurrentUser: false,
          serviceSummary: salon?.services[0]?.name || 'Haircut',
          durationMinutes: salon?.avgServiceDuration || 25,
          status: 'waiting',
          isWalkIn: true,
          joinedAt: formatClockAfterMinutes(0),
        };
        added.push(newEntry);
        allSalonEntries.push(newEntry);
      }

      return [...others, ...nonWalkInHere, ...existingOffline, ...added];
    });

    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId
          ? { ...s, lastUpdated: 'Vendor updated just now', crowdSource: 'vendor' }
          : s
      )
    );
  }

  /**
   * Crowdsourced backup when a customer visits the physical salon and confirms crowd level.
   */
  function submitCustomerCrowdReport(salonId, level) {
    setQuickCrowdLevel(salonId, level);
    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId
          ? { ...s, lastUpdated: 'Visitor confirmed just now', crowdSource: 'visitor' }
          : s
      )
    );
  }

  function updateBookingStatus(bookingId, status) {
    const target = bookings.find((b) => b.id === bookingId);
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
    );
    if (target) {
      const titleMap = {
        confirmed: 'Booking Confirmed',
        completed: 'Appointment Completed',
        cancelled: 'Booking Cancelled',
      };
      pushNotification({
        type: status === 'cancelled' ? 'cancelled' : status === 'completed' ? 'completed' : 'confirmed',
        title: titleMap[status] || 'Booking Updated',
        body: `${target.salonName} updated ${target.id} to ${status}.`,
        salonId: target.salonId,
      });
    }
  }

  function addSalonService(salonId, service) {
    const newService = {
      id: `srv-${Date.now()}`,
      name: service.name.trim(),
      category: service.category || 'Haircut',
      price: Number(service.price) || 200,
      duration: Number(service.duration) || 30,
      popular: false,
      description: service.description?.trim() || 'Custom salon service.',
    };
    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId
          ? { ...s, services: [...s.services, newService] }
          : s
      )
    );
  }

  function removeSalonService(salonId, serviceId) {
    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId
          ? { ...s, services: s.services.filter((srv) => srv.id !== serviceId) }
          : s
      )
    );
  }

  function addSalonStaff(salonId, staff) {
    const newStaff = {
      id: `stf-${Date.now()}`,
      name: staff.name.trim(),
      role: staff.role?.trim() || 'Stylist',
      specialization: staff.specialization?.trim() || 'Hair & Grooming',
      rating: 4.8,
      available: true,
    };
    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId ? { ...s, staff: [...s.staff, newStaff] } : s
      )
    );
  }

  function toggleStaffAvailability(salonId, staffId) {
    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId
          ? {
              ...s,
              staff: s.staff.map((stf) =>
                stf.id === staffId ? { ...stf, available: !stf.available } : stf
              ),
            }
          : s
      )
    );
  }

  function updateSalonProfile(salonId, patch) {
    setSalons((prev) =>
      prev.map((s) => (s.id === salonId ? { ...s, ...patch } : s))
    );
  }

  function loginVendor({ phone = '', pin = '', salonId } = {}) {
    const digits = phone.replace(/\D/g, '');
    const matchedByPhone =
      digits.length >= 6
        ? salons.find((s) => (s.phone || '').replace(/\D/g, '').endsWith(digits.slice(-8)))
        : null;
    const targetSalon =
      salons.find((s) => s.id === salonId) ||
      matchedByPhone ||
      salons.find((s) => s.id === activeOwnerSalonId) ||
      salons[0];

    const expectedPin = targetSalon?.partnerPin || '1234';
    if (pin && targetSalon?.partnerPin && pin.trim() !== expectedPin) {
      return { ok: false, error: 'Incorrect PIN for this mobile number.' };
    }

    const resolvedId = targetSalon?.id || 'salon-urban';
    const resolvedName =
      targetSalon?.ownerName || targetSalon?.staff?.[0]?.name?.split(' ')[0] || 'Partner';

    setActiveOwnerSalonId(resolvedId);
    setVendorSession({
      isAuthenticated: true,
      salonId: resolvedId,
      vendorName: resolvedName,
      phone: phone.trim() || targetSalon?.phone || '+91 98260 11223',
    });
    return { ok: true, salon: targetSalon };
  }

  function logoutVendor() {
    setVendorSession((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
  }

  function completeVendorSetup(salonId, payload) {
    const cleanedServices = (payload.services || [])
      .filter((s) => s.name?.trim() && Number(s.price) > 0)
      .map((s, idx) => ({
        id: s.id || `srv-${Date.now()}-${idx}`,
        name: s.name.trim(),
        category: s.category || 'Haircut',
        price: Number(s.price),
        duration: Number(s.duration) || 30,
        popular: idx === 0 || Boolean(s.popular),
        description: s.description || 'Salon service.',
      }));

    const categories = Array.from(
      new Set(cleanedServices.map((s) => s.category || 'Haircut'))
    );

    setSalons((prev) =>
      prev.map((s) =>
        s.id === salonId
          ? {
              ...s,
              setupCompleted: true,
              isOpen: true,
              tagline: payload.tagline?.trim() || s.tagline,
              description: payload.description?.trim() || s.description,
              openingHours: payload.openingHours?.trim() || s.openingHours,
              address: payload.address?.trim() || s.address,
              phone: payload.phone?.trim() || s.phone,
              services: cleanedServices.length > 0 ? cleanedServices : s.services,
              categories: categories.length > 0 ? categories : s.categories,
              lastUpdated: 'Just listed live',
            }
          : s
      )
    );
    setActiveOwnerSalonId(salonId);

    pushNotification({
      type: 'confirmed',
      title: 'Business Profile Live on Home',
      body: 'All service prices & shop details are now visible to customers.',
      salonId,
    });
  }

  function formatYearValidityDates() {
    const start = new Date();
    const end = new Date(start);
    end.setFullYear(end.getFullYear() + 1);
    const fmt = (d) =>
      d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    return {
      startDate: fmt(start),
      expiryDate: fmt(end),
    };
  }

  function registerNewSalon(input) {
    const planPrice = Number(input.planPrice) || 499;
    const planLabel = input.planLabel || '1-Year Partner Pass';
    const ownerName = input.ownerName?.trim() || 'Partner Owner';
    const shouldAutoSignIn = input.autoSignIn !== false;
    const shouldSkipSetup = Boolean(input.skipSetup);
    const { startDate, expiryDate } = formatYearValidityDates();
    const subscriptionId = `SUB-${Math.floor(100000 + Math.random() * 900000)}`;

    const newSalon = {
      id: `salon-${Date.now()}`,
      ownerId: `owner-${Date.now()}`,
      ownerName,
      partnerPin: input.pin?.trim() || '1234',
      registrationPlan: planLabel,
      billingCycle: '1 Year',
      registrationFeePaid: planPrice,
      subscriptionId,
      subscriptionStatus: 'Active',
      subscriptionStartDate: startDate,
      subscriptionExpiryDate: expiryDate,
      paymentMethod: input.paymentMethod || 'UPI',
      otpVerified: true,
      setupCompleted: shouldSkipSetup,
      isNewPartner: true,
      name: input.name.trim(),
      tagline: input.tagline?.trim() || 'Hair, Beard & Grooming Studio',
      description:
        input.description?.trim() ||
        'Verified partner salon offering live wait-time visibility and online appointments.',
      address: input.address.trim(),
      distanceKm: 0.4,
      rating: 5.0,
      reviewCount: 1,
      isOpen: shouldSkipSetup,
      isQueuePaused: false,
      openingHours: input.openingHours?.trim() || '10:00 AM – 09:00 PM',
      phone: input.phone?.trim() || '+91 98450 00000',
      avgServiceDuration: Number(input.avgServiceDuration) || 25,
      lastUpdated: 'Just registered',
      coverImage: SALON_IMAGES.discover,
      gallery: [SALON_IMAGES.discover, SALON_IMAGES.urban],
      categories: ['Haircut', 'Beard', 'Facial'],
      featuredTags: ['Recommended For You'],
      services: [
        {
          id: `srv-${Date.now()}-1`,
          name: input.initialServiceName?.trim() || 'Haircut',
          category: 'Haircut',
          price: Number(input.initialServicePrice) || 200,
          duration: 25,
          popular: true,
          description: 'Classic precision haircut & styling.',
        },
        {
          id: `srv-${Date.now()}-2`,
          name: 'Beard Trim & Styling',
          category: 'Beard',
          price: 120,
          duration: 15,
          popular: false,
          description: 'Sharp beard grooming and towel finish.',
        },
        {
          id: `srv-${Date.now()}-3`,
          name: 'Hair Wash & Facial',
          category: 'Facial',
          price: 450,
          duration: 40,
          popular: false,
          description: 'Deep cleanse facial & refreshing wash.',
        },
      ],
      staff: [
        {
          id: `stf-${Date.now()}-1`,
          name: input.initialStaffName?.trim() || ownerName,
          role: 'Owner & Lead Stylist',
          specialization: 'All Salon Services',
          rating: 5.0,
          available: true,
        },
      ],
      reviews: [],
    };

    setSalons((prev) => [newSalon, ...prev]);
    setActiveOwnerSalonId(newSalon.id);
    if (shouldAutoSignIn) {
      setVendorSession({
        isAuthenticated: true,
        salonId: newSalon.id,
        vendorName: ownerName.split(' ')[0] || ownerName,
        phone: newSalon.phone,
      });
    }
    return newSalon;
  }

  function markNotificationRead(id) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }

  function markAllNotificationsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  async function resetDemoData() {
    setSalons(INITIAL_SALONS);
    setQueueEntries(INITIAL_QUEUE_ENTRIES);
    setBookings(INITIAL_BOOKINGS);
    setFavoriteIds(['salon-urban', 'salon-atelier']);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSelectedLocation(LOCATIONS[0]);
    setActiveOwnerSalonId('salon-urban');
    setVendorSession({
      isAuthenticated: false,
      salonId: 'salon-urban',
      vendorName: 'Rohan',
      phone: '+91 98260 11223',
    });
    await clearSalonAppState();
  }

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const value = {
    appMode,
    setAppMode,
    selectedLocation,
    setSelectedLocation,
    customerProfile,
    setCustomerProfile,
    salons: salonsWithQueueMetrics,
    queueEntries,
    bookings,
    favoriteIds,
    recentlyViewedIds,
    notifications,
    unreadNotificationsCount,
    activeOwnerSalonId,
    setActiveOwnerSalonId,
    vendorSession,
    loginVendor,
    logoutVendor,
    activeUserQueueEntry,
    getActiveUserQueueForSalon,
    getEntryTurnDetails,
    getQueueAheadCount,
    getEstimatedWaitForEntry,
    getBetterAlternative,
    getBookingConflict,
    recordRecentlyViewed,
    toggleFavorite,
    joinQueue,
    cancelQueueEntry,
    createAppointment,
    cancelBooking,
    rescheduleBooking,
    toggleSalonOpen,
    toggleQueuePaused,
    callNextCustomer,
    startQueueService,
    completeQueueService,
    addWalkInCustomer,
    removeLastWaitingWalkIn,
    setQuickCrowdLevel,
    submitCustomerCrowdReport,
    updateBookingStatus,
    addSalonService,
    removeSalonService,
    addSalonStaff,
    toggleStaffAvailability,
    updateSalonProfile,
    completeVendorSetup,
    registerNewSalon,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
  };

  return (
    <SalonDataContext.Provider value={value}>
      {children}
    </SalonDataContext.Provider>
  );
}

export function useSalonData() {
  const ctx = useContext(SalonDataContext);
  if (!ctx) {
    throw new Error('useSalonData must be used within a SalonDataProvider');
  }
  return ctx;
}
