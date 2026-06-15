const Visit = require("../models/Visit");
const Customer = require("../models/Customer");

exports.createVisit = async (req, res) => {
  try {
    const customer = await Customer.findById(req.body.customer);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const visit = await Visit.create({
      employee: req.user._id,
      customer: req.body.customer,
      checkInTime: new Date(),
      location: req.body.location,
      notes: req.body.notes,
    });

    res.status(201).json({
      success: true,
      message: "Visit started",
      data: visit,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.completeVisit = async (req, res) => {
  try {
    const visit = await Visit.findById(req.params.id);

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    visit.checkOutTime = new Date();
    visit.visitStatus = "completed";

    await visit.save();

    res.status(200).json({
      success: true,
      message: "Visit completed successfully",
      data: visit,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getMyVisits = async (req, res) => {
  try {
    const visits = await Visit.find({
      employee: req.user._id,
    })
      .populate("customer", "customerName companyName")
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      success: true,
      data: visits,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.uploadVisitPhoto = async (req, res) => {
  try {
    const visit = await Visit.findById(req.params.id);

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Photo is required",
      });
    }

    visit.visitPhotos.push({
      imageUrl: req.file.filename,
      caption: req.body.caption || "",
    });

    await visit.save();

    res.status(200).json({
      success: true,
      message: "Photo uploaded successfully",
      data: visit.visitPhotos,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.uploadVisitSelfie = async (req, res) => {
  try {
    const visit = await Visit.findById(req.params.id);

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Selfie is required",
      });
    }
    if (visit.selfiePhoto) {
      return res.status(400).json({
        success: false,
        message: "Selfie already uploaded for this visit",
      });
    }
    visit.selfiePhoto = req.file.filename;
    visit.selfieUploadedAt = new Date();

    await visit.save();

    res.status(200).json({
      success: true,
      message: "Selfie uploaded successfully",
      data: {
        selfiePhoto: visit.selfiePhoto,
        selfieUploadedAt: visit.selfieUploadedAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getVisitById = async (req, res) => {
  try {
    const visit = await Visit.findById(req.params.id)
      .populate("employee", "firstName lastName email")
      .populate("customer", "customerName phone");

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    res.status(200).json({
      success: true,
      data: visit,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getAllVisits = async (req, res) => {
  try {
    const visits = await Visit.find()
      .populate("employee", "firstName lastName email")
      .populate("customer", "customerName")
      .sort({ createdAt: -1 });

    res.status(200).json({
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
