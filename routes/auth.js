// // const express = require("express");
// // const { body } = require("express-validator");
// // const { protect } = require("../middleware/auth");
// // const authController = require("../controllers/authController");

// // const router = express.Router();

// // /*
// // ==================================================
// // AUTH ROUTES
// // Base URL: /api/auth
// // ==================================================
// // */

// // /*
// // REGISTER CUSTOMER
// // POST /api/auth/register

// // Public registration.
// // Role is ALWAYS customer.
// // User cannot send role=admin/worker.
// // */
// // router.post(
// //   "/register",
// //   [
// //     body("name")
// //       .trim()
// //       .isLength({ min: 2, max: 50 })
// //       .withMessage("Name must be between 2 and 50 characters."),

// //     body("email")
// //       .trim()
// //       .isEmail()
// //       .normalizeEmail()
// //       .withMessage("Please provide a valid email."),

// //     body("phone")
// //       .trim()
// //       .matches(/^[0-9]{10}$/)
// //       .withMessage("Phone must be a valid 10-digit number."),

// //     body("password")
// //       .isStrongPassword({
// //         minLength: 8,
// //         minLowercase: 1,
// //         minUppercase: 1,
// //         minNumbers: 1,
// //         minSymbols: 1,
// //       })
// //       .withMessage(
// //         "Password must contain uppercase, lowercase, number and special character."
// //       ),
// //   ],
// //   authController.register
// // );

// // /*
// // LOGIN
// // POST /api/auth/login
// // */
// // router.post(
// //   "/login",
// //   [
// //     body("email")
// //       .trim()
// //       .isEmail()
// //       .normalizeEmail()
// //       .withMessage("Valid email is required."),

// //     body("password")
// //       .notEmpty()
// //       .withMessage("Password is required."),
// //   ],
// //   authController.login
// // );

// // /*
// // FORGOT PASSWORD
// // POST /api/auth/forgot-password
// // */
// // router.post(
// //   "/forgot-password",
// //   [
// //     body("email")
// //       .trim()
// //       .isEmail()
// //       .normalizeEmail()
// //       .withMessage("Valid email is required."),
// //   ],
// //   authController.forgotPassword
// // );

// // /*
// // RESET PASSWORD
// // POST /api/auth/reset-password
// // */
// // router.post(
// //   "/reset-password",
// //   [
// //     body("token")
// //       .notEmpty()
// //       .withMessage("Reset token is required."),

// //     body("newPassword")
// //       .isStrongPassword({
// //         minLength: 8,
// //         minLowercase: 1,
// //         minUppercase: 1,
// //         minNumbers: 1,
// //         minSymbols: 1,
// //       })
// //       .withMessage(
// //         "Password must contain uppercase, lowercase, number and special character."
// //       ),
// //   ],
// //   authController.resetPassword
// // );

// // /*
// // REFRESH TOKEN
// // POST /api/auth/refresh
// // */
// // router.post(
// //   "/refresh",
// //   authController.refresh
// // );

// // /*
// // CURRENT USER
// // GET /api/auth/me
// // */
// // router.get(
// //   "/me",
// //   protect,
// //   authController.getMe
// // );

// // /*
// // UPDATE PROFILE
// // PUT /api/auth/profile
// // */
// // router.put(
// //   "/profile",
// //   protect,
// //   authController.updateProfile
// // );

// // /*
// // LOGOUT
// // POST /api/auth/logout
// // */
// // router.post(
// //   "/logout",
// //   protect,
// //   authController.logout
// // );

// // module.exports = router;






// const express = require('express');
// const { body } = require('express-validator');

// const authController = require('../controllers/authController');
// const { protect } = require('../middleware/auth');

// const router = express.Router();

// // =====================================================
// // SEND OTP
// // POST /api/auth/send-otp
// // =====================================================

// router.post(
//   '/send-otp',
//   [
//     body('phone')
//       .trim()
//       .notEmpty()
//       .withMessage('Mobile number is required')
//       .matches(/^(?:\+91)?[6-9]\d{9}$/)
//       .withMessage('Please enter a valid Indian mobile number')
//   ],
//   authController.sendOTP
// );

// // =====================================================
// // VERIFY OTP
// // POST /api/auth/verify-otp
// // =====================================================

// router.post(
//   '/verify-otp',
//   [
//     body('phone')
//       .trim()
//       .notEmpty()
//       .withMessage('Mobile number is required')
//       .matches(/^(?:\+91)?[6-9]\d{9}$/)
//       .withMessage('Please enter a valid Indian mobile number'),

//     body('otp')
//       .trim()
//       .notEmpty()
//       .withMessage('OTP is required')
//       .matches(/^\d{6}$/)
//       .withMessage('OTP must be 6 digits')
//   ],
//   authController.verifyOTP
// );

// // =====================================================
// // REFRESH TOKEN
// // POST /api/auth/refresh
// // =====================================================

// router.post(
//   '/refresh',
//   authController.refresh
// );

// // =====================================================
// // GET LOGGED-IN USER
// // GET /api/auth/me
// // =====================================================

// router.get(
//   '/me',
//   protect,
//   authController.getMe
// );

// // =====================================================
// // UPDATE PROFILE
// // PUT /api/auth/profile
// // =====================================================

// router.put(
//   '/profile',
//   protect,
//   authController.updateProfile
// );

// // =====================================================
// // LOGOUT
// // POST /api/auth/logout
// // =====================================================

// router.post(
//   '/logout',
//   protect,
//   authController.logout
// );

// module.exports = router;

const express = require("express");
const { body, validationResult } = require("express-validator");

const authController = require("../controllers/authController");
const { protect } = require("../middleware/auth");

const router = express.Router();

// =====================================================
// VALIDATION MIDDLEWARE
// =====================================================

function validateRequest(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: "error",
      message: "Validation failed",
      errors: errors.array(),
    });
  }

  return next();
}

// =====================================================
// PHONE VALIDATION
// Supports:
// 9876543210
// 919876543210
// +919876543210
// =====================================================

const phoneValidation = body("phone")
  .trim()
  .notEmpty()
  .withMessage("Mobile number is required")
  .matches(/^(?:\+?91)?[6-9]\d{9}$/)
  .withMessage("Please enter a valid Indian mobile number");

// =====================================================
// SEND OTP
// POST /api/auth/send-otp
// =====================================================

router.post(
  "/send-otp",
  [
    phoneValidation,
    validateRequest,
  ],
  authController.sendOTP
);

// =====================================================
// VERIFY OTP
// POST /api/auth/verify-otp
// =====================================================

router.post(
  "/verify-otp",
  [
    phoneValidation,

    body("otp")
      .trim()
      .notEmpty()
      .withMessage("OTP is required")
      .matches(/^\d{6}$/)
      .withMessage("OTP must be 6 digits"),

    validateRequest,
  ],
  authController.verifyOTP
);

// =====================================================
// REFRESH TOKEN
// POST /api/auth/refresh
// Public route.
// Refresh token is validated inside authService.
// =====================================================

router.post(
  "/refresh",
  [
    body("refreshToken")
      .trim()
      .notEmpty()
      .withMessage("Refresh token is required"),

    validateRequest,
  ],
  authController.refresh
);

// =====================================================
// GET LOGGED-IN USER
// GET /api/auth/me
// =====================================================

router.get(
  "/me",
  protect,
  authController.getMe
);

// =====================================================
// UPDATE PROFILE
// PUT /api/auth/profile
// =====================================================

router.put(
  "/profile",
  protect,
  authController.updateProfile
);

// =====================================================
// LOGOUT
// POST /api/auth/logout
// =====================================================

router.post(
  "/logout",
  [
    protect,

    body("refreshToken")
      .trim()
      .notEmpty()
      .withMessage("Refresh token is required"),

    validateRequest,
  ],
  authController.logout
);

// =====================================================
// EXPORT
// =====================================================

module.exports = router;
