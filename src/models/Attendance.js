const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    attendanceDate: {
      type: Date,
      required: true,
    },

    clockInTime: Date,
    clockOutTime: Date,

    breaks: [
      {
        breakStart: Date,
        breakEnd: Date,
      },
    ],

    totalBreakMinutes: {
      type: Number,
      default: 0,
    },

    workingHours: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["NOT_STARTED", "WORKING", "ON_BREAK", "COMPLETED"],
      default: "NOT_STARTED",
    },

    clockInLocation: {
      latitude: Number,
      longitude: Number,
      address: String,
    },

    clockOutLocation: {
      latitude: Number,
      longitude: Number,
      address: String,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Attendance", attendanceSchema);
