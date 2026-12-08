
// const mongoose = require('mongoose');
// const crypto = require('crypto');
// const jwt = require('jsonwebtoken');
// const User = require('../models/User');

// // =====================================================
// // CONFIGURATION
// // =====================================================

// const OTP_EXPIRY_MS = 5 * 60 * 1000;
// const OTP_RESEND_WAIT_MS = 60 * 1000;
// const MAX_OTP_ATTEMPTS = 5;

// const JWT_SECRET = process.env.JWT_SECRET;
// const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// const TWOFACTOR_API_KEY = process.env.TWOFACTOR_API_KEY;
// const TWOFACTOR_TEMPLATE =
//   process.env.TWOFACTOR_TEMPLATE || 'VANI_LOGIN';

// // OTP_ENCRYPTION_KEY must be a 32-byte hexadecimal key.
// const OTP_ENCRYPTION_KEY = process.env.OTP_ENCRYPTION_KEY;

// // =====================================================
// // OTP DATABASE MODEL
// // =====================================================

// const loginOTPSchema = new mongoose.Schema(
//   {
//     phone: {
//       type: String,
//       required: true,
//       unique: true,
//       index: true
//     },

//     otpHash: {
//       type: String,
//       required: true,
//       select: false
//     },

//     encryptedOTP: {
//       type: String,
//       required: true,
//       select: false
//     },

//     iv: {
//       type: String,
//       required: true,
//       select: false
//     },

//     authTag: {
//       type: String,
//       required: true,
//       select: false
//     },

//     expiresAt: {
//       type: Date,
//       required: true,
//       index: { expires: 0 }
//     },

//     lastSentAt: {
//       type: Date,
//       default: Date.now
//     },

//     attempts: {
//       type: Number,
//       default: 0
//     },

//     used: {
//       type: Boolean,
//       default: false
//     }
//   },
//   {
//     timestamps: true
//   }
// );

// const LoginOTP =
//   mongoose.models.LoginOTP ||
//   mongoose.model('LoginOTP', loginOTPSchema);

// // =====================================================
// // PHONE NUMBER HELPERS
// // =====================================================

// function normalizePhone(phone) {
//   if (!phone) {
//     throw new Error('Mobile number is required');
//   }

//   let value = String(phone).replace(/\s+/g, '').trim();

//   if (value.startsWith('+91')) {
//     value = value.substring(3);
//   } else if (value.startsWith('91') && value.length === 12) {
//     value = value.substring(2);
//   }

//   if (!/^[6-9]\d{9}$/.test(value)) {
//     throw new Error('Please enter a valid Indian mobile number');
//   }

//   return value;
// }

// // =====================================================
// // OTP ENCRYPTION
// // =====================================================

// function getEncryptionKey() {
//   if (!OTP_ENCRYPTION_KEY ||
//       !/^[0-9a-fA-F]{64}$/.test(OTP_ENCRYPTION_KEY)) {
//     throw new Error(
//       'OTP_ENCRYPTION_KEY must be a 64-character hexadecimal key'
//     );
//   }

//   return Buffer.from(OTP_ENCRYPTION_KEY, 'hex');
// }

// function encryptOTP(otp) {
//   const iv = crypto.randomBytes(12);

//   const cipher = crypto.createCipheriv(
//     'aes-256-gcm',
//     getEncryptionKey(),
//     iv
//   );

//   let encrypted = cipher.update(otp, 'utf8', 'hex');
//   encrypted += cipher.final('hex');

//   return {
//     encryptedOTP: encrypted,
//     iv: iv.toString('hex'),
//     authTag: cipher.getAuthTag().toString('hex')
//   };
// }

// function decryptOTP(record) {
//   const decipher = crypto.createDecipheriv(
//     'aes-256-gcm',
//     getEncryptionKey(),
//     Buffer.from(record.iv, 'hex')
//   );

//   decipher.setAuthTag(
//     Buffer.from(record.authTag, 'hex')
//   );

//   let decrypted = decipher.update(
//     record.encryptedOTP,
//     'hex',
//     'utf8'
//   );

//   decrypted += decipher.final('utf8');

//   return decrypted;
// }

// function hashOTP(phone, otp) {
//   return crypto
//     .createHmac('sha256', getEncryptionKey())
//     .update(`${phone}:${otp}`)
//     .digest('hex');
// }

// // =====================================================
// // SEND OTP THROUGH 2FACTOR
// // =====================================================

// async function sendOTPThroughProvider(phone, otp) {
//   if (!TWOFACTOR_API_KEY) {
//     throw new Error('2Factor API key is missing');
//   }

//   const url =
//     `https://2factor.in/API/V1/${encodeURIComponent(TWOFACTOR_API_KEY)}` +
//     `/SMS/${encodeURIComponent('91' + phone)}` +
//     `/${encodeURIComponent(otp)}` +
//     `/${encodeURIComponent(TWOFACTOR_TEMPLATE)}`;

//   const response = await fetch(url, {
//     method: 'GET',
//     signal: AbortSignal.timeout(15000)
//   });

//   const responseText = await response.text();

//   if (!response.ok) {
//     throw new Error('OTP SMS service request failed');
//   }

//   let result;

//   try {
//     result = JSON.parse(responseText);
//   } catch {
//     result = responseText;
//   }

//   const responseString =
//     typeof result === 'string'
//       ? result
//       : JSON.stringify(result);

//   if (
//     /error|failed|failure/i.test(responseString) ||
//     (result && typeof result === 'object' &&
//       String(result.Status || result.status || '').toLowerCase() === 'error')
//   ) {
//     throw new Error('OTP SMS could not be sent');
//   }

//   return result;
// }

// // =====================================================
// // GENERATE OTP
// // =====================================================

// function generateOTP() {
//   return crypto.randomInt(100000, 1000000).toString();
// }

// // =====================================================
// // SEND LOGIN OTP
// // =====================================================

// async function sendLoginOTP(phoneNumber) {
//   const phone = normalizePhone(phoneNumber);

//   const now = new Date();

//   let existingOTP = await LoginOTP.findOne({ phone })
//     .select('+otpHash +encryptedOTP +iv +authTag');

//   // Block resend if previous OTP is still inside cooldown.
//   if (
//     existingOTP &&
//     !existingOTP.used &&
//     existingOTP.expiresAt > now
//   ) {
//     const elapsed =
//       now.getTime() - existingOTP.lastSentAt.getTime();

//     if (elapsed < OTP_RESEND_WAIT_MS) {
//       const remaining = Math.ceil(
//         (OTP_RESEND_WAIT_MS - elapsed) / 1000
//       );

//       const error = new Error(
//         `Please wait ${remaining} seconds before requesting OTP again`
//       );

//       error.statusCode = 429;
//       throw error;
//     }

//     // Reuse the same OTP while it remains valid.
//     const sameOTP = decryptOTP(existingOTP);

//     await sendOTPThroughProvider(phone, sameOTP);

//     existingOTP.lastSentAt = now;
//     await existingOTP.save();

//     return {
//       phone,
//       message: 'OTP resent successfully',
//       expiresIn: Math.ceil(
//         (existingOTP.expiresAt.getTime() - now.getTime()) / 1000
//       ),
//       resendAfter: Math.ceil(OTP_RESEND_WAIT_MS / 1000)
//     };
//   }

//   // Generate a new OTP if the previous OTP has expired or was used.
//   const otp = generateOTP();

//   const encrypted = encryptOTP(otp);

//   const otpHash = hashOTP(phone, otp);

//   // Send SMS first. Do not save a usable OTP if sending fails.
//   await sendOTPThroughProvider(phone, otp);

//   const expiresAt = new Date(
//     now.getTime() + OTP_EXPIRY_MS
//   );

//   await LoginOTP.findOneAndUpdate(
//     { phone },
//     {
//       $set: {
//         phone,
//         otpHash,
//         encryptedOTP: encrypted.encryptedOTP,
//         iv: encrypted.iv,
//         authTag: encrypted.authTag,
//         expiresAt,
//         lastSentAt: now,
//         attempts: 0,
//         used: false
//       }
//     },
//     {
//       upsert: true,
//       new: true,
//       runValidators: true,
//       setDefaultsOnInsert: true
//     }
//   );

//   return {
//     phone,
//     message: 'OTP sent successfully',
//     expiresIn: 300,
//     resendAfter: 60
//   };
// }

// // =====================================================
// // VERIFY LOGIN OTP
// // =====================================================

// async function verifyLoginOTP(phoneNumber, enteredOTP) {
//   const phone = normalizePhone(phoneNumber);

//   const otp = String(enteredOTP || '').trim();

//   if (!/^\d{6}$/.test(otp)) {
//     throw new Error('Please enter a valid 6-digit OTP');
//   }

//   const record = await LoginOTP.findOne({ phone })
//     .select('+otpHash');

//   if (!record || record.used) {
//     throw new Error('OTP not found. Please request a new OTP');
//   }

//   if (record.expiresAt <= new Date()) {
//     await LoginOTP.deleteOne({ _id: record._id });

//     throw new Error('OTP has expired. Please request a new OTP');
//   }

//   if (record.attempts >= MAX_OTP_ATTEMPTS) {
//     await LoginOTP.deleteOne({ _id: record._id });

//     throw new Error('Maximum OTP attempts exceeded');
//   }

//   const submittedHash = hashOTP(phone, otp);

//   const storedHash = Buffer.from(record.otpHash, 'hex');
//   const receivedHash = Buffer.from(submittedHash, 'hex');

//   const isValid =
//     storedHash.length === receivedHash.length &&
//     crypto.timingSafeEqual(storedHash, receivedHash);

//   if (!isValid) {
//     record.attempts += 1;
//     await record.save();

//     throw new Error('Incorrect OTP');
//   }

//   // Mark OTP as used before creating the session.
//   // It cannot be used again after successful verification.
//   await LoginOTP.deleteOne({ _id: record._id });

//   let user = await User.findOne({ phone });

//   // Automatically create a User account for a new phone number.
//   if (!user) {
//     user = await User.create({
//       phone,
//       name: '',
//       role: 'user',
//       status: 'active',
//       isActive: true,
//       isBlocked: false
//     });
//   }

//   if (
//     user.status === 'blocked' ||
//     user.isBlocked === true ||
//     user.isActive === false
//   ) {
//     throw new Error('Your account is blocked or inactive');
//   }

//   // Update login information.
//   user.lastLogin = new Date();

//   user.loginHistory = user.loginHistory || [];

//   user.loginHistory.push({
//     date: new Date(),
//     ipAddress: '',
//     userAgent: ''
//   });

//   // Keep only the latest 20 login records.
//   if (user.loginHistory.length > 20) {
//     user.loginHistory =
//       user.loginHistory.slice(-20);
//   }

//   await user.save();

//   const token = generateAuthToken(user);

//   return {
//     token,
//     user: sanitizeUser(user),
//     role: user.role === 'customer' ? 'user' : user.role,
//     workerProfile: user.workerProfile || null
//   };
// }

// // =====================================================
// // GENERATE AUTH TOKEN
// // =====================================================

// function generateAuthToken(user) {
//   if (!JWT_SECRET) {
//     throw new Error('JWT_SECRET is missing');
//   }

//   return jwt.sign(
//     {
//       id: user._id.toString(),
//       role: user.role === 'customer' ? 'user' : user.role
//     },
//     JWT_SECRET,
//     {
//       expiresIn: JWT_EXPIRES_IN
//     }
//   );
// }

// // =====================================================
// // SANITIZE USER
// // =====================================================

// function sanitizeUser(user) {
//   const data = user.toObject
//     ? user.toObject()
//     : { ...user };

//   delete data.passwordHash;
//   delete data.refreshTokens;
//   delete data.passwordResetToken;
//   delete data.passwordResetExpires;

//   return data;
// }

// // =====================================================
// // REFRESH AUTH
// // =====================================================

// async function refreshAuth(refreshToken) {
//   if (!refreshToken) {
//     throw new Error('Refresh token is required');
//   }

//   const decoded = jwt.verify(
//     refreshToken,
//     JWT_SECRET
//   );

//   const user = await User.findById(decoded.id);

//   if (!user) {
//     throw new Error('User not found');
//   }

//   if (
//     user.status !== 'active' ||
//     user.isBlocked ||
//     user.isActive === false
//   ) {
//     throw new Error('Account is blocked or inactive');
//   }

//   return {
//     token: generateAuthToken(user),
//     user: sanitizeUser(user)
//   };
// }

// // =====================================================
// // LOGOUT
// // =====================================================

// async function logout(userId, refreshToken) {
//   const user = await User.findById(userId);

//   if (!user) {
//     throw new Error('User not found');
//   }

//   if (refreshToken && user.refreshTokens) {
//     user.refreshTokens = user.refreshTokens.filter(
//       item => item.token !== refreshToken
//     );

//     await user.save();
//   }

//   return {
//     message: 'Logged out successfully'
//   };
// }

// // =====================================================
// // GET PROFILE
// // =====================================================

// async function getProfile(userId) {
//   const user = await User.findById(userId);

//   if (!user) {
//     throw new Error('User not found');
//   }

//   return sanitizeUser(user);
// }

// // =====================================================
// // UPDATE USER PROFILE
// // =====================================================

// async function updateUserProfile(userId, updateData = {}) {
//   const user = await User.findById(userId);

//   if (!user) {
//     throw new Error('User not found');
//   }

//   const allowedFields = [
//     'name',
//     'addresses'
//   ];

//   for (const field of allowedFields) {
//     if (Object.prototype.hasOwnProperty.call(updateData, field)) {
//       user[field] = updateData[field];
//     }
//   }

//   // Phone number is not changed here because it is the
//   // verified login identity. A separate phone-change OTP
//   // verification flow should be used for changing it.

//   await user.save();

//   return sanitizeUser(user);
// }

// // =====================================================
// // EXPORTS
// // =====================================================

// module.exports = {
//   sendLoginOTP,
//   verifyLoginOTP,
//   refreshAuth,
//   logout,
//   getProfile,
//   updateUserProfile
// };

const mongoose = require("mongoose");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Worker = require("../models/Worker");

// =====================================================
// CONFIGURATION
// =====================================================

const OTP_EXPIRY_MS = 5 * 60 * 1000;
const OTP_RESEND_WAIT_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const ACCESS_TOKEN_EXPIRES_IN =
  process.env.JWT_EXPIRES_IN || "7d";

const REFRESH_TOKEN_EXPIRES_IN =
  process.env.REFRESH_TOKEN_EXPIRES_IN || "30d";

const REFRESH_TOKEN_EXPIRY_MS =
  30 * 24 * 60 * 60 * 1000;

const JWT_SECRET = process.env.JWT_SECRET;

const TWOFACTOR_API_KEY =
  process.env.TWOFACTOR_API_KEY;

const TWOFACTOR_TEMPLATE =
  process.env.TWOFACTOR_TEMPLATE || "VANI_LOGIN";

const OTP_ENCRYPTION_KEY =
  process.env.OTP_ENCRYPTION_KEY;

// =====================================================
// OTP DATABASE MODEL
// =====================================================

const loginOTPSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    otpHash: {
      type: String,
      required: true,
      select: false,
    },

    encryptedOTP: {
      type: String,
      required: true,
      select: false,
    },

    iv: {
      type: String,
      required: true,
      select: false,
    },

    authTag: {
      type: String,
      required: true,
      select: false,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    lastSentAt: {
      type: Date,
      default: Date.now,
    },

    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },

    used: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

loginOTPSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const LoginOTP =
  mongoose.models.LoginOTP ||
  mongoose.model("LoginOTP", loginOTPSchema);

// =====================================================
// REFRESH SESSION MODEL
// =====================================================

const refreshSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    workerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Worker",
      default: null,
    },

    tokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

refreshSessionSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

refreshSessionSchema.index({
  userId: 1,
  revokedAt: 1,
});

const RefreshSession =
  mongoose.models.RefreshSession ||
  mongoose.model(
    "RefreshSession",
    refreshSessionSchema
  );

// =====================================================
// CUSTOM ERROR HELPER
// =====================================================

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

// =====================================================
// PHONE NUMBER HELPERS
// =====================================================

function normalizePhone(phone) {
  if (!phone) {
    throw createError("Mobile number is required");
  }

  let value = String(phone)
    .trim()
    .replace(/\D/g, "");

  if (value.startsWith("91") && value.length === 12) {
    value = value.substring(2);
  }

  if (!/^[6-9]\d{9}$/.test(value)) {
    throw createError(
      "Please enter a valid Indian mobile number"
    );
  }

  return value;
}

// =====================================================
// JWT SECRET CHECK
// =====================================================

function getJWTSecret() {
  if (!JWT_SECRET) {
    throw createError(
      "JWT_SECRET is missing in environment variables",
      500
    );
  }

  return JWT_SECRET;
}

// =====================================================
// OTP ENCRYPTION KEY
// =====================================================

function getEncryptionKey() {
  if (
    !OTP_ENCRYPTION_KEY ||
    !/^[0-9a-fA-F]{64}$/.test(OTP_ENCRYPTION_KEY)
  ) {
    throw createError(
      "OTP_ENCRYPTION_KEY must be a 64-character hexadecimal key",
      500
    );
  }

  return Buffer.from(OTP_ENCRYPTION_KEY, "hex");
}

// =====================================================
// ENCRYPT OTP
// =====================================================

function encryptOTP(otp) {
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    iv
  );

  let encrypted = cipher.update(
    otp,
    "utf8",
    "hex"
  );

  encrypted += cipher.final("hex");

  return {
    encryptedOTP: encrypted,
    iv: iv.toString("hex"),
    authTag: cipher.getAuthTag().toString("hex"),
  };
}

// =====================================================
// DECRYPT OTP
// =====================================================

function decryptOTP(record) {
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(record.iv, "hex")
  );

  decipher.setAuthTag(
    Buffer.from(record.authTag, "hex")
  );

  let decrypted = decipher.update(
    record.encryptedOTP,
    "hex",
    "utf8"
  );

  decrypted += decipher.final("utf8");

  return decrypted;
}

// =====================================================
// HASH OTP
// =====================================================

function hashOTP(phone, otp) {
  return crypto
    .createHmac("sha256", getEncryptionKey())
    .update(`${phone}:${otp}`)
    .digest("hex");
}

// =====================================================
// HASH REFRESH TOKEN
// =====================================================

function hashRefreshToken(token) {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
}

// =====================================================
// OTP PROVIDER - 2FACTOR
// =====================================================

async function sendOTPThroughProvider(phone, otp) {
  if (!TWOFACTOR_API_KEY) {
    throw createError(
      "2Factor API key is missing",
      500
    );
  }

  const url =
    `https://2factor.in/API/V1/${encodeURIComponent(TWOFACTOR_API_KEY)}` +
    `/SMS/${encodeURIComponent("91" + phone)}` +
    `/${encodeURIComponent(otp)}` +
    `/${encodeURIComponent(TWOFACTOR_TEMPLATE)}`;

  let response;

  try {
    response = await fetch(url, {
      method: "GET",
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    throw createError(
      "Unable to connect to OTP SMS service",
      502
    );
  }

  if (!response.ok) {
    throw createError(
      "OTP SMS service request failed",
      502
    );
  }

  const responseText = await response.text();

  let result;

  try {
    result = JSON.parse(responseText);
  } catch {
    result = responseText;
  }

  if (result && typeof result === "object") {
    const status = String(
      result.Status || result.status || ""
    ).toLowerCase();

    if (
      status === "error" ||
      status === "failed" ||
      status === "failure"
    ) {
      throw createError(
        "OTP SMS could not be sent",
        502
      );
    }
  }

  if (
    typeof result === "string" &&
    /error|failed|failure/i.test(result)
  ) {
    throw createError(
      "OTP SMS could not be sent",
      502
    );
  }

  return result;
}

// =====================================================
// GENERATE OTP
// =====================================================

function generateOTP() {
  return crypto.randomInt(100000, 1000000).toString();
}

// =====================================================
// SEND LOGIN OTP
// =====================================================

async function sendLoginOTP(phoneNumber) {
  const phone = normalizePhone(phoneNumber);
  const now = new Date();

  const existingOTP = await LoginOTP.findOne({
    phone,
  }).select(
    "+otpHash +encryptedOTP +iv +authTag"
  );

  // EXISTING OTP STILL VALID

  if (
    existingOTP &&
    !existingOTP.used &&
    existingOTP.expiresAt > now
  ) {
    const elapsed =
      now.getTime() -
      existingOTP.lastSentAt.getTime();

    if (elapsed < OTP_RESEND_WAIT_MS) {
      const remaining = Math.ceil(
        (OTP_RESEND_WAIT_MS - elapsed) / 1000
      );

      throw createError(
        `Please wait ${remaining} seconds before requesting OTP again`,
        429
      );
    }

    const sameOTP = decryptOTP(existingOTP);

    await sendOTPThroughProvider(
      phone,
      sameOTP
    );

    existingOTP.lastSentAt = now;

    await existingOTP.save();

    return {
      phone,
      message: "OTP resent successfully",
      expiresIn: Math.max(
        0,
        Math.ceil(
          (existingOTP.expiresAt.getTime() -
            now.getTime()) /
            1000
        )
      ),
      resendAfter: 60,
    };
  }

  // GENERATE NEW OTP

  const otp = generateOTP();

  const encrypted = encryptOTP(otp);

  const otpHash = hashOTP(phone, otp);

  // Send SMS before saving OTP.

  await sendOTPThroughProvider(phone, otp);

  const expiresAt = new Date(
    now.getTime() + OTP_EXPIRY_MS
  );

  await LoginOTP.findOneAndUpdate(
    { phone },
    {
      $set: {
        phone,
        otpHash,
        encryptedOTP: encrypted.encryptedOTP,
        iv: encrypted.iv,
        authTag: encrypted.authTag,
        expiresAt,
        lastSentAt: now,
        attempts: 0,
        used: false,
      },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  return {
    phone,
    message: "OTP sent successfully",
    expiresIn: 300,
    resendAfter: 60,
  };
}

// =====================================================
// GENERATE ACCESS TOKEN
// =====================================================

function generateAuthToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: "user",
      tokenType: "access",
    },
    getJWTSecret(),
    {
      expiresIn: ACCESS_TOKEN_EXPIRES_IN,
    }
  );
}

// =====================================================
// GENERATE WORKER ACCESS TOKEN
// =====================================================

function generateWorkerAuthToken(worker, user) {
  return jwt.sign(
    {
      id: worker._id.toString(),
      userId: user._id.toString(),
      role: "worker",
      tokenType: "access",
    },
    getJWTSecret(),
    {
      expiresIn: ACCESS_TOKEN_EXPIRES_IN,
    }
  );
}

// =====================================================
// GENERATE REFRESH TOKEN
// =====================================================

function generateRefreshToken(user, worker = null) {
  return jwt.sign(
    {
      id: user._id.toString(),
      userId: user._id.toString(),
      workerId: worker
        ? worker._id.toString()
        : null,
      role: worker ? "worker" : "user",
      tokenType: "refresh",
      jti: crypto.randomUUID(),
    },
    getJWTSecret(),
    {
      expiresIn: REFRESH_TOKEN_EXPIRES_IN,
    }
  );
}

// =====================================================
// CREATE TOKEN SESSION
// =====================================================

async function createTokenSession(user, worker = null) {
  const accessToken = worker
    ? generateWorkerAuthToken(worker, user)
    : generateAuthToken(user);

  const refreshToken = generateRefreshToken(
    user,
    worker
  );

  await RefreshSession.create({
    userId: user._id,
    workerId: worker ? worker._id : null,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: new Date(
      Date.now() + REFRESH_TOKEN_EXPIRY_MS
    ),
  });

  return {
    token: accessToken,
    refreshToken,
  };
}

// =====================================================
// SANITIZE USER
// =====================================================

function sanitizeUser(user) {
  const data = user.toObject
    ? user.toObject()
    : { ...user };

  delete data.password;
  delete data.passwordHash;
  delete data.refreshTokens;
  delete data.passwordResetToken;
  delete data.passwordResetExpires;

  return data;
}

// =====================================================
// FIND WORKER PROFILE
// =====================================================

async function findWorkerForUser(user) {
  let worker = await Worker.findOne({
    userId: user._id,
  });

  // Support legacy Worker records.

  if (!worker) {
    worker = await Worker.findOne({
      phone: user.phone,
    });
  }

  if (!worker) {
    return null;
  }

  // Prevent linking another User's Worker profile.

  if (
    worker.userId &&
    worker.userId.toString() !== user._id.toString()
  ) {
    throw createError(
      "This Worker profile is linked to another account",
      403
    );
  }

  // Link legacy Worker profile only if unlinked.

  if (!worker.userId) {
    worker.userId = user._id;
    await worker.save();
  }

  // Synchronize User Worker reference.

  if (
    !user.workerProfile ||
    user.workerProfile.toString() !==
      worker._id.toString()
  ) {
    user.workerProfile = worker._id;
    await user.save();
  }

  return worker;
}

// =====================================================
// VERIFY LOGIN OTP
// =====================================================

async function verifyLoginOTP(
  phoneNumber,
  enteredOTP
) {
  const phone = normalizePhone(phoneNumber);

  const otp = String(
    enteredOTP || ""
  ).trim();

  if (!/^\d{6}$/.test(otp)) {
    throw createError(
      "Please enter a valid 6-digit OTP"
    );
  }

  // FIND OTP RECORD

  const record = await LoginOTP.findOne({
    phone,
  }).select("+otpHash");

  if (!record) {
    throw createError(
      "OTP not found. Please request a new OTP"
    );
  }

  if (record.used) {
    throw createError(
      "OTP has already been used"
    );
  }

  if (record.expiresAt <= new Date()) {
    await LoginOTP.deleteOne({
      _id: record._id,
    });

    throw createError(
      "OTP has expired. Please request a new OTP"
    );
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    await LoginOTP.deleteOne({
      _id: record._id,
    });

    throw createError(
      "Maximum OTP attempts exceeded"
    );
  }

  // VERIFY OTP HASH

  const submittedHash = hashOTP(
    phone,
    otp
  );

  const storedHash = Buffer.from(
    record.otpHash,
    "hex"
  );

  const receivedHash = Buffer.from(
    submittedHash,
    "hex"
  );

  const isValid =
    storedHash.length === receivedHash.length &&
    crypto.timingSafeEqual(
      storedHash,
      receivedHash
    );

  if (!isValid) {
    const updatedRecord =
      await LoginOTP.findOneAndUpdate(
        {
          _id: record._id,
          used: false,
          attempts: {
            $lt: MAX_OTP_ATTEMPTS,
          },
        },
        {
          $inc: {
            attempts: 1,
          },
        },
        {
          new: true,
        }
      );

    if (!updatedRecord) {
      throw createError(
        "Maximum OTP attempts exceeded"
      );
    }

    if (
      updatedRecord.attempts >=
      MAX_OTP_ATTEMPTS
    ) {
      await LoginOTP.deleteOne({
        _id: record._id,
      });

      throw createError(
        "Maximum OTP attempts exceeded"
      );
    }

    throw createError("Incorrect OTP");
  }

  // ATOMICALLY CONSUME OTP

  const consumedOTP = await LoginOTP.deleteOne({
    _id: record._id,
    otpHash: record.otpHash,
    used: false,
    expiresAt: {
      $gt: new Date(),
    },
  });

  if (consumedOTP.deletedCount !== 1) {
    throw createError(
      "OTP has already been used or expired"
    );
  }

  // FIND OR CREATE USER

  let user = await User.findOne({
    phone,
  });

  if (!user) {
    try {
      user = await User.create({
        phone,
        name: "",
        role: "user",
        status: "active",
        isActive: true,
        isBlocked: false,
      });
    } catch (error) {
      if (error.code === 11000) {
        user = await User.findOne({
          phone,
        });
      } else {
        throw error;
      }
    }
  }

  if (!user) {
    throw createError(
      "Unable to create or find your account",
      500
    );
  }

  // CHECK USER STATUS

  if (
    user.status === "blocked" ||
    user.isBlocked === true ||
    user.isActive === false
  ) {
    throw createError(
      "Your account is blocked or inactive",
      403
    );
  }

  // UPDATE USER LOGIN HISTORY

  user.lastLogin = new Date();

  user.loginHistory =
    user.loginHistory || [];

  user.loginHistory.push({
    date: new Date(),
    ipAddress: "",
    userAgent: "",
  });

  if (user.loginHistory.length > 20) {
    user.loginHistory =
      user.loginHistory.slice(-20);
  }

  await user.save();

  // FIND WORKER PROFILE

  const worker = await findWorkerForUser(user);

  // BLOCKED WORKER

  if (worker && worker.status === "blocked") {
    throw createError(
      "Your Worker account is blocked",
      403
    );
  }

  // APPROVED WORKER LOGIN

  if (worker && worker.status === "approved") {
    worker.lastLogin = new Date();

    await worker.save();

    const tokens = await createTokenSession(
      user,
      worker
    );

    return {
      ...tokens,
      user: sanitizeUser(user),
      role: "worker",
      workerProfile: worker,
    };
  }

  // NORMAL USER LOGIN
  // Pending and rejected workers remain in User flow.

  const tokens = await createTokenSession(user);

  return {
    ...tokens,
    user: sanitizeUser(user),
    role: "user",
    workerProfile:
      worker || user.workerProfile || null,
  };
}

// =====================================================
// REFRESH AUTH
// =====================================================

async function refreshAuth(refreshToken) {
  if (!refreshToken) {
    throw createError(
      "Refresh token is required"
    );
  }

  let decoded;

  try {
    decoded = jwt.verify(
      refreshToken,
      getJWTSecret()
    );
  } catch (error) {
    throw createError(
      "Invalid or expired refresh token",
      401
    );
  }

  if (decoded.tokenType !== "refresh") {
    throw createError(
      "Access token cannot be used as a refresh token",
      401
    );
  }

  if (!decoded.userId || !decoded.jti) {
    throw createError(
      "Invalid refresh token",
      401
    );
  }

  const tokenHash = hashRefreshToken(
    refreshToken
  );

  // ATOMICALLY REVOKE OLD SESSION.
  // Only one refresh request can consume this token.

  const oldSession =
    await RefreshSession.findOneAndUpdate(
      {
        tokenHash,
        userId: decoded.userId,
        revokedAt: null,
        expiresAt: {
          $gt: new Date(),
        },
      },
      {
        $set: {
          revokedAt: new Date(),
        },
      },
      {
        new: true,
      }
    );

  if (!oldSession) {
    throw createError(
      "Refresh token has already been used or revoked",
      401
    );
  }

  const user = await User.findById(
    decoded.userId
  );

  if (
    !user ||
    user.status === "blocked" ||
    user.isBlocked === true ||
    user.isActive === false
  ) {
    throw createError(
      "User account is blocked or inactive",
      403
    );
  }

  let worker = null;

  if (decoded.role === "worker") {
    worker = await Worker.findById(
      decoded.workerId
    );

    if (
      !worker ||
      worker.status !== "approved" ||
      !worker.userId ||
      worker.userId.toString() !== user._id.toString()
    ) {
      throw createError(
        "Worker account is not approved or linked",
        403
      );
    }
  } else if (
    decoded.role !== "user" &&
    decoded.role !== "customer"
  ) {
    throw createError(
      "Invalid account role",
      401
    );
  }

  // CREATE ROTATED TOKEN SESSION

  const tokens = await createTokenSession(
    user,
    worker
  );

  return {
    ...tokens,
    user: sanitizeUser(user),
    role: worker ? "worker" : "user",
    workerProfile:
      worker || user.workerProfile || null,
  };
}

// =====================================================
// LOGOUT
// =====================================================

async function logout(userId, refreshToken) {
  if (!userId) {
    throw createError(
      "User ID is required"
    );
  }

  if (!mongoose.isValidObjectId(userId)) {
    throw createError(
      "Invalid User ID"
    );
  }

  const user = await User.findById(userId);

  if (!user) {
    throw createError(
      "User not found",
      404
    );
  }

  if (refreshToken) {
    let decoded;

    try {
      decoded = jwt.verify(
        refreshToken,
        getJWTSecret()
      );
    } catch (error) {
      throw createError(
        "Invalid or expired refresh token",
        401
      );
    }

    if (
      decoded.tokenType !== "refresh" ||
      decoded.userId !== user._id.toString()
    ) {
      throw createError(
        "Refresh token does not belong to this account",
        403
      );
    }

    await RefreshSession.updateOne(
      {
        userId: user._id,
        tokenHash: hashRefreshToken(refreshToken),
        revokedAt: null,
      },
      {
        $set: {
          revokedAt: new Date(),
        },
      }
    );
  }

  return {
    message: "Logged out successfully",
  };
}

// =====================================================
// GET PROFILE
// =====================================================

async function getProfile(userId) {
  if (!mongoose.isValidObjectId(userId)) {
    throw createError(
      "Invalid User ID"
    );
  }

  const user = await User.findById(userId);

  if (!user) {
    throw createError(
      "User not found",
      404
    );
  }

  return sanitizeUser(user);
}

// =====================================================
// UPDATE USER PROFILE
// =====================================================

async function updateUserProfile(
  userId,
  updateData = {}
) {
  if (!mongoose.isValidObjectId(userId)) {
    throw createError(
      "Invalid User ID"
    );
  }

  const user = await User.findById(userId);

  if (!user) {
    throw createError(
      "User not found",
      404
    );
  }

  const allowedFields = [
    "name",
    "addresses",
  ];

  for (const field of allowedFields) {
    if (
      Object.prototype.hasOwnProperty.call(
        updateData,
        field
      )
    ) {
      user[field] = updateData[field];
    }
  }

  // Phone changes must use a separate OTP verification flow.

  await user.save();

  return sanitizeUser(user);
}

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  sendLoginOTP,
  verifyLoginOTP,
  refreshAuth,
  logout,
  getProfile,
  updateUserProfile,
};
