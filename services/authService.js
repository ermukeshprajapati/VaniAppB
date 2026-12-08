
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







const mongoose = require('mongoose');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const Worker = require('../models/Worker');

// =====================================================
// CONFIGURATION
// =====================================================

const OTP_EXPIRY_MS = 5 * 60 * 1000;
const OTP_RESEND_WAIT_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

const TWOFACTOR_API_KEY = process.env.TWOFACTOR_API_KEY;
const TWOFACTOR_TEMPLATE =
  process.env.TWOFACTOR_TEMPLATE || 'VANI_LOGIN';

const OTP_ENCRYPTION_KEY = process.env.OTP_ENCRYPTION_KEY;

// =====================================================
// OTP DATABASE MODEL
// =====================================================

const loginOTPSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      index: true
    },

    otpHash: {
      type: String,
      required: true,
      select: false
    },

    encryptedOTP: {
      type: String,
      required: true,
      select: false
    },

    iv: {
      type: String,
      required: true,
      select: false
    },

    authTag: {
      type: String,
      required: true,
      select: false
    },

    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }
    },

    lastSentAt: {
      type: Date,
      default: Date.now
    },

    attempts: {
      type: Number,
      default: 0
    },

    used: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

const LoginOTP =
  mongoose.models.LoginOTP ||
  mongoose.model('LoginOTP', loginOTPSchema);

// =====================================================
// PHONE NUMBER HELPERS
// =====================================================

function normalizePhone(phone) {
  if (!phone) {
    throw new Error('Mobile number is required');
  }

  let value = String(phone).trim().replace(/[\s-]/g, '');

  if (value.startsWith('+91')) {
    value = value.substring(3);
  } else if (value.startsWith('91') && value.length === 12) {
    value = value.substring(2);
  }

  if (!/^[6-9]\d{9}$/.test(value)) {
    throw new Error('Please enter a valid Indian mobile number');
  }

  return value;
}

// =====================================================
// JWT SECRET CHECK
// =====================================================

function getJWTSecret() {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is missing in environment variables');
  }

  return JWT_SECRET;
}

// =====================================================
// OTP ENCRYPTION
// =====================================================

function getEncryptionKey() {
  if (
    !OTP_ENCRYPTION_KEY ||
    !/^[0-9a-fA-F]{64}$/.test(OTP_ENCRYPTION_KEY)
  ) {
    throw new Error(
      'OTP_ENCRYPTION_KEY must be a 64-character hexadecimal key'
    );
  }

  return Buffer.from(OTP_ENCRYPTION_KEY, 'hex');
}

function encryptOTP(otp) {
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(
    'aes-256-gcm',
    getEncryptionKey(),
    iv
  );

  let encrypted = cipher.update(otp, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  return {
    encryptedOTP: encrypted,
    iv: iv.toString('hex'),
    authTag: cipher.getAuthTag().toString('hex')
  };
}

function decryptOTP(record) {
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    getEncryptionKey(),
    Buffer.from(record.iv, 'hex')
  );

  decipher.setAuthTag(
    Buffer.from(record.authTag, 'hex')
  );

  let decrypted = decipher.update(
    record.encryptedOTP,
    'hex',
    'utf8'
  );

  decrypted += decipher.final('utf8');

  return decrypted;
}

function hashOTP(phone, otp) {
  return crypto
    .createHmac('sha256', getEncryptionKey())
    .update(`${phone}:${otp}`)
    .digest('hex');
}

// =====================================================
// OTP PROVIDER - 2FACTOR
// =====================================================

async function sendOTPThroughProvider(phone, otp) {
  if (!TWOFACTOR_API_KEY) {
    throw new Error('2Factor API key is missing');
  }

  const url =
    `https://2factor.in/API/V1/${encodeURIComponent(TWOFACTOR_API_KEY)}` +
    `/SMS/${encodeURIComponent('91' + phone)}` +
    `/${encodeURIComponent(otp)}` +
    `/${encodeURIComponent(TWOFACTOR_TEMPLATE)}`;

  const response = await fetch(url, {
    method: 'GET',
    signal: AbortSignal.timeout(15000)
  });

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error('OTP SMS service request failed');
  }

  let result;

  try {
    result = JSON.parse(responseText);
  } catch {
    result = responseText;
  }

  if (result && typeof result === 'object') {
    const status = String(
      result.Status || result.status || ''
    ).toLowerCase();

    if (
      status === 'error' ||
      status === 'failed' ||
      status === 'failure'
    ) {
      throw new Error('OTP SMS could not be sent');
    }
  }

  if (
    typeof result === 'string' &&
    /error|failed|failure/i.test(result)
  ) {
    throw new Error('OTP SMS could not be sent');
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

  const existingOTP = await LoginOTP.findOne({ phone })
    .select('+otpHash +encryptedOTP +iv +authTag');

  // Existing OTP is still valid.
  if (
    existingOTP &&
    !existingOTP.used &&
    existingOTP.expiresAt > now
  ) {
    const elapsed =
      now.getTime() - existingOTP.lastSentAt.getTime();

    if (elapsed < OTP_RESEND_WAIT_MS) {
      const remaining = Math.ceil(
        (OTP_RESEND_WAIT_MS - elapsed) / 1000
      );

      const error = new Error(
        `Please wait ${remaining} seconds before requesting OTP again`
      );

      error.statusCode = 429;
      throw error;
    }

    // Resend the same OTP while it is valid.
    const sameOTP = decryptOTP(existingOTP);

    await sendOTPThroughProvider(phone, sameOTP);

    existingOTP.lastSentAt = now;
    await existingOTP.save();

    return {
      phone,
      message: 'OTP resent successfully',
      expiresIn: Math.max(
        0,
        Math.ceil(
          (existingOTP.expiresAt.getTime() - now.getTime()) / 1000
        )
      ),
      resendAfter: 60
    };
  }

  // Generate a new OTP.
  const otp = generateOTP();
  const encrypted = encryptOTP(otp);
  const otpHash = hashOTP(phone, otp);

  // Send SMS before saving the new OTP.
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
        used: false
      }
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  );

  return {
    phone,
    message: 'OTP sent successfully',
    expiresIn: 300,
    resendAfter: 60
  };
}

// =====================================================
// USER AUTH TOKEN
// =====================================================

function generateAuthToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: 'user'
    },
    getJWTSecret(),
    {
      expiresIn: JWT_EXPIRES_IN
    }
  );
}

// =====================================================
// WORKER AUTH TOKEN
// =====================================================

function generateWorkerAuthToken(worker, user) {
  return jwt.sign(
    {
      id: worker._id.toString(),
      userId: user._id.toString(),
      role: 'worker'
    },
    getJWTSecret(),
    {
      expiresIn: JWT_EXPIRES_IN
    }
  );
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
    userId: user._id
  });

  // Support older Worker records that may not have userId.
  if (!worker) {
    worker = await Worker.findOne({
      phone: user.phone
    });
  }

  if (!worker) {
    return null;
  }

  // Link legacy Worker profile to this User account.
  if (!worker.userId) {
    worker.userId = user._id;
    await worker.save();
  }

  return worker;
}

// =====================================================
// VERIFY LOGIN OTP
// =====================================================

async function verifyLoginOTP(phoneNumber, enteredOTP) {
  const phone = normalizePhone(phoneNumber);
  const otp = String(enteredOTP || '').trim();

  if (!/^\d{6}$/.test(otp)) {
    throw new Error('Please enter a valid 6-digit OTP');
  }

  const record = await LoginOTP.findOne({ phone })
    .select('+otpHash');

  if (!record || record.used) {
    throw new Error('OTP not found. Please request a new OTP');
  }

  if (record.expiresAt <= new Date()) {
    await LoginOTP.deleteOne({ _id: record._id });

    throw new Error('OTP has expired. Please request a new OTP');
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    await LoginOTP.deleteOne({ _id: record._id });

    throw new Error('Maximum OTP attempts exceeded');
  }

  const submittedHash = hashOTP(phone, otp);

  const storedHash = Buffer.from(record.otpHash, 'hex');
  const receivedHash = Buffer.from(submittedHash, 'hex');

  const isValid =
    storedHash.length === receivedHash.length &&
    crypto.timingSafeEqual(storedHash, receivedHash);

  if (!isValid) {
    record.attempts += 1;
    await record.save();

    throw new Error('Incorrect OTP');
  }

  // Atomically consume OTP to prevent reuse.
  const consumedOTP = await LoginOTP.deleteOne({
    _id: record._id,
    otpHash: record.otpHash,
    used: false
  });

  if (consumedOTP.deletedCount !== 1) {
    throw new Error('OTP has already been used. Please login again');
  }

  // Find existing User.
  let user = await User.findOne({ phone });

  // Automatically create User for a new mobile number.
  if (!user) {
    try {
      user = await User.create({
        phone,
        name: '',
        role: 'user',
        status: 'active',
        isActive: true,
        isBlocked: false
      });
    } catch (error) {
      // Handle simultaneous registration requests.
      if (error.code === 11000) {
        user = await User.findOne({ phone });
      } else {
        throw error;
      }
    }
  }

  if (!user) {
    throw new Error('Unable to create or find your account');
  }

  // Blocked or inactive User cannot login.
  if (
    user.status === 'blocked' ||
    user.isBlocked === true ||
    user.isActive === false
  ) {
    throw new Error('Your account is blocked or inactive');
  }

  // Update User login information.
  user.lastLogin = new Date();

  user.loginHistory = user.loginHistory || [];

  user.loginHistory.push({
    date: new Date(),
    ipAddress: '',
    userAgent: ''
  });

  if (user.loginHistory.length > 20) {
    user.loginHistory = user.loginHistory.slice(-20);
  }

  await user.save();

  // Find linked Worker profile.
  const worker = await findWorkerForUser(user);

  // Blocked Worker cannot login through User account either.
  if (worker && worker.status === 'blocked') {
    throw new Error('Your Worker account is blocked');
  }

  // Approved Worker gets Worker token.
  if (worker && worker.status === 'approved') {
    worker.lastLogin = new Date();
    await worker.save();

    return {
      token: generateWorkerAuthToken(worker, user),
      user: sanitizeUser(user),
      role: 'worker',
      workerProfile: worker
    };
  }

  // Pending or rejected Worker continues as normal User.
  // Rejected Worker can reapply from the User Profile.
  const token = generateAuthToken(user);

  return {
    token,
    user: sanitizeUser(user),
    role: 'user',
    workerProfile: worker || user.workerProfile || null
  };
}

// =====================================================
// REFRESH AUTH
// =====================================================

async function refreshAuth(refreshToken) {
  if (!refreshToken) {
    throw new Error('Refresh token is required');
  }

  const decoded = jwt.verify(
    refreshToken,
    getJWTSecret()
  );

  // Refresh Worker session.
  if (decoded.role === 'worker') {
    const worker = await Worker.findById(decoded.id);

    if (!worker) {
      throw new Error('Worker account not found');
    }

    if (worker.status === 'blocked') {
      throw new Error('Worker account is blocked');
    }

    if (worker.status !== 'approved') {
      throw new Error('Worker account is not approved');
    }

    const user = await User.findById(
      decoded.userId || worker.userId
    );

    if (
      !user ||
      user.status === 'blocked' ||
      user.isBlocked === true ||
      user.isActive === false
    ) {
      throw new Error('User account is blocked or inactive');
    }

    return {
      token: generateWorkerAuthToken(worker, user),
      user: sanitizeUser(user),
      role: 'worker',
      workerProfile: worker
    };
  }

  // Refresh normal User session.
  const user = await User.findById(decoded.id);

  if (!user) {
    throw new Error('User not found');
  }

  if (
    user.status === 'blocked' ||
    user.isBlocked === true ||
    user.isActive === false
  ) {
    throw new Error('Account is blocked or inactive');
  }

  return {
    token: generateAuthToken(user),
    user: sanitizeUser(user),
    role: 'user',
    workerProfile: user.workerProfile || null
  };
}

// =====================================================
// LOGOUT
// =====================================================

async function logout(userId, refreshToken) {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error('User not found');
  }

  if (refreshToken && user.refreshTokens) {
    user.refreshTokens = user.refreshTokens.filter(
      item => item.token !== refreshToken
    );

    await user.save();
  }

  return {
    message: 'Logged out successfully'
  };
}

// =====================================================
// GET PROFILE
// =====================================================

async function getProfile(userId) {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error('User not found');
  }

  return sanitizeUser(user);
}

// =====================================================
// UPDATE USER PROFILE
// =====================================================

async function updateUserProfile(userId, updateData = {}) {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error('User not found');
  }

  const allowedFields = [
    'name',
    'addresses'
  ];

  for (const field of allowedFields) {
    if (
      Object.prototype.hasOwnProperty.call(updateData, field)
    ) {
      user[field] = updateData[field];
    }
  }

  // Phone number cannot be changed without OTP verification.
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
  updateUserProfile
};
