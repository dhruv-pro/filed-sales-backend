const User = require("../models/User");
const Customer = require("../models/Customer");
const Visit = require("../models/Visit");
const Order = require("../models/Order");
const Attendance = require("../models/Attendance");

const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date();
  end.setHours(23, 59, 59, 999);

  return { start, end };
};

exports.getSummary = async (req, res) => {
  try {
    const [totalEmployees, totalCustomers, totalVisits, totalOrders] =
      await Promise.all([
        User.countDocuments({
          role: "employee",
          isActive: true,
        }),
        Customer.countDocuments({
          isActive: true,
        }),
        Visit.countDocuments(),
        Order.countDocuments(),
      ]);

    const revenueResult = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: "$totalAmount",
          },
        },
      },
    ]);

    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    res.status(200).json({
      success: true,
      data: {
        totalEmployees,
        totalCustomers,
        totalVisits,
        totalOrders,
        totalRevenue,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getAttendanceStats = async (req, res) => {
  try {
    const { start, end } = getTodayRange();

    const presentToday = await Attendance.countDocuments({
      attendanceDate: { $gte: start, $lte: end },
    });

    const totalEmployees = await User.countDocuments({
      role: "employee",
      isActive: true,
    });

    const absentToday = totalEmployees - presentToday;

    res.status(200).json({
      success: true,
      data: {
        presentToday,
        absentToday,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getTopSales = async (req, res) => {
  try {
    const result = await Order.aggregate([
      {
        $group: {
          _id: "$employee",
          totalSales: {
            $sum: "$totalAmount",
          },
          totalOrders: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          totalSales: -1,
        },
      },
      {
        $limit: 10,
      },
    ]);

    await User.populate(result, {
      path: "_id",
      select: "firstName lastName email",
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getRecentOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("customer", "customerName")
      .populate("employee", "firstName lastName")
      .sort({
        createdAt: -1,
      })
      .limit(10);

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getDashboard = async (req, res) => {
  try {
    const { start, end } = getTodayRange();
    const attendancePage = Math.max(parseInt(req.query.attendancePage, 10) || 1, 1);
    const attendanceLimit = Math.min(
      Math.max(parseInt(req.query.attendanceLimit, 10) || 5, 1),
      100,
    );

    const [
      totalEmployees,
      totalCustomers,
      totalVisits,
      totalOrders,
      recentOrders,
      employees,
      attendanceRecords,
      topSales,
    ] = await Promise.all([
      User.countDocuments({
        role: "employee",
        isActive: true,
      }),

      Customer.countDocuments({
        isActive: true,
      }),

      Visit.countDocuments(),

      Order.countDocuments(),

      Order.find()
        .populate("customer", "customerName")
        .populate("employee", "firstName lastName")
        .sort({ createdAt: -1 })
        .limit(10),

      User.find({
        role: "employee",
        isActive: true,
      }).select("firstName lastName email"),

      Attendance.find({
        attendanceDate: { $gte: start, $lte: end },
      })
        .populate("user", "firstName lastName email")
        .sort({ clockInTime: -1 }),

      Order.aggregate([
        {
          $group: {
            _id: "$employee",
            totalSales: {
              $sum: "$totalAmount",
            },
            totalOrders: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            totalSales: -1,
          },
        },
        {
          $limit: 5,
        },
      ]),
    ]);

    const revenue = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: "$totalAmount",
          },
        },
      },
    ]);

    const totalRevenue = revenue[0]?.totalRevenue || 0;

    const presentUserIds = new Set(
      attendanceRecords
        .filter((record) => record.user)
        .map((record) => record.user._id.toString()),
    );

    const presentToday = presentUserIds.size;
    const absentToday = totalEmployees - presentToday;
    const absentEmployees = employees.filter(
      (employee) => !presentUserIds.has(employee._id.toString()),
    );
    const attendanceRows = [
      ...attendanceRecords.map((record) => ({
        type: "present",
        record,
      })),
      ...absentEmployees.map((employee) => ({
        type: "absent",
        employee,
      })),
    ];
    const attendanceTotal = attendanceRows.length;
    const attendanceTotalPages = Math.max(
      Math.ceil(attendanceTotal / attendanceLimit),
      1,
    );
    const attendanceSkip = (attendancePage - 1) * attendanceLimit;
    const paginatedAttendanceRows = attendanceRows.slice(
      attendanceSkip,
      attendanceSkip + attendanceLimit,
    );

    await User.populate(topSales, {
      path: "_id",
      select: "firstName lastName email",
    });

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalEmployees,
          totalCustomers,
          totalVisits,
          totalOrders,
          totalRevenue,
        },

        attendance: {
          presentToday,
          absentToday,
          rows: paginatedAttendanceRows,
          records: paginatedAttendanceRows
            .filter((row) => row.type === "present")
            .map((row) => row.record),
          absentEmployees: paginatedAttendanceRows
            .filter((row) => row.type === "absent")
            .map((row) => row.employee),
          pagination: {
            page: attendancePage,
            limit: attendanceLimit,
            total: attendanceTotal,
            totalPages: attendanceTotalPages,
          },
        },

        topSales,

        recentOrders,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
