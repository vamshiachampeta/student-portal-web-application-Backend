
const Course = require("../models/Course");

// Get all courses
const getCourses = async (req, res) => {
  try {
    const courses = await Course.find()
      .populate("professor", "name email");

    res.status(200).json({
      success: true,
      courses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get one course by ID
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("professor", "name email");

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    res.status(200).json({
      success: true,
      course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create a course
const createCourse = async (req, res) => {
  try {
    const { title, code, description, credits } = req.body;

    if (
  !title ||
  !code ||
  credits === undefined ||
  credits === null ||
  credits === ""
) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required course details",
      });
    }

    const existingCourse = await Course.findOne({ code });

    if (existingCourse) {
      return res.status(409).json({
        success: false,
        message: "Course code already exists",
      });
    }

    const course = await Course.create({
      title,
      code,
      description,
      credits,
      professor: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Course created successfully",
      course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
};
