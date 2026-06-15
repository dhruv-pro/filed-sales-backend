const Attendance = require("../models/Attendance");
const Visit = require("../models/Visit");
const Order = require("../models/Order");
const User = require("../models/User");

exports.getAttendanceReport = async (req, res) => {
  try {
    const report = await Attendance.find()
      .populate("employee", "firstName lastName email")
      .sort({ attendanceDate: -1 });

    res.json({
      success: true,
      total: report.length,
      data: report,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getVisitReport = async (req, res) => {
  try {
    const visits = await Visit.find()
      .populate("employee", "firstName lastName")
      .populate("customer", "customerName")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      total: visits.length,
      data: visits,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getSalesReport = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("employee", "firstName lastName")
      .populate("customer", "customerName")
      .sort({ createdAt: -1 });

    const totalRevenue = orders.reduce(
      (sum, order) => sum + (order.totalAmount || 0),
      0,
    );

    res.json({
      success: true,
      totalOrders: orders.length,
      totalRevenue,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ ADD THIS (IMPORTANT)
exports.getEmployeePerformance = async (req, res) => {
  try {
    const performance = await Order.aggregate([
      {
        $group: {
          _id: "$employee",
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: "$totalAmount" },
        },
      },
    ]);

    await User.populate(performance, {
      path: "_id",
      select: "firstName lastName email",
    });

    res.json({
      success: true,
      data: performance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
