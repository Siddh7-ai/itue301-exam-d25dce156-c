const EventEmitter = require('events');

class AppointmentEvents extends EventEmitter {}

/**
 * Shared event bus for appointment lifecycle events (e.g., "appointment-booked").
 */
module.exports = new AppointmentEvents();
