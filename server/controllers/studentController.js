
const User = require("../models/User");

// Get all registered students
const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "student" })
      .select("name email")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getAllStudents,
};
