const Attendance = require("../models/Attendance");
const { OFFICE_LOCATION } = require("../config/attendance.config");

const getDistanceInMeters = (lat1, lon1, lat2, lon2) => {
  const toRad = (value) => (value * Math.PI) / 180;

  const R = 6371000; // meters

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

// GET TODAY RANGE
const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date();
  end.setHours(23, 59, 59, 999);

  return { start, end };
};

// CHECK-IN
exports.checkIn = async (req, res) => {
  try {
    const { start, end } = getTodayRange();

    const existingAttendance = await Attendance.findOne({
      user: req.user._id,
      attendanceDate: { $gte: start, $lte: end },
    });

    if (existingAttendance) {
      if (existingAttendance.clockInTime && !existingAttendance.clockOutTime) {
        return res.status(400).json({
          success: false,
          message: "Already checked in today",
        });
      }

      if (existingAttendance.clockOutTime) {
        return res.status(400).json({
          success: false,
          message: "Already completed attendance for today",
        });
      }
    }
    const { latitude, longitude, address } = req.body.location || {};

    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return res.status(400).json({
        success: false,
        message: "Valid latitude and longitude are required",
      });
    }

    // ❗ GEO-FENCE CHECK START
    const distance = getDistanceInMeters(
      latitude,
      longitude,
      OFFICE_LOCATION.latitude,
      OFFICE_LOCATION.longitude,
    );

    if (distance > OFFICE_LOCATION.radius) {
      return res.status(400).json({
        success: false,
        message: "You are outside allowed check-in area",
      });
    }
    // ❗ GEO-FENCE CHECK END

    const attendance = await Attendance.create({
      user: req.user._id,
      attendanceDate: new Date(),
      clockInTime: new Date(),
      status: "WORKING",
      clockInLocation: { latitude, longitude, address },
    });

    res.status(201).json({
      success: true,
      message: "Check-in successful",
      data: attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CHECK-OUT
exports.checkOut = async (req, res) => {
  try {
    const { start, end } = getTodayRange();

    const attendance = await Attendance.findOne({
      user: req.user._id,
      attendanceDate: { $gte: start, $lte: end },
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Check-in not found",
      });
    }

    if (attendance.clockOutTime) {
      return res.status(400).json({
        success: false,
        message: "Already checked out",
      });
    }

    // ✅ FIX: safe destructuring
    const location = req.body.location || {};
    const { latitude, longitude, address } = location;

    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return res.status(400).json({
        success: false,
        message: "Valid latitude and longitude are required",
      });
    }

    const clockOutTime = new Date();

    attendance.clockOutTime = clockOutTime;
    attendance.status = "COMPLETED";

    attendance.clockOutLocation = {
      latitude,
      longitude,
      address,
    };

    const checkInTime = new Date(attendance.clockInTime);

    const totalMinutes =
      (clockOutTime.getTime() - checkInTime.getTime()) / (1000 * 60);

    let breakMinutes = 0;

    if (Array.isArray(attendance.breaks)) {
      attendance.breaks.forEach((b) => {
        if (b.breakStart && b.breakEnd) {
          breakMinutes +=
            (new Date(b.breakEnd).getTime() -
              new Date(b.breakStart).getTime()) /
            (1000 * 60);
        }
      });
    }

    const workingHours = (totalMinutes - breakMinutes) / 60;

    attendance.totalBreakMinutes = breakMinutes;
    attendance.workingHours = isNaN(workingHours)
      ? 0
      : Number(workingHours.toFixed(2));

    await attendance.save();

    return res.status(200).json({
      success: true,
      message: "Check-out successful",
      data: attendance,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET MY ATTENDANCE
exports.getMyAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find({
      user: req.user._id,
    }).sort({ attendanceDate: -1 });

    res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.startBreak = async (req, res) => {
  try {
    const { start, end } = getTodayRange();

    const attendance = await Attendance.findOne({
      user: req.user._id,
      attendanceDate: { $gte: start, $lte: end },
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Please check in first",
      });
    }

    if (!attendance.clockInTime) {
      return res.status(400).json({
        success: false,
        message: "You must check in first",
      });
    }

    if (attendance.clockOutTime) {
      return res.status(400).json({
        success: false,
        message: "Cannot start break after check-out",
      });
    }

    const activeBreak = attendance.breaks.find(
      (b) => b.breakStart && !b.breakEnd,
    );

    if (activeBreak) {
      return res.status(400).json({
        success: false,
        message: "Break already running",
      });
    }

    attendance.status = "ON_BREAK";

    attendance.breaks.push({
      breakStart: new Date(),
    });

    await attendance.save();

    return res.json({
      success: true,
      message: "Break started",
      data: attendance,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.endBreak = async (req, res) => {
  try {
    const { start, end } = getTodayRange();

    const attendance = await Attendance.findOne({
      user: req.user._id,
      attendanceDate: { $gte: start, $lte: end },
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance not found",
      });
    }

    if (attendance.clockOutTime) {
      return res.status(400).json({
        success: false,
        message: "Cannot end break after check-out",
      });
    }

    const activeBreak = attendance.breaks.find(
      (b) => b.breakStart && !b.breakEnd,
    );

    if (!activeBreak) {
      return res.status(400).json({
        success: false,
        message: "No active break found",
      });
    }

    activeBreak.breakEnd = new Date();
    attendance.status = "WORKING";

    await attendance.save();

    return res.json({
      success: true,
      message: "Break ended",
      data: attendance,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
exports.getTodayAttendance = async (req, res) => {
  try {
    const { start, end } = getTodayRange();

    const attendance = await Attendance.findOne({
      user: req.user._id,
      attendanceDate: { $gte: start, $lte: end },
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "No attendance found",
      });
    }

    const now = new Date();

    // LOGIN TIME (SECONDS)
    let loginSeconds = 0;

    if (attendance.clockInTime) {
      const endTime = attendance.clockOutTime || now;

      loginSeconds = Math.floor(
        (endTime.getTime() - new Date(attendance.clockInTime).getTime()) / 1000,
      );
    }

    // TOTAL BREAK (SECONDS)
    let totalBreakSeconds = 0;

    attendance.breaks?.forEach((b) => {
      if (b.breakStart && b.breakEnd) {
        totalBreakSeconds +=
          (new Date(b.breakEnd).getTime() - new Date(b.breakStart).getTime()) /
          1000;
      }
    });

    // ACTIVE BREAK (SECONDS)
    const activeBreak = attendance.breaks?.find(
      (b) => b.breakStart && !b.breakEnd,
    );

    let currentBreakSeconds = 0;

    if (activeBreak) {
      currentBreakSeconds = Math.floor(
        (now.getTime() - new Date(activeBreak.breakStart).getTime()) / 1000,
      );
    }

    return res.json({
      success: true,
      data: {
        attendance,
        loginSeconds,
        totalBreakSeconds,
        currentBreakSeconds,
        isBreakRunning: !!activeBreak,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
