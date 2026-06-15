const mongoose = require("mongoose");

const visitSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    selfiePhoto: {
      type: String,
      default: null,
    },

    selfieUploadedAt: {
      type: Date,
      default: null,
    },

    visitPhotos: [
      {
        imageUrl: {
          type: String,
        },

        caption: {
          type: String,
          default: "",
        },

        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    visitDate: {
      type: Date,
      default: Date.now,
    },

    checkInTime: {
      type: Date,
      required: true,
    },

    checkOutTime: {
      type: Date,
      default: null,
    },

    location: {
      latitude: Number,
      longitude: Number,
      address: String,
    },

    notes: {
      type: String,
      trim: true,
    },

    visitStatus: {
      type: String,
      enum: ["planned", "in-progress", "completed", "cancelled"],
      default: "in-progress",
    },

    orderCreated: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Visit", visitSchema);
