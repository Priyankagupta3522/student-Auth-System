import jwt from 'jsonwebtoken';
import StudentModel from '../model/Student.js';

const checkStudentAuth = async (req, res, next) => {
  let token;
  const { authorization } = req.headers;

  if (authorization && authorization.startsWith('Bearer')) {
    try {
      token = authorization.split(' ')[1];
    
//verify token
      const { studentId } = jwt.verify(token, process.env.JWT_SECRET_KEY);

      req.student = await StudentModel.findById(studentId).select('-password');
      console.log(req.studentId);

      next();
    } catch (error) {
      return res.status(401).json({ status: 'failed', message: 'Unauthorized Student' });
    }
  }

  if (!token) {
    return res.status(401).json({ status: 'failed', message: 'Unauthorized Student, no Token' });
  }
};

export default checkStudentAuth;
