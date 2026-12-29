
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

// Register student for a course
const enrollStudent = async (req, res) => {
  try {
    const { courseId, semester } = req.body;

    if (!courseId || !semester) {
      return res.status(400).json({
        success: false,
        message: "Please provide course ID and semester",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const existingEnrollment = await Enrollment.findOne({
      student: req.user._id,
      course: courseId,
      semester,
    });

    if (existingEnrollment) {
      return res.status(409).json({
        success: false,
        message: "Already enrolled in this course",
      });
    }

    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: courseId,
      semester,
    });

    return res.status(201).json({
      success: true,
      message: "Enrollment request submitted",
      enrollment,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get logged-in student's enrollments
const getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({
      student: req.user._id,
    }).populate("course");

    return res.status(200).json({
      success: true,
      count: enrollments.length,
      enrollments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Approve or reject an enrollment request
const updateEnrollmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected",
      });
    }

    const enrollment = await Enrollment.findById(req.params.id)
      .populate("course");

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    // Admins can update any enrollment.
    // Professors can update enrollments only for their own courses.
    if (
      req.user.role === "professor" &&
      enrollment.course.professor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only manage enrollments for your own courses",
      });
    }

    if (enrollment.status !== "pending") {
      return res.status(409).json({
        success: false,
        message: "This enrollment has already been processed",
      });
    }

    enrollment.status = status;
    await enrollment.save();

    return res.status(200).json({
      success: true,
      message: `Enrollment ${status} successfully`,
      enrollment,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Get enrollment requests for professor or admin
const getAllEnrollments = async (req, res) => {
  try {
    let filter = {};

    // Professors can view only enrollments for their courses.
    if (req.user.role === "professor") {
      const courses = await Course.find({
        professor: req.user._id,
      }).select("_id");

      const courseIds = courses.map((course) => course._id);

      filter = {
        course: { $in: courseIds },
      };
    }

    const enrollments = await Enrollment.find(filter)
      .populate("student", "name email")
      .populate("course", "title code credits")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: enrollments.length,
      enrollments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  enrollStudent,
  getMyEnrollments,
  updateEnrollmentStatus,
  getAllEnrollments,
};