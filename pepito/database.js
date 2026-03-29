/**
 * ═══════════════════════════════════════════════════════════════
 *  AMAYA VIEW – Beach Wedding Reception · CDO
 *  database.js  |  Client-Side Data Layer (localStorage)
 *
 *  ⚠️  For production, replace localStorage with a real backend
 *      (PHP/MySQL, Node.js/MongoDB, Firebase, Supabase, etc.)
 *
 *  Admin Password: Angelgrace050422
 * ═══════════════════════════════════════════════════════════════
 */

const DB = (function () {

  /* ─── CONFIG ───────────────────────────────────── */
  const ADMIN_PASS      = 'Angelgrace050422';
  const BOOKINGS_KEY    = 'amayaview_bookings';
  const INQUIRIES_KEY   = 'amayaview_inquiries';
  const MESSAGES_KEY    = 'amayaview_messages';

  /* ─── HELPER: read from localStorage ──────────── */
  function _read(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('DB read error:', e);
      return [];
    }
  }

  /* ─── HELPER: write to localStorage ───────────── */
  function _write(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (e) {
      console.error('DB write error:', e);
      return false;
    }
  }

  /* ══════════════════════════════════════════════════
     BOOKINGS
  ══════════════════════════════════════════════════ */

  /**
   * Save a new booking.
   * @param {Object} booking - Booking data object
   * @returns {boolean} success
   */
  function saveBooking(booking) {
    if (!booking || !booking.id) {
      console.warn('Invalid booking object');
      return false;
    }
    const existing = _read(BOOKINGS_KEY);

    // Check for duplicate date + venue
    const conflict = existing.find(
      b => b.date === booking.date && b.venue === booking.venue
    );
    if (conflict) {
      console.warn('Possible date/venue conflict detected for:', booking.date, booking.venue);
      // We still allow it — admin can manage duplicates
    }

    existing.push(booking);
    return _write(BOOKINGS_KEY, existing);
  }

  /**
   * Retrieve all bookings.
   * @returns {Array} bookings
   */
  function getBookings() {
    return _read(BOOKINGS_KEY);
  }

  /**
   * Get a single booking by ID.
   * @param {number} id
   * @returns {Object|null}
   */
  function getBookingById(id) {
    return _read(BOOKINGS_KEY).find(b => b.id === id) || null;
  }

  /**
   * Confirm a booking by ID.
   * @param {number} id
   * @returns {boolean}
   */
  function confirmBooking(id) {
    const bookings = _read(BOOKINGS_KEY);
    const idx = bookings.findIndex(b => b.id === id);
    if (idx === -1) return false;
    bookings[idx].status = 'Confirmed';
    bookings[idx].confirmedAt = new Date().toLocaleString('en-PH');
    return _write(BOOKINGS_KEY, bookings);
  }

  /**
   * Cancel / delete a booking by ID.
   * @param {number} id
   * @returns {boolean}
   */
  function deleteBooking(id) {
    const bookings = _read(BOOKINGS_KEY).filter(b => b.id !== id);
    return _write(BOOKINGS_KEY, bookings);
  }

  /**
   * Get bookings filtered by status.
   * @param {'Pending'|'Confirmed'} status
   * @returns {Array}
   */
  function getBookingsByStatus(status) {
    return _read(BOOKINGS_KEY).filter(b => b.status === status);
  }

  /**
   * Get bookings filtered by package.
   * @param {string} packageName
   * @returns {Array}
   */
  function getBookingsByPackage(packageName) {
    return _read(BOOKINGS_KEY).filter(b => b.package === packageName);
  }

  /**
   * Get booking statistics.
   * @returns {Object}
   */
  function getStats() {
    const all = _read(BOOKINGS_KEY);
    return {
      total:     all.length,
      pending:   all.filter(b => b.status === 'Pending').length,
      confirmed: all.filter(b => b.status === 'Confirmed').length,
      pearl:     all.filter(b => b.package === 'Pearl').length,
      coral:     all.filter(b => b.package === 'Coral').length,
      elite:     all.filter(b => b.package === 'Amaya Elite').length,
    };
  }

  /* ══════════════════════════════════════════════════
     INQUIRIES (Contact Form)
  ══════════════════════════════════════════════════ */

  /**
   * Save a contact inquiry.
   * @param {Object} inquiry - { name, email, message, date }
   * @returns {boolean}
   */
  function saveInquiry(inquiry) {
    if (!inquiry || !inquiry.email) return false;
    inquiry.id = Date.now();
    inquiry.read = false;
    const existing = _read(INQUIRIES_KEY);
    existing.push(inquiry);
    return _write(INQUIRIES_KEY, existing);
  }

  /**
   * Retrieve all inquiries.
   * @returns {Array}
   */
  function getInquiries() {
    return _read(INQUIRIES_KEY);
  }

  /**
   * Mark inquiry as read.
   * @param {number} id
   * @returns {boolean}
   */
  function markInquiryRead(id) {
    const list = _read(INQUIRIES_KEY);
    const idx = list.findIndex(i => i.id === id);
    if (idx === -1) return false;
    list[idx].read = true;
    return _write(INQUIRIES_KEY, list);
  }

  /**
   * Delete an inquiry by ID.
   * @param {number} id
   * @returns {boolean}
   */
  function deleteInquiry(id) {
    return _write(INQUIRIES_KEY, _read(INQUIRIES_KEY).filter(i => i.id !== id));
  }

  /* ══════════════════════════════════════════════════
     INTERNAL MESSAGES / NOTES (Admin use)
  ══════════════════════════════════════════════════ */

  /**
   * Save an admin note.
   * @param {string} text
   * @returns {boolean}
   */
  function saveNote(text) {
    const notes = _read(MESSAGES_KEY);
    notes.push({ id: Date.now(), text, createdAt: new Date().toLocaleString('en-PH') });
    return _write(MESSAGES_KEY, notes);
  }

  /**
   * Get all admin notes.
   * @returns {Array}
   */
  function getNotes() {
    return _read(MESSAGES_KEY);
  }

  /* ══════════════════════════════════════════════════
     UTILITY
  ══════════════════════════════════════════════════ */

  /**
   * Clear ALL data. Use with extreme caution.
   */
  function clearAll() {
    localStorage.removeItem(BOOKINGS_KEY);
    localStorage.removeItem(INQUIRIES_KEY);
    localStorage.removeItem(MESSAGES_KEY);
    console.log('All Amaya View data cleared.');
  }

  /**
   * Export all data as JSON string (for backup).
   * @returns {string}
   */
  function exportData() {
    return JSON.stringify({
      bookings:  _read(BOOKINGS_KEY),
      inquiries: _read(INQUIRIES_KEY),
      notes:     _read(MESSAGES_KEY),
      exportedAt: new Date().toISOString(),
    }, null, 2);
  }

  /**
   * Import data from JSON string.
   * @param {string} jsonString
   * @returns {boolean}
   */
  function importData(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (data.bookings)  _write(BOOKINGS_KEY, data.bookings);
      if (data.inquiries) _write(INQUIRIES_KEY, data.inquiries);
      if (data.notes)     _write(MESSAGES_KEY, data.notes);
      return true;
    } catch (e) {
      console.error('Import failed:', e);
      return false;
    }
  }

  /* ─── PUBLIC API ───────────────────────────────── */
  return {
    ADMIN_PASS,

    // Bookings
    saveBooking,
    getBookings,
    getBookingById,
    confirmBooking,
    deleteBooking,
    getBookingsByStatus,
    getBookingsByPackage,
    getStats,

    // Inquiries
    saveInquiry,
    getInquiries,
    markInquiryRead,
    deleteInquiry,

    // Notes
    saveNote,
    getNotes,

    // Utility
    clearAll,
    exportData,
    importData,
  };

})();

/* ─── SCHEMA DOCUMENTATION ──────────────────────
   Booking Object:
   {
     id:        number  (timestamp),
     bride:     string,
     groom:     string,
     phone:     string,
     email:     string,
     date:      string  (YYYY-MM-DD),
     guests:    string,
     package:   'Pearl' | 'Coral' | 'Amaya Elite',
     venue:     string,
     notes:     string,
     status:    'Pending' | 'Confirmed',
     submitted: string  (locale date string),
     confirmedAt?: string
   }

   Inquiry Object:
   {
     id:      number,
     name:    string,
     email:   string,
     message: string,
     date:    string,
     read:    boolean
   }

   ══════════════════════════════════════════════════
   FOR PRODUCTION DEPLOYMENT:
   Replace localStorage calls with:

   Option A – PHP + MySQL:
     POST /api/bookings        → INSERT INTO bookings
     GET  /api/bookings        → SELECT * FROM bookings
     PUT  /api/bookings/:id    → UPDATE bookings SET status
     POST /api/inquiries       → INSERT INTO inquiries

   Option B – Firebase Firestore:
     db.collection('bookings').add(booking)
     db.collection('bookings').get()

   Option C – Supabase (PostgreSQL):
     supabase.from('bookings').insert(booking)
     supabase.from('bookings').select('*')

   DB Password (reference): Angelgrace050422
   ══════════════════════════════════════════════════
*/
