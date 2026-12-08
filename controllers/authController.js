const { validationResult } = require('express-validator');
const authService = require('../services/authService');

async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ status: 'error', errors: errors.array() });

    const result = await authService.registerUser(req.body);
    res.status(201).json({ status: 'success', data: result });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ status: 'error', errors: errors.array() });

    const { email, password } = req.body;
    const result = await authService.loginUser(email, password);
    res.json({ status: 'success', data: result });
  } catch (err) {
    next(err);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ status: 'error', message: 'Email is required.' });
    const token = await authService.sendPasswordReset(email);
    const response = { status: 'success', message: 'If this email exists, a reset link has been sent.' };
    if (process.env.NODE_ENV !== 'production' && token) response.debugToken = token;
    res.json(response);
  } catch (err) {
    next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) return res.status(400).json({ status: 'error', message: 'Token and newPassword are required.' });
    const user = await authService.resetPassword(token, newPassword);
    res.json({ status: 'success', data: { user } });
  } catch (err) {
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ status: 'error', message: 'refreshToken is required.' });
    const result = await authService.refreshAuth(refreshToken);
    res.json({ status: 'success', data: result });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;
    await authService.logout(req.user.id, refreshToken);
    res.json({ status: 'success', message: 'Logged out successfully.' });
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res, next) {
  try {
    const user = await authService.getProfile(req.user.id);
    res.json({ status: 'success', data: { user } });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const updated = await authService.updateUserProfile(req.user.id, req.body);
    res.json({ status: 'success', data: { user: updated } });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  forgotPassword,
  resetPassword,
  refresh,
  logout,
  getMe,
  updateProfile,
};

// const authService = require("../services/authService");

// // =====================================================
// // SEND OTP
// // POST /api/auth/send-otp
// // =====================================================

// async function sendOTP(req, res, next) {
//   try {
//     const phone = String(
//       req.body?.phone || ""
//     ).trim();

//     if (!phone) {
//       return res.status(400).json({
//         status: "error",
//         message: "Mobile number is required.",
//       });
//     }

//     const result = await authService.sendLoginOTP(phone);

//     return res.status(200).json({
//       status: "success",
//       message: result.message || "OTP sent successfully.",
//       data: {
//         phone: result.phone,
//         message: result.message,
//         expiresIn: result.expiresIn,
//         resendAfter: result.resendAfter,
//       },
//     });
//   } catch (err) {
//     next(err);
//   }
// }

// // =====================================================
// // VERIFY OTP AND LOGIN
// // POST /api/auth/verify-otp
// // =====================================================

// async function verifyOTP(req, res, next) {
//   try {
//     const phone = String(
//       req.body?.phone || ""
//     ).trim();

//     const otp = String(
//       req.body?.otp || ""
//     ).trim();

//     if (!phone || !otp) {
//       return res.status(400).json({
//         status: "error",
//         message: "Mobile number and OTP are required.",
//       });
//     }

//     if (!/^\d{6}$/.test(otp)) {
//       return res.status(400).json({
//         status: "error",
//         message: "Please enter a valid 6-digit OTP.",
//       });
//     }

//     const result = await authService.verifyLoginOTP(
//       phone,
//       otp
//     );

//     if (!result.token || !result.refreshToken) {
//       throw new Error(
//         "Authentication tokens could not be generated."
//       );
//     }

//     return res.status(200).json({
//       status: "success",
//       message: "Login successful.",
//       data: {
//         token: result.token,
//         refreshToken: result.refreshToken,
//         user: result.user,
//         role: result.role,
//         workerProfile: result.workerProfile || null,
//       },
//     });
//   } catch (err) {
//     next(err);
//   }
// }

// // =====================================================
// // REFRESH TOKEN
// // POST /api/auth/refresh
// // =====================================================

// async function refresh(req, res, next) {
//   try {
//     const refreshToken = String(
//       req.body?.refreshToken || ""
//     ).trim();

//     if (!refreshToken) {
//       return res.status(400).json({
//         status: "error",
//         message: "refreshToken is required.",
//       });
//     }

//     const result = await authService.refreshAuth(
//       refreshToken
//     );

//     if (!result.token || !result.refreshToken) {
//       throw new Error(
//         "New authentication tokens could not be generated."
//       );
//     }

//     return res.status(200).json({
//       status: "success",
//       message: "Token refreshed successfully.",
//       data: {
//         token: result.token,
//         refreshToken: result.refreshToken,
//         user: result.user,
//         role: result.role,
//         workerProfile: result.workerProfile || null,
//       },
//     });
//   } catch (err) {
//     next(err);
//   }
// }

// // =====================================================
// // GET AUTHENTICATED USER ID
// // =====================================================

// function getAuthenticatedUserId(req) {
//   // Middleware provides linked User ID for both
//   // User and Worker authentication.

//   if (req.auth?.userId) {
//     return req.auth.userId;
//   }

//   // Never use Worker document ID as User document ID.

//   if (
//     req.auth?.role === "worker" ||
//     req.user?.role === "worker"
//   ) {
//     return null;
//   }

//   return (
//     req.user?._id ||
//     req.user?.id ||
//     null
//   );
// }

// // =====================================================
// // LOGOUT
// // POST /api/auth/logout
// // =====================================================

// async function logout(req, res, next) {
//   try {
//     const userId = getAuthenticatedUserId(req);

//     const refreshToken = String(
//       req.body?.refreshToken || ""
//     ).trim();

//     if (!userId) {
//       return res.status(401).json({
//         status: "error",
//         message: "Authenticated User not found.",
//       });
//     }

//     if (!refreshToken) {
//       return res.status(400).json({
//         status: "error",
//         message: "refreshToken is required for logout.",
//       });
//     }

//     const result = await authService.logout(
//       userId,
//       refreshToken
//     );

//     return res.status(200).json({
//       status: "success",
//       message:
//         result.message || "Logged out successfully.",
//     });
//   } catch (err) {
//     next(err);
//   }
// }

// // =====================================================
// // GET LOGGED-IN USER
// // GET /api/auth/me
// // =====================================================

// async function getMe(req, res, next) {
//   try {
//     const userId = getAuthenticatedUserId(req);

//     if (!userId) {
//       return res.status(401).json({
//         status: "error",
//         message: "Authenticated User not found.",
//       });
//     }

//     const user = await authService.getProfile(userId);

//     return res.status(200).json({
//       status: "success",
//       data: {
//         user,
//         role: req.auth?.role || "user",
//         workerId: req.auth?.workerId || null,
//       },
//     });
//   } catch (err) {
//     next(err);
//   }
// }

// // =====================================================
// // UPDATE PROFILE
// // PUT /api/auth/profile
// // =====================================================

// async function updateProfile(req, res, next) {
//   try {
//     const userId = getAuthenticatedUserId(req);

//     if (!userId) {
//       return res.status(401).json({
//         status: "error",
//         message: "Authenticated User not found.",
//       });
//     }

//     const updated = await authService.updateUserProfile(
//       userId,
//       req.body || {}
//     );

//     return res.status(200).json({
//       status: "success",
//       message: "Profile updated successfully.",
//       data: {
//         user: updated,
//       },
//     });
//   } catch (err) {
//     next(err);
//   }
// }

// // =====================================================
// // EXPORTS
// // =====================================================

// module.exports = {
//   sendOTP,
//   verifyOTP,
//   refresh,
//   logout,
//   getMe,
//   updateProfile,
// };
