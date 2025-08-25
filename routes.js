
import { Router } from 'express';
import { checkJwt } from '../middleware/authMiddleware.js'; // Assuming you put the converted code here
import teacherController from '../controllers/teacherController.js';

const router = Router();

// This route will only be accessible if the user is authenticated
router.get('/profile', checkJwt, teacherController.getProfile);

export default router;
