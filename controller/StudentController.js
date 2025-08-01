import StudentModel from "../model/Student.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import transporter from "../config/Emailconfig.js";
import mongoose from "mongoose";

class StudentController {
  // 📘 Registration
  static StudentRegistration = async (req, res) => {
    const {
      Name,
      RollNo,
      Email,
      Password,
      Password_confirmation,
      TermCondition,
    } = req.body;

    if (
      !Name ||
      !RollNo ||
      !Email ||
      !Password ||
      !Password_confirmation ||
      !TermCondition
    ) {
      return res
        .status(400)
        .json({ status: "failed", message: "All fields are required" });
    }

    try {
      const existingStudent = await StudentModel.findOne({ Email });
      if (existingStudent) {
        return res
          .status(409)
          .json({ status: "failed", message: "Email already exists" });
      }

      if (Password !== Password_confirmation) {
        return res
          .status(400)
          .json({ status: "failed", message: "Passwords do not match" });
      }

      const hashedPassword = await bcrypt.hash(Password, 10);
      const student = new StudentModel({
        Name,
        RollNo,
        Email,
        Password: hashedPassword,
        TermCondition,
      });
      await student.save();

      const token = jwt.sign(
        { studentId: student._id },
        process.env.JWT_SECRET_KEY,
        { expiresIn: "1d" }
      );

      return res
        .status(201)
        .json({ status: "success", message: "Registration successful", token });
    } catch (error) {
      console.error("Registration error:", error.message);
      return res
        .status(500)
        .json({ status: "failed", message: "Unable to register" });
    }
  };

  // 🔐 Login
  static StudentLogin = async (req, res) => {
   const { Email, Password } = req.body;
   
    if (!Email || !Password) {
      return res
        .status(400)
        .json({ status: "failed", message: "All fields are required" });
    }

    try {
      const student = await StudentModel.findOne({ Email });
      if (!student) {
        return res
          .status(404)
          .json({ status: "failed", message: "Not a registered student" });
      }

      const isMatch = await bcrypt.compare(Password, student.Password);
      if (!isMatch) {
        return res
          .status(401)
          .json({ status: "failed", message: "Invalid email or password" });
      }

      const token = jwt.sign(
        { studentId: student._id },
        process.env.JWT_SECRET_KEY,
        { expiresIn: "1d" }
      );

      return res
        .status(200)
        .json({ status: "success", message: "Login successful", token });
    } catch (error) {
      console.error("Login error:", error.message);
      return res
        .status(500)
        .json({ status: "failed", message: "Unable to login" });
    }
  };

  // 🔒 Change Password
  static changeStudentPassword = async (req, res) => {
    const { Password, Password_confirmation } = req.body;

    if (!Password || !Password_confirmation) {
      return res.status(400).json({
        status: "failed",
        message: "All fields are required",
      });
    }

    if (Password !== Password_confirmation) {
      return res.status(400).json({
        status: "failed",
        message: "Passwords do not match",
      });
    }

    try {
      const salt = await bcrypt.genSalt(10);
      const newhashedPassword = await bcrypt.hash(Password, salt);
      const studentId = req.student._id;

      await StudentModel.findByIdAndUpdate(studentId, {
        Password: newhashedPassword,
      });

      return res.status(200).json({
        status: "success",
        message: "Password changed successfully",
      });
    } catch (error) {
      console.error("Password change error:", error.message);
      return res.status(500).json({
        status: "failed",
        message: "Internal server error",
      });
    }
  };

  // 🧠 Logged-in Student Info
  static loggedStudent = async (req, res) => {
    return res.status(200).json({ student: req.student });
  };

  // 📧 Send Password Reset Email
  static sendStudentPasswordResetEmail = async (req, res) => {
    try {
      const { Email } = req.body;

      if (!Email) {
        return res.status(400).json({
          status: "failed",
          message: "Email field is required",
        });
      }

      const student = await StudentModel.findOne({ Email });
      if (!student) {
        return res.status(404).json({
          status: "failed",
          message: "No student found with that email",
        });
      }

      const secret = student._id + process.env.JWT_SECRET_KEY;
      const token = jwt.sign({ studentId: student._id }, secret, {
        expiresIn: "15min",
      });

      const baseUrl = process.env.FRONTEND_URL || "http://localhost:3000";
      const link = `${baseUrl}/Api/Student/Reset/${student._id}/${token}`;

      const info = await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: student.Email,
        subject: "Geekshop - Password Reset Link",
        html: `<p>Hello ${student.Name},</p><p>Click <a href="${link}">here</a> to reset your password. This link expires in 15 minutes.</p>`,
      });

      return res.status(200).json({
        status: "success",
        message: "Password reset email sent",
        info,
      });
    } catch (error) {
      console.error("Password reset email error:", error.message);
      return res
        .status(500)
        .json({ status: "failed", message: "Internal server error" });
    }
  };

  // 🔁 Password Reset Handler
  static studentPasswordReset = async (req, res) => {
    const { Password, Password_confirmation } = req.body;
    const { id, token } = req.params;

    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res
          .status(400)
          .json({ status: "failed", message: "Invalid student ID" });
      }

      const student = await StudentModel.findById(id);
      if (!student) {
        return res
          .status(404)
          .json({ status: "failed", message: "Student not found" });
      }

      const new_secret = student._id + process.env.JWT_SECRET_KEY;

      try {
        jwt.verify(token, new_secret);
      } catch (err) {
        return res
          .status(401)
          .json({ status: "failed", message: "Invalid or expired token" });
      }

      if (!Password || !Password_confirmation) {
        return res.status(400).json({
          status: "failed",
          message: "All fields are required",
        });
      }

      if (Password !== Password_confirmation) {
        return res.status(400).json({
          status: "failed",
          message: "Passwords do not match",
        });
      }

      const salt = await bcrypt.genSalt(10);
      const newhashedPassword = await bcrypt.hash(Password, salt);

      await StudentModel.findByIdAndUpdate(student._id, {
        Password: newhashedPassword,
      });

      return res.status(200).json({
        status: "success",
        message: "Password reset successfully",
      });
    } catch (error) {
      console.error("Password reset error:", error.message);
      return res
        .status(500)
        .json({ status: "failed", message: "Internal server error" });
    }
  };
}

export default StudentController;
