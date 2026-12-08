// // const jwt = require('jsonwebtoken');
// // const User = require('../models/User');
// // const Worker = require('../models/Worker');
// // const Admin = require('../models/Admin');

// // /**
// //  * Middleware: protect
// //  * Purpose: Verify JWT Token and attach user to req.user
// //  */
// // async function protect(req, res, next) {
// //   try {
// //     const authHeader = req.headers.authorization || '';
// //     let token = null;

// //     // Check if Authorization header exists and starts with 'Bearer '
// //     if (authHeader && authHeader.startsWith('Bearer ')) {
// //       token = authHeader.slice(7); // Remove 'Bearer ' prefix
// //     }

// //     if (!token) {
// //       return res.status(401).json({
// //         status: 'error',
// //         message: 'Authentication token missing.'
// //       });
// //     }

// //     // Verify token
// //     const secret = process.env.JWT_SECRET || 'SUPER_SECRET_KEY';
// //     const decoded = jwt.verify(token, secret);

// //     let user;

// //     // Find user based on role
// //     if (decoded.role === 'worker') {
// //       user = await Worker.findById(decoded.id);
// //     } else if (decoded.role === 'admin') {
// //       user = await Admin.findById(decoded.id);
// //     } else {
// //       user = await User.findById(decoded.id);
// //     }

// //     // If user not found
// //     if (!user) {
// //       return res.status(401).json({
// //         status: 'error',
// //         message: 'User is not authorized.'
// //       });
// //     }

// //     // Status check
// //     if (decoded.role === 'worker') {
// //       if (['blocked', 'rejected'].includes(user.status)) {
// //         return res.status(401).json({
// //           status: 'error',
// //           message: 'User is not authorized.'
// //         });
// //       }
// //     } else {
// //       // For admin and normal users
// //       if (user.status !== 'active') {
// //         return res.status(401).json({
// //           status: 'error',
// //           message: 'User is not authorized.'
// //         });
// //       }
// //     }

// //     // Attach user to request
// //     req.user = user;
// //     next();
// //   } catch (error) {
// //     console.log('Auth Error →', error.message);
// //     return res.status(401).json({
// //       status: 'error',
// //       message: 'Invalid or expired token.'
// //     });
// //   }
// // }

// // /**
// //  * Middleware: authorizeRoles
// //  * Purpose: Restrict access based on user roles
// //  */
// // function authorizeRoles(...roles) {
// //   return (req, res, next) => {
// //     if (!req.user || !roles.includes(req.user.role)) {
// //       return res.status(403).json({
// //         status: 'error',
// //         message: 'Access denied.'
// //       });
// //     }
// //     next();
// //   };
// // }

// // module.exports = { protect, authorizeRoles };





// const jwt = require("jsonwebtoken");

// const User = require("../models/User");
// const Worker = require("../models/Worker");
// const Admin = require("../models/Admin");

// // =====================================================
// // NORMALIZE ROLE
// // Customer and old User role compatibility
// // =====================================================

// function normalizeRole(role) {
//   const value = String(role || "").toLowerCase();

//   if (value === "user" || value === "customer") {
//     return "customer";
//   }

//   return value;
// }

// // =====================================================
// // PROTECT MIDDLEWARE
// // Verify JWT and attach authenticated account
// // =====================================================

// async function protect(req, res, next) {
//   try {
//     const authHeader = req.headers.authorization || "";

//     if (!authHeader.startsWith("Bearer ")) {
//       return res.status(401).json({
//         status: "error",
//         message: "Authentication token missing."
//       });
//     }

//     const token = authHeader.slice(7).trim();

//     if (!token) {
//       return res.status(401).json({
//         status: "error",
//         message: "Authentication token missing."
//       });
//     }

//     const secret = process.env.JWT_SECRET;

//     if (!secret) {
//       console.error("JWT_SECRET is missing in environment variables.");

//       return res.status(500).json({
//         status: "error",
//         message: "Authentication configuration error."
//       });
//     }

//     // Verify JWT
//     const decoded = jwt.verify(token, secret);

//     const userId = decoded.id || decoded.userId;
//     const role = normalizeRole(decoded.role);

//     if (!userId || !role) {
//       return res.status(401).json({
//         status: "error",
//         message: "Invalid authentication token."
//       });
//     }

//     let account = null;

//     // =================================================
//     // WORKER
//     // =================================================

//     if (role === "worker") {
//       account = await Worker.findById(userId);

//       if (!account) {
//         return res.status(401).json({
//           status: "error",
//           message: "Worker account not found."
//         });
//       }

//       if (
//         ["blocked", "rejected"].includes(
//           String(account.status || "").toLowerCase()
//         )
//       ) {
//         return res.status(403).json({
//           status: "error",
//           message: "Worker account is blocked or rejected."
//         });
//       }
//     }

//     // =================================================
//     // ADMIN
//     // =================================================

//     else if (role === "admin") {
//       account = await Admin.findById(userId);

//       if (!account) {
//         return res.status(401).json({
//           status: "error",
//           message: "Admin account not found."
//         });
//       }

//       if (
//         account.status &&
//         String(account.status).toLowerCase() !== "active"
//       ) {
//         return res.status(403).json({
//           status: "error",
//           message: "Admin account is inactive."
//         });
//       }
//     }

//     // =================================================
//     // CUSTOMER / USER
//     // =================================================

//     else if (role === "customer") {
//       account = await User.findById(userId);

//       if (!account) {
//         return res.status(401).json({
//           status: "error",
//           message: "Customer account not found."
//         });
//       }

//       if (
//         String(account.status || "").toLowerCase() !== "active"
//       ) {
//         return res.status(403).json({
//           status: "error",
//           message: "Customer account is inactive."
//         });
//       }
//     }

//     // =================================================
//     // INVALID ROLE
//     // =================================================

//     else {
//       return res.status(403).json({
//         status: "error",
//         message: "Invalid account role."
//       });
//     }

//     // Attach account to request
//     req.user = account;

//     // Attach verified authentication details
//     req.auth = {
//       id: userId,
//       role: role
//     };

//     return next();

//   } catch (error) {
//     console.error(
//       "Authentication Middleware Error:",
//       error.message || error
//     );

//     if (error.name === "TokenExpiredError") {
//       return res.status(401).json({
//         status: "error",
//         message: "Authentication token expired."
//       });
//     }

//     if (error.name === "JsonWebTokenError") {
//       return res.status(401).json({
//         status: "error",
//         message: "Invalid authentication token."
//       });
//     }

//     return res.status(500).json({
//       status: "error",
//       message: "Authentication failed."
//     });
//   }
// }

// // =====================================================
// // AUTHORIZE ROLES
// // Supports customer/user compatibility
// // =====================================================

// function authorizeRoles(...roles) {
//   const allowedRoles = roles.map(normalizeRole);

//   return (req, res, next) => {
//     if (!req.user) {
//       return res.status(401).json({
//         status: "error",
//         message: "Authentication required."
//       });
//     }

//     const currentRole = normalizeRole(req.user.role);

//     if (!allowedRoles.includes(currentRole)) {
//       return res.status(403).json({
//         status: "error",
//         message: "Access denied."
//       });
//     }

//     return next();
//   };
// }

// // =====================================================
// // EXPORTS
// // =====================================================

// module.exports = {
//   protect,
//   authorizeRoles
// };





const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Worker = require("../models/Worker");
const Admin = require("../models/Admin");

// =====================================================
// NORMALIZE ROLE
// =====================================================

function normalizeRole(role) {
  const value = String(role || "").trim().toLowerCase();

  if (value === "user" || value === "customer") {
    return "customer";
  }

  return value;
}

// =====================================================
// PROTECT MIDDLEWARE
// =====================================================

async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";

    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        status: "error",
        message: "Authentication token missing.",
      });
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        status: "error",
        message: "Authentication token missing.",
      });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      console.error("JWT_SECRET is missing.");

      return res.status(500).json({
        status: "error",
        message: "Authentication configuration error.",
      });
    }

    // VERIFY TOKEN
    const decoded = jwt.verify(token, secret);

    const userId = decoded.id || decoded.userId;
    const role = normalizeRole(decoded.role);

    if (!userId || !role) {
      return res.status(401).json({
        status: "error",
        message: "Invalid authentication token.",
      });
    }

    let account = null;

    // =================================================
    // WORKER AUTHENTICATION
    // =================================================

    if (role === "worker") {
      account = await Worker.findById(userId);

      if (!account) {
        return res.status(401).json({
          status: "error",
          message: "Worker account not found.",
        });
      }

      const workerStatus = String(
        account.status || ""
      ).toLowerCase();

      if (
        workerStatus === "blocked" ||
        workerStatus === "rejected"
      ) {
        return res.status(403).json({
          status: "error",
          message: "Worker account is blocked or rejected.",
        });
      }
    }

    // =================================================
    // ADMIN AUTHENTICATION
    // =================================================

    else if (role === "admin") {
      account = await Admin.findById(userId);

      if (!account) {
        return res.status(401).json({
          status: "error",
          message: "Admin account not found.",
        });
      }

      if (
        account.status &&
        String(account.status).toLowerCase() !== "active"
      ) {
        return res.status(403).json({
          status: "error",
          message: "Admin account is inactive.",
        });
      }
    }

    // =================================================
    // CUSTOMER AUTHENTICATION
    // =================================================

    else if (role === "customer") {
      account = await User.findById(userId);

      if (!account) {
        return res.status(401).json({
          status: "error",
          message: "Customer account not found.",
        });
      }

      if (
        String(account.status || "").toLowerCase() !== "active"
      ) {
        return res.status(403).json({
          status: "error",
          message: "Customer account is inactive.",
        });
      }
    }

    // =================================================
    // INVALID ROLE
    // =================================================

    else {
      return res.status(403).json({
        status: "error",
        message: "Invalid account role.",
      });
    }

    // =================================================
    // ATTACH AUTHENTICATED ACCOUNT
    // =================================================

    req.user = account;

    // Ensure consistent ID and role access
    req.user.id = String(account._id);

    req.auth = {
      id: String(account._id),
      userId: String(account._id),
      role: role,
    };

    return next();

  } catch (error) {
    console.error(
      "Authentication Middleware Error:",
      error.message || error
    );

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        status: "error",
        message: "Authentication token expired.",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        status: "error",
        message: "Invalid authentication token.",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Authentication failed.",
    });
  }
}

// =====================================================
// AUTHORIZE ROLES
// =====================================================

function authorizeRoles(...roles) {
  const allowedRoles = roles.map(normalizeRole);

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Authentication required.",
      });
    }

    const currentRole = normalizeRole(
      req.auth?.role || req.user.role
    );

    if (!allowedRoles.includes(currentRole)) {
      return res.status(403).json({
        status: "error",
        message: "Access denied.",
      });
    }

    return next();
  };
}

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  protect,
  authorizeRoles,
};
