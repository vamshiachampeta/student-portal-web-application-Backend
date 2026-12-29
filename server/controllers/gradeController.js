
const Grade = require("../models/Grade");
const User = require("../models/User");
const Course = require("../models/Course");

// Add grade to a student
const addGrade = async (req, res) => {
  try {
    const { studentId, courseId, marks, grade, remarks } = req.body;

    if (
      !studentId ||
      !courseId ||
      marks === undefined ||
      marks === null ||
      marks === "" ||
      !grade
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required grade details",
      });
    }

    if (
      !Number.isFinite(Number(marks)) ||
      Number(marks) < 0 ||
      Number(marks) > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Marks must be between 0 and 100",
      });
    }

    const student = await User.findOne({
      _id: studentId,
      role: "student",
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Professors can grade only their own courses.
    if (
      req.user.role === "professor" &&
      course.professor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only assign grades for your own courses",
      });
    }

    const newGrade = await Grade.create({
      student: studentId,
      course: courseId,
      marks: Number(marks),
      grade,
      remarks,
    });

    return res.status(201).json({
      success: true,
      message: "Grade added successfully",
      grade: newGrade,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get logged-in student's grades
const getMyGrades = async (req, res) => {
  try {
    const grades = await Grade.find({
      student: req.user._id,
    })
      .populate("course", "title code credits")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: grades.length,
      grades,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get grades for professor or admin
const getAllGrades = async (req, res) => {
  try {
    let filter = {};

    // Professors can view grades only for their own courses.
    if (req.user.role === "professor") {
      const courses = await Course.find({
        professor: req.user._id,
      }).select("_id");

      const courseIds = courses.map((course) => course._id);

      filter = {
        course: { $in: courseIds },
      };
    }

    const grades = await Grade.find(filter)
      .populate("student", "name email")
      .populate("course", "title code credits")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: grades.length,
      grades,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addGrade,
  getMyGrades,
  getAllGrades,
};