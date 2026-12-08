
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Worker = require("../models/Worker");
const Admin = require("../models/Admin");

// =====================================================
// AUTHENTICATION MIDDLEWARE
// Verify JWT and attach authenticated account to req.user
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
      console.error("JWT_SECRET is not configured.");

      return res.status(500).json({
        status: "error",
        message: "Authentication configuration error.",
      });
    }

    // Verify JWT
    const decoded = jwt.verify(token, secret);

    if (!decoded || !decoded.id || !decoded.role) {
      return res.status(401).json({
        status: "error",
        message: "Invalid authentication token.",
      });
    }

    let user;

    // =================================================
    // WORKER AUTHENTICATION
    // =================================================

    if (decoded.role === "worker") {
      user = await Worker.findById(decoded.id);

      if (
        !user ||
        ["blocked", "rejected"].includes(user.status)
      ) {
        return res.status(401).json({
          status: "error",
          message: "Worker is not authorized.",
        });
      }
    }

    // =================================================
    // ADMIN AUTHENTICATION
    // =================================================

    else if (decoded.role === "admin") {
      user = await Admin.findById(decoded.id);

      if (
        !user ||
        (user.status && user.status !== "active") ||
        user.isBlocked === true ||
        user.isActive === false
      ) {
        return res.status(401).json({
          status: "error",
          message: "Admin is not authorized.",
        });
      }
    }

    // =================================================
    // CUSTOMER / USER AUTHENTICATION
    // =================================================

    else if (
      decoded.role === "customer" ||
      decoded.role === "user"
    ) {
      user = await User.findById(decoded.id);

      if (
        !user ||
        user.status !== "active" ||
        user.isBlocked === true ||
        user.isActive === false
      ) {
        return res.status(401).json({
          status: "error",
          message: "User is not authorized.",
        });
      }
    }

    // =================================================
    // INVALID ROLE
    // =================================================

    else {
      return res.status(403).json({
        status: "error",
        message: "Invalid user role.",
      });
    }

    // =================================================
    // ATTACH USER TO REQUEST
    // =================================================

    req.user = user;

    req.auth = {
      id: user._id.toString(),
      userId: user._id.toString(),
      role: decoded.role,
    };

    return next();

  } catch (error) {
    console.error("Auth Error:", error.message);

    return res.status(401).json({
      status: "error",
      message:
        error.name === "TokenExpiredError"
          ? "Authentication token expired."
          : "Invalid or expired token.",
    });
  }
}

// =====================================================
// ROLE AUTHORIZATION MIDDLEWARE
// =====================================================

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Authentication required.",
      });
    }

    const actualRole = req.user.role;

    const allowedRoles = roles.flatMap((role) => {
      if (role === "user" || role === "customer") {
        return ["user", "customer"];
      }

      return [role];
    });

    if (!allowedRoles.includes(actualRole)) {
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
