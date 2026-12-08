const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const appointmentEvents = require('../events/appointmentEvents');

const ALLOWED_STATUSES = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const NEXT_STATUS_MAP = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

function normalizeAppointmentDate(dateValue) {
  if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateValue.trim())) {
    const datePart = dateValue.trim().slice(0, 10);
    return new Date(`${datePart}T00:00:00.000Z`);
  }
  const parsed = new Date(dateValue);
  const isoDate = parsed.toISOString().slice(0, 10);
  return new Date(`${isoDate}T00:00:00.000Z`);
}

function generateAppointmentNo() {
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  return `MS-${Date.now()}-${randomSuffix}`;
}

/**
 * Books a new appointment for the authenticated patient.
 * POST /api/v1/appointments
 */
const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;
    const patientId = req.user.id;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor does not exist.',
      });
    }

    if (!doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor is currently unavailable for appointments.',
      });
    }

    const normalizedDate = normalizeAppointmentDate(date);

    const existingBooking = await Appointment.findOne({
      doctorId,
      date: normalizedDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked for the selected doctor.',
      });
    }

    const calculatedFee =
      visitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId,
      doctorId,
      date: normalizedDate,
      timeSlot,
      visitType,
      fee: calculatedFee,
      status: 'booked',
    });

    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({
      success: true,
      appointmentNo: appointment.appointmentNo,
      appointment,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Fetches all appointments belonging to the authenticated patient.
 * GET /api/v1/appointments/my
 */
const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization consultationFee isAvailable')
      .sort({ date: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Cancels an appointment owned by the authenticated patient.
 * PATCH /api/v1/appointments/:id/cancel
 */
const cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID.',
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointments.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status "${appointment.status}".`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    return next(error);
  }
};

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Fetches all appointments assigned to the logged-in doctor.
 * GET /api/v1/appointments/doctor
 */
const getDoctorAppointments = async (req, res, next) => {
  try {
    const doctorUser = await User.findById(req.user.id).select('name email role');
    if (!doctorUser) {
      return res.status(404).json({
        success: false,
        message: 'Doctor user account not found.',
      });
    }

    const doctorProfile = await Doctor.findOne({
      name: {
        $regex: new RegExp(`^${escapeRegex(doctorUser.name.trim())}$`, 'i'),
      },
    }).select('name specialization consultationFee isAvailable');

    if (!doctorProfile) {
      return res.status(200).json({
        success: true,
        count: 0,
        doctor: null,
        appointments: [],
        message: `No matching doctor profile found for "${doctorUser.name}".`,
      });
    }

    const appointments = await Appointment.find({ doctorId: doctorProfile._id })
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization consultationFee isAvailable')
      .sort({ date: -1, timeSlot: 1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      doctor: doctorProfile,
      appointments,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Updates an appointment status (doctor-only).
 * PATCH /api/v1/appointments/:id/status
 */
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID.',
      });
    }

    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `status must be one of: ${ALLOWED_STATUSES.join(', ')}.`,
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const expectedNextStatus = NEXT_STATUS_MAP[appointment.status];
    if (!expectedNextStatus || status !== expectedNextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${appointment.status}" to "${status}".`,
      });
    }

    appointment.status = status;
    await appointment.save();

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  getDoctorAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
