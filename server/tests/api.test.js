
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../index");

const User = require("../models/User");

describe("Student Portal API", () => {
   let professorToken;
let studentToken;
let adminToken;
let studentId;
let professorId;
let adminId;

  const uniqueId = Date.now();

  // Test 1: Health API
  test("GET /api/health should return 200", async () => {
    const response = await request(app).get("/api/health");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.database).toBe("Connected");
  });

  // Test 2: Student registration
  test("POST /api/auth/register should register a student", async () => {
    const uniqueEmail = `student${uniqueId}@example.com`;

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Automated Test Student",
        email: uniqueEmail,
        password: "TestStudent123",
        role: "student",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.user.email).toBe(uniqueEmail);
  });

  // Test 3: Student login
  test("POST /api/auth/login should log in a student", async () => {
    const uniqueEmail = `login${uniqueId}@example.com`;

    await request(app)
      .post("/api/auth/register")
      .send({
        name: "Login Test Student",
        email: uniqueEmail,
        password: "TestStudent123",
        role: "student",
      });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: uniqueEmail,
        password: "TestStudent123",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
  });

  // Prepare professor, student and admin accounts for tests
beforeAll(async () => {
  // Connect to MongoDB
  const connectDB = require("../config/db");
  await connectDB();

  const jwt = require("jsonwebtoken");

  // Create professor directly in the database
  const professor = await User.create({
    name: "Test Professor",
    email: `professor${uniqueId}@example.com`,
    password: "Professor123",
    role: "professor",
  });

  // Create student directly in the database
  const student = await User.create({
    name: "Course Test Student",
    email: `courseStudent${uniqueId}@example.com`,
    password: "Student123",
    role: "student",
  });

  // Create admin directly in the database
  const admin = await User.create({
    name: "Test Admin",
    email: `admin${uniqueId}@example.com`,
    password: "Admin123",
    role: "admin",
  });

  // Store user IDs
  professorId = professor._id.toString();
  studentId = student._id.toString();
  adminId = admin._id.toString();

  // Generate authentication tokens
  professorToken = jwt.sign(
    { id: professor._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  studentToken = jwt.sign(
    { id: student._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  adminToken = jwt.sign(
    { id: admin._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
});


  // Test 4: Fetch all courses
  test("GET /api/courses should fetch all courses", async () => {
    const response = await request(app).get("/api/courses");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.courses)).toBe(true);
  });

  // Test 5: Professor creates a course
  test("Professor should be able to create a course", async () => {
    const response = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${professorToken}`)
      .send({
        title: "Full Stack Development",
        code: `FSD${uniqueId}`,
        description: "Learn full stack web development",
        credits: 4,
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.course.title).toBe("Full Stack Development");
  });

  // Test 6: Student cannot create a course
  test("Student should not be able to create a course", async () => {
    const response = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        title: "Java Programming",
        code: `JAVA${uniqueId}`,
        description: "Learn Java programming",
        credits: 3,
      });

    expect(response.statusCode).toBe(403);
  });

  // Test 7: Fetch course by ID
test("GET /api/courses/:id should fetch a course", async () => {
  const createResponse = await request(app)
    .post("/api/courses")
    .set("Authorization", `Bearer ${professorToken}`)
    .send({
      title: "React Development",
      code: `REACT${uniqueId}`,
      description: "Learn React",
      credits: 3,
    });

  const courseId = createResponse.body.course._id;

  const response = await request(app)
    .get(`/api/courses/${courseId}`);

  expect(response.statusCode).toBe(200);
  expect(response.body.success).toBe(true);
  expect(response.body.course.title).toBe("React Development");
});

// Test 8: Invalid course ID
test("GET /api/courses/:id should handle invalid ID", async () => {
  const response = await request(app)
    .get("/api/courses/invalid-id");

  expect(response.statusCode).toBe(500);
  expect(response.body.success).toBe(false);
});

// Test 9: Non-existing course
test("GET /api/courses/:id should return 404 for missing course", async () => {
  const fakeId = new mongoose.Types.ObjectId();

  const response = await request(app)
    .get(`/api/courses/${fakeId}`);

  expect(response.statusCode).toBe(404);
  expect(response.body.success).toBe(false);
});


  // STEP 9: ENROLLMENT API TESTS

  // Test 10: Student can enroll in a course
  test("Student should be able to enroll in a course", async () => {
    // Create a course first
    const courseResponse = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${professorToken}`)
      .send({
        title: "Database Management",
        code: `DBMS${uniqueId}`,
        description: "Learn database management",
        credits: 4,
      });

    expect(courseResponse.statusCode).toBe(201);

    const courseId = courseResponse.body.course._id;

    // Student enrolls in the course
    const response = await request(app)
      .post("/api/enrollments")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        courseId,
        semester: "Fall 2026",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.enrollment.status).toBe("pending");
  });

  // Test 11: Student can view their enrollments
  test("Student should be able to view their enrollments", async () => {
    const response = await request(app)
      .get("/api/enrollments/my")
      .set("Authorization", `Bearer ${studentToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.enrollments)).toBe(true);
    expect(response.body.enrollments.length).toBeGreaterThan(0);
  });

 // Test 12: Prevent duplicate enrollment
  test("Student should not enroll in the same course twice", async () => {
    // Create another course
    const courseResponse = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${professorToken}`)
      .send({
        title: "Java Programming",
        code: `JAVA${uniqueId}`,
        description: "Learn Java",
        credits: 3,
      });

    const courseId = courseResponse.body.course._id;

    const enrollmentData = {
      courseId,
      semester: "Fall 2026",
    };

    // First enrollment
    const firstResponse = await request(app)
      .post("/api/enrollments")
      .set("Authorization", `Bearer ${studentToken}`)
      .send(enrollmentData);

    expect(firstResponse.statusCode).toBe(201);

    // Duplicate enrollment
    const secondResponse = await request(app)
      .post("/api/enrollments")
      .set("Authorization", `Bearer ${studentToken}`)
      .send(enrollmentData);

    expect(secondResponse.statusCode).toBe(409);
    expect(secondResponse.body.success).toBe(false);
  });


  // Test 13: Professor can approve enrollment
  test("Professor should be able to approve enrollment", async () => {
    // Create a course
    const courseResponse = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${professorToken}`)
      .send({
        title: "Approved Course",
        code: `APPROVE${uniqueId}`,
        description: "Course approval test",
        credits: 3,
      });

    const courseId = courseResponse.body.course._id;

    // Student enrolls
    const enrollmentResponse = await request(app)
      .post("/api/enrollments")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        courseId,
        semester: "Spring 2027",
      });

    const enrollmentId = enrollmentResponse.body.enrollment._id;

    // Professor approves
    const response = await request(app)
      .patch(`/api/enrollments/${enrollmentId}/status`)
      .set("Authorization", `Bearer ${professorToken}`)
      .send({
        status: "approved",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.enrollment.status).toBe("approved");
  });

  // Test 14: Professor can reject enrollment
  test("Professor should be able to reject enrollment", async () => {
    const courseResponse = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${professorToken}`)
      .send({
        title: "Rejected Course",
        code: `REJECT${uniqueId}`,
        description: "Course rejection test",
        credits: 3,
      });

    const courseId = courseResponse.body.course._id;

    const enrollmentResponse = await request(app)
      .post("/api/enrollments")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        courseId,
        semester: "Spring 2027",
      });

    const enrollmentId = enrollmentResponse.body.enrollment._id;

    const response = await request(app)
      .patch(`/api/enrollments/${enrollmentId}/status`)
      .set("Authorization", `Bearer ${professorToken}`)
      .send({
        status: "rejected",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.enrollment.status).toBe("rejected");
  });

  // Test 15: Student cannot approve enrollment
  test("Student should not be able to approve enrollment", async () => {
    const response = await request(app)
      .patch(`/api/enrollments/${new mongoose.Types.ObjectId()}/status`)
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        status: "approved",
      });

    expect(response.statusCode).toBe(403);
  });

  // Test 16: Professor cannot manage another professor's course
  test("Professor should not manage another professor's enrollment", async () => {
   // Create another professor directly in the database
const otherProfessor = await User.create({
  name: "Another Professor",
  email: `otherProfessor${uniqueId}@example.com`,
  password: "Professor123",
  role: "professor",
});

// Generate professor token
const jwt = require("jsonwebtoken");

const otherToken = jwt.sign(
  { id: otherProfessor._id },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);

    // Create a course using the other professor
    const courseResponse = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${otherToken}`)
      .send({
        title: "Other Professor Course",
        code: `OTHER${uniqueId}`,
        description: "Another professor's course",
        credits: 3,
      });

    const courseId = courseResponse.body.course._id;

    // Student enrolls in that course
    const enrollmentResponse = await request(app)
      .post("/api/enrollments")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        courseId,
        semester: "Spring 2027",
      });

    const enrollmentId = enrollmentResponse.body.enrollment._id;

    // Original professor attempts to approve
    const response = await request(app)
      .patch(`/api/enrollments/${enrollmentId}/status`)
      .set("Authorization", `Bearer ${professorToken}`)
      .send({
        status: "approved",
      });

    expect(response.statusCode).toBe(403);
    expect(response.body.success).toBe(false);
  });


  // Test 17: Professor can assign a grade
  test("Professor should be able to assign a grade", async () => {
    const courseResponse = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${professorToken}`)
      .send({
        title: "Grade Test Course",
        code: `GRADE${uniqueId}`,
        description: "Course for grade testing",
        credits: 3,
      });

    const courseId = courseResponse.body.course._id;

    const response = await request(app)
      .post("/api/grades")
      .set("Authorization", `Bearer ${professorToken}`)
      .send({
        studentId,
        courseId,
        marks: 92,
        grade: "A",
        remarks: "Excellent performance",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.grade.marks).toBe(92);
  });

  // Test 18: Student can view their grades
  test("Student should be able to view their grades", async () => {
    const courseResponse = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${professorToken}`)
      .send({
        title: "Student Grade Course",
        code: `STUGRADE${uniqueId}`,
        description: "Student grade viewing test",
        credits: 3,
      });

    const courseId = courseResponse.body.course._id;

    await request(app)
      .post("/api/grades")
      .set("Authorization", `Bearer ${professorToken}`)
      .send({
        studentId,
        courseId,
        marks: 85,
        grade: "A",
        remarks: "Good performance",
      });

    const response = await request(app)
      .get("/api/grades/my")
      .set("Authorization", `Bearer ${studentToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.grades.length).toBeGreaterThan(0);
  });

  // Test 19: Student cannot assign grades
  test("Student should not be able to assign grades", async () => {
    const response = await request(app)
      .post("/api/grades")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        studentId,
        courseId: new mongoose.Types.ObjectId(),
        marks: 90,
        grade: "A",
      });

    expect(response.statusCode).toBe(403);
  });

  // Test 20: Professor cannot assign grades to another professor's course
  test("Professor should not assign grades to another professor's course", async () => {
   // Create another professor directly in the database
const otherProfessor = await User.create({
  name: "Grade Test Professor",
  email: `gradeProfessor${uniqueId}@example.com`,
  password: "Professor123",
  role: "professor",
});

// Generate professor token
const jwt = require("jsonwebtoken");

const otherToken = jwt.sign(
  { id: otherProfessor._id },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);

    const courseResponse = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${otherToken}`)
      .send({
        title: "Other Professor Grade Course",
        code: `OTHERGRADE${uniqueId}`,
        description: "Another professor's course",
        credits: 3,
      });

    const courseId = courseResponse.body.course._id;

    const response = await request(app)
      .post("/api/grades")
      .set("Authorization", `Bearer ${professorToken}`)
      .send({
        studentId,
        courseId,
        marks: 88,
        grade: "A",
      });


    expect(response.statusCode).toBe(403);
    expect(response.body.success).toBe(false);
  });


  // Test 21: Student can send a message
  test("Student should be able to send a message", async () => {
    const response = await request(app)
      .post("/api/messages")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        receiverId: professorId,
        content: "Hello Professor, I have a question.",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.content).toBe(
      "Hello Professor, I have a question."
    );
  });

  // Test 22: Professor can send a message
  test("Professor should be able to send a message", async () => {
    const response = await request(app)
      .post("/api/messages")
      .set("Authorization", `Bearer ${professorToken}`)
      .send({
        receiverId: studentId,
        content: "Hello Student, how can I help you?",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
  });

  // Test 23: Student can view messages
  test("Student should be able to view messages", async () => {
    const response = await request(app)
      .get("/api/messages")
      .set("Authorization", `Bearer ${studentToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBeGreaterThan(0);
  });

  // Test 24: Unauthenticated user cannot send messages
  test("Unauthenticated user should not be able to send messages", async () => {
    const response = await request(app)
      .post("/api/messages")
      .send({
        receiverId: studentId,
        content: "Unauthorized message",
      });

    expect(response.statusCode).toBe(401);
  });


  // Test 25: Admin can create a notification
  test("Admin should be able to create a notification", async () => {
    const response = await request(app)
      .post("/api/notifications")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        userId: studentId,
        title: "Welcome",
        message: "Welcome to the Student Portal!",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.notification.title).toBe("Welcome");
  });

  // Test 26: Student can view their notifications
  test("Student should be able to view their notifications", async () => {
    const response = await request(app)
      .get("/api/notifications/my")
      .set("Authorization", `Bearer ${studentToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBeGreaterThan(0);
  });

  // Test 27: Student can mark a notification as read
  test("Student should be able to mark a notification as read", async () => {
    const createResponse = await request(app)
      .post("/api/notifications")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        userId: studentId,
        title: "Course Update",
        message: "Your course information has been updated.",
      });

    const notificationId = createResponse.body.notification._id;

    const response = await request(app)
      .patch(`/api/notifications/${notificationId}/read`)
      .set("Authorization", `Bearer ${studentToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.notification.read).toBe(true);
  });

  // Test 28: Student cannot create notifications
  test("Student should not be able to create notifications", async () => {
    const response = await request(app)
      .post("/api/notifications")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        userId: studentId,
        title: "Unauthorized",
        message: "This should not be allowed.",
      });

    expect(response.statusCode).toBe(403);
  });

  // Close database connection
  afterAll(async () => {
    await mongoose.connection.close();
  });
});
