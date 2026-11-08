import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { validateData } from '../../../middlewares/validate.middleware.js';
import {
  registerSchema,
  loginSchema,
  googleAuthSchema,
  sendRegisterOTPSchema,
  verifyRegisterOTPSchema,
} from '../validators/auth.validation.js';
import { authLimiter } from '../../../middlewares/rateLimiter.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';

const router = Router();

router.post(
  '/send-register-otp',
  authLimiter,
  validateData(sendRegisterOTPSchema),
  AuthController.sendRegisterOTP
);

router.post(
  '/verify-register-otp',
  authLimiter,
  validateData(verifyRegisterOTPSchema),
  AuthController.verifyRegisterOTP
);

router.post(
  '/register',
  authLimiter,
  validateData(registerSchema),
  AuthController.register
);

router.post(
  '/login',
  authLimiter,
  validateData(loginSchema),
  AuthController.login
);

router.post(
  '/google',
  authLimiter,
  validateData(googleAuthSchema),
  AuthController.googleAuth
);

router.post('/logout', AuthController.logout);

router.get('/me', authenticate, AuthController.me);

export const authRoutes = router;

