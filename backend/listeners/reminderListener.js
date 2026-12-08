const appointmentEvents = require('../events/appointmentEvents');

/**
 * Simulates asynchronous SMS reminder processing when an appointment is booked.
 * All errors are caught so background reminder failures never crash the server.
 */
const handleAppointmentBooked = (payload) => {
  try {
    const startTimestamp = new Date().toISOString();
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    const formattedDate =
      date instanceof Date ? date.toISOString().slice(0, 10) : date;

    console.log(
      `[REMINDER] start | timestamp=${startTimestamp} | appointmentNo=${appointmentNo} | doctor=${doctorName} | date=${formattedDate} | timeSlot=${timeSlot}`
    );

    setTimeout(() => {
      try {
        const doneTimestamp = new Date().toISOString();
        console.log(
          `[REMINDER] done | timestamp=${doneTimestamp} | appointmentNo=${appointmentNo}`
        );
      } catch (innerError) {
        console.error(
          `[REMINDER] error during completion: ${innerError.message}`
        );
      }
    }, 2000);
  } catch (error) {
    console.error(`[REMINDER] error: ${error.message}`);
  }
};

if (appointmentEvents.listenerCount('appointment-booked') === 0) {
  appointmentEvents.on('appointment-booked', handleAppointmentBooked);
}

module.exports = handleAppointmentBooked;
