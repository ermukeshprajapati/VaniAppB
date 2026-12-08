// // // const jwt = require('jsonwebtoken');
// // // const User = require('../models/User');
// // // const Worker = require('../models/Worker');

// // // /**
// // //  * Middleware: protect
// // //  * Purpose: Verify Dynamic JWT Token from request headers and attach user to req.user using MongoDB.
// // //  */
// // // async function protect(req, res, next) {
// // //   try {
// // //     const authHeader = req.headers.authorization || '';
// // //     let token = null;

// // //     // चेक करें कि हेडर मौजूद है और 'Bearer ' से शुरू हो रहा है
// // //     if (authHeader && authHeader.startsWith('Bearer ')) {
// // //       // 'Bearer ' के बाद की पूरी टोकन स्ट्रिंग को डायनेमिकली अलग करें
// // //       token = authHeader.slice(7);
// // //     }

// // //     // अगर हेडर में टोकन नहीं मिला
// // //     if (!token) {
// // //       return res.status(401).json({ status: 'error', message: 'Authentication token missing.' });
// // //     }

// // //     // टोकन को वेरीफाई करें (Environment Secret या बैकअप 'SUPER_SECRET_KEY' का उपयोग करके)
// // //     const secret = process.env.JWT_SECRET || 'SUPER_SECRET_KEY';
// // //     const decoded = jwt.verify(token, secret);

// // //     // MongoDB डेटाबेस से सीधे यूजर का डेटा निकालें
// // //     const user = decoded.role === "worker"
// // //       ? await Worker.findById(decoded.id)
// // //       : await User.findById(decoded.id);

// // //     // यदि यूजर डेटाबेस में नहीं है या उसका अकाउंट एक्टिव नहीं है
// // //     if (
// // //       !user ||
// // //       (decoded.role === "worker"
// // //         ? ["blocked", "rejected"].includes(user.status)
// // //         : user.status !== "active")
// // //     ) {
// // //       return res.status(401).json({ status: 'error', message: 'User is not authorized.' });
// // //     }

// // //     // रिक्वेस्ट ऑब्जेक्ट में यूजर डेटा और उसकी ID सिंक करके अटैच करें
// // //     req.user = user;
     
// // //     next(); // अगले प्रोसेस या कंट्रोलर पर जाएँ
// // //   } catch (error) {
// // //     // अगर टोकन एक्सपायर हो गया है या गलत है
// // //     return res.status(401).json({ status: 'error', message: 'Invalid or expired token.' });
// // //   }
// // // }

// // // /**
// // //  * Middleware: authorizeRoles
// // //  * Purpose: Restrict access based on user roles (e.g., admin)
// // //  */
// // // function authorizeRoles(...roles) {
// // //   return (req, res, next) => {
// // //     if (!req.user || !roles.includes(req.user.role)) {
// // //       return res.status(403).json({ status: 'error', message: 'Access denied.' });
// // //     }
// // //     next();
// // //   };
// // // }

// // // module.exports = { protect, authorizeRoles };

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
// // AUTHENTICATION MIDDLEWARE
// // Verify JWT and attach authenticated account to req.user
// // =====================================================

// async function protect(req, res, next) {
//   try {
//     const authHeader = req.headers.authorization || "";

//     if (!authHeader.startsWith("Bearer ")) {
//       return res.status(401).json({
//         status: "error",
//         message: "Authentication token missing.",
//       });
//     }

//     const token = authHeader.slice(7).trim();

//     if (!token) {
//       return res.status(401).json({
//         status: "error",
//         message: "Authentication token missing.",
//       });
//     }

//     const secret = process.env.JWT_SECRET;

//     if (!secret) {
//       console.error("JWT_SECRET is missing in environment variables.");

//       return res.status(500).json({
//         status: "error",
//         message: "Authentication configuration error.",
//       });
//     }

//     // =================================================
//     // VERIFY TOKEN
//     // =================================================

//     const decoded = jwt.verify(token, secret);

//     if (!decoded || !decoded.id || !decoded.role) {
//       return res.status(401).json({
//         status: "error",
//         message: "Invalid authentication token.",
//       });
//     }

//     let account = null;

//     // =================================================
//     // ADMIN AUTHENTICATION
//     // Admin model and login remain unchanged.
//     // =================================================

//     if (decoded.role === "admin") {
//       account = await Admin.findById(decoded.id);

//       if (!account) {
//         return res.status(401).json({
//           status: "error",
//           message: "Admin account not found.",
//         });
//       }

//       if (
//         account.status &&
//         account.status !== "active"
//       ) {
//         return res.status(403).json({
//           status: "error",
//           message: "Admin account is inactive.",
//         });
//       }

//       req.user = account;
//       req.auth = {
//         role: "admin",
//         userId: account._id,
//       };

//       return next();
//     }

//     // =================================================
//     // WORKER AUTHENTICATION
//     // Only approved workers can access worker routes.
//     // =================================================

//     if (decoded.role === "worker") {
//       account = await Worker.findById(decoded.id);

//       if (!account) {
//         return res.status(401).json({
//           status: "error",
//           message: "Worker account not found.",
//         });
//       }

//       if (account.status === "blocked") {
//         return res.status(403).json({
//           status: "error",
//           message: "Your worker account has been blocked.",
//         });
//       }

//       if (account.status === "rejected") {
//         return res.status(403).json({
//           status: "error",
//           message: "Your worker application has been rejected.",
//         });
//       }

//       if (account.status !== "approved") {
//         return res.status(403).json({
//           status: "403",
//           message:
//             "Your worker application is awaiting admin approval.",
//         });
//       }

//       // Verify linked User account also exists and is active.
//       const linkedUserId =
//         decoded.userId || account.userId;

//       if (!linkedUserId) {
//         return res.status(401).json({
//           status: "error",
//           message: "Worker account is not linked to a User account.",
//         });
//       }

//       const linkedUser = await User.findById(linkedUserId);

//       if (!linkedUser) {
//         return res.status(401).json({
//           status: "error",
//           message: "Linked User account not found.",
//         });
//       }

//       if (
//         linkedUser.isBlocked === true ||
//         linkedUser.isActive === false ||
//         linkedUser.status === "blocked" ||
//         linkedUser.status === "inactive"
//       ) {
//         return res.status(403).json({
//           status: "error",
//           message: "Your linked account is blocked or inactive.",
//         });
//       }

//       req.user = account;

//       req.auth = {
//         role: "worker",
//         userId: linkedUser._id,
//         workerId: account._id,
//       };

//       return next();
//     }

//     // =================================================
//     // NORMAL USER AUTHENTICATION
//     // Phone OTP authenticated User.
//     // =================================================

//     if (
//       decoded.role === "user" ||
//       decoded.role === "customer"
//     ) {
//       account = await User.findById(decoded.id);

//       if (!account) {
//         return res.status(401).json({
//           status: "error",
//           message: "User account not found.",
//         });
//       }

//       if (
//         account.isBlocked === true ||
//         account.isActive === false ||
//         account.status === "blocked" ||
//         account.status === "inactive"
//       ) {
//         return res.status(403).json({
//           status: "error",
//           message: "Your account is blocked or inactive.",
//         });
//       }

//       req.user = account;

//       req.auth = {
//         role: "user",
//         userId: account._id,
//       };

//       return next();
//     }

//     // =================================================
//     // UNKNOWN ROLE
//     // =================================================

//     return res.status(403).json({
//       status: "error",
//       message: "Invalid account role.",
//     });

//   } catch (error) {
//     console.error("Auth Middleware Error:", error.message);

//     if (error.name === "TokenExpiredError") {
//       return res.status(401).json({
//         status: "error",
//         message: "Authentication token has expired. Please login again.",
//       });
//     }

//     if (error.name === "JsonWebTokenError") {
//       return res.status(401).json({
//         status: "error",
//         message: "Invalid authentication token.",
//       });
//     }

//     return res.status(401).json({
//       status: "error",
//       message: "Authentication failed.",
//     });
//   }
// }

// // =====================================================
// // ROLE AUTHORIZATION
// // =====================================================

// function authorizeRoles(...roles) {
//   return (req, res, next) => {
//     if (!req.user) {
//       return res.status(401).json({
//         status: "error",
//         message: "Please login first.",
//       });
//     }

//     const currentRole =
//       req.auth?.role || req.user.role;

//     if (!roles.includes(currentRole)) {
//       return res.status(403).json({
//         status: "error",
//         message: "Access denied.",
//       });
//     }

//     next();
//   };
// }

// // =====================================================
// // EXPORT
// // =====================================================

// module.exports = {
//   protect,
//   authorizeRoles,
// };



const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Worker = require("../models/Worker");
const Admin = require("../models/Admin");

// =====================================================
// AUTHENTICATION MIDDLEWARE
// User OTP + Worker OTP + Admin authentication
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
      console.error("JWT_SECRET is missing in environment variables.");

      return res.status(500).json({
        status: "error",
        message: "Authentication configuration error.",
      });
    }

    // =================================================
    // VERIFY JWT
    // =================================================

    const decoded = jwt.verify(token, secret);

    if (!decoded || !decoded.id || !decoded.role) {
      return res.status(401).json({
        status: "error",
        message: "Invalid authentication token.",
      });
    }

    const tokenRole = String(decoded.role).toLowerCase();

    // =================================================
    // ADMIN AUTHENTICATION
    // Existing Admin login remains unchanged.
    // Legacy Admin tokens without tokenType are accepted.
    // =================================================

    if (tokenRole === "admin") {
      const account = await Admin.findById(decoded.id);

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

      req.user = account;

      req.auth = {
        role: "admin",
        userId: account._id,
      };

      return next();
    }

    // =================================================
    // USER / WORKER ACCESS TOKEN VALIDATION
    // Refresh tokens are never accepted here.
    // =================================================

    if (
      tokenRole === "user" ||
      tokenRole === "customer" ||
      tokenRole === "worker"
    ) {
      if (decoded.tokenType !== "access") {
        return res.status(401).json({
          status: "error",
          message: "Invalid access token. Please login again.",
        });
      }
    }

    // =================================================
    // WORKER AUTHENTICATION
    // Only approved and linked workers can access routes.
    // =================================================

    if (tokenRole === "worker") {
      const account = await Worker.findById(decoded.id);

      if (!account) {
        return res.status(401).json({
          status: "error",
          message: "Worker account not found.",
        });
      }

      const workerStatus = String(
        account.status || ""
      ).toLowerCase();

      if (workerStatus === "blocked") {
        return res.status(403).json({
          status: "error",
          message: "Your worker account has been blocked.",
        });
      }

      if (workerStatus === "rejected") {
        return res.status(403).json({
          status: "error",
          message: "Your worker application has been rejected.",
        });
      }

      if (workerStatus !== "approved") {
        return res.status(403).json({
          status: "error",
          message: "Your worker application is awaiting admin approval.",
        });
      }

      // Worker must be linked to a User account.
      if (!account.userId || !decoded.userId) {
        return res.status(401).json({
          status: "error",
          message: "Worker account is not linked to a User account.",
        });
      }

      // Token User ID and Worker linked User ID must match.
      if (
        String(decoded.userId) !== String(account.userId)
      ) {
        return res.status(401).json({
          status: "error",
          message: "Invalid Worker account linkage.",
        });
      }

      const linkedUser = await User.findById(account.userId);

      if (!linkedUser) {
        return res.status(401).json({
          status: "error",
          message: "Linked User account not found.",
        });
      }

      if (
        linkedUser.isBlocked === true ||
        linkedUser.isActive === false ||
        ["blocked", "inactive"].includes(
          String(linkedUser.status || "").toLowerCase()
        )
      ) {
        return res.status(403).json({
          status: "error",
          message: "Your linked account is blocked or inactive.",
        });
      }

      req.user = account;

      req.auth = {
        role: "worker",
        userId: linkedUser._id,
        workerId: account._id,
      };

      return next();
    }

    // =================================================
    // NORMAL USER AUTHENTICATION
    // Phone number + OTP login.
    // =================================================

    if (tokenRole === "user" || tokenRole === "customer") {
      const account = await User.findById(decoded.id);

      if (!account) {
        return res.status(401).json({
          status: "error",
          message: "User account not found.",
        });
      }

      if (
        account.isBlocked === true ||
        account.isActive === false ||
        ["blocked", "inactive"].includes(
          String(account.status || "").toLowerCase()
        )
      ) {
        return res.status(403).json({
          status: "error",
          message: "Your account is blocked or inactive.",
        });
      }

      req.user = account;

      req.auth = {
        role: "user",
        userId: account._id,
      };

      return next();
    }

    // =================================================
    // UNKNOWN ROLE
    // =================================================

    return res.status(403).json({
      status: "error",
      message: "Invalid account role.",
    });

  } catch (error) {
    console.error("Auth Middleware Error:", error.message);

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        status: "error",
        message: "Authentication token has expired. Please login again.",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        status: "error",
        message: "Invalid authentication token.",
      });
    }

    return res.status(401).json({
      status: "error",
      message: "Authentication failed.",
    });
  }
}

// =====================================================
// ROLE AUTHORIZATION
// =====================================================

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Please login first.",
      });
    }

    let currentRole = String(
      req.auth?.role || req.user.role || ""
    ).toLowerCase();

    // Backward compatibility.
    if (currentRole === "customer") {
      currentRole = "user";
    }

    const allowedRoles = roles.map((role) => {
      const normalizedRole = String(role).toLowerCase();

      return normalizedRole === "customer"
        ? "user"
        : normalizedRole;
    });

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
// EXPORT
// =====================================================

module.exports = {
  protect,
  authorizeRoles,
};
