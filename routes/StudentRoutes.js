import express from 'express';
const router= express.Router();

import StudentController from '../controller/StudentController.js';
import checkStudentAuth from '../Middleware/Auth-Middleware.js'

//route level middleware to protect route
router.use('/changePassword',checkStudentAuth);
router.use('/loggedStudent',checkStudentAuth);

// public route
router.post('/register',StudentController.StudentRegistration);
router.post('/Login',StudentController.StudentLogin);
router.post('/send-Reset-Password-Email',StudentController.sendStudentPasswordResetEmail);
router.post('/reset-password/:id/:token',StudentController.studentPasswordReset)

//protected route
router.post('/changePassword',StudentController.changeStudentPassword);
router.get('/loggedStudent',StudentController.loggedStudent);

    

//private route

export default router;