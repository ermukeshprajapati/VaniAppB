// // const mongoose = require("mongoose");


// // const userSchema = new mongoose.Schema(

// //   {

// //     name: {

// //       type: String,

// //       required: true,

// //       trim: true

// //     },


// //     email: {

// //       type: String,

// //       required: true,

// //       unique: true,

// //       lowercase: true,

// //       trim: true

// //     },


// //     phone: {

// //       type: String,

// //       required: true,

// //       trim: true

// //     },


// //     passwordHash: {

// //       type: String,

// //       required: true

// //     },



// //     refreshTokens: [

// //       {

// //         tokenHash: String,

// //         createdAt: {

// //           type: Date,

// //           default: Date.now

// //         }

// //       }

// //     ],



// //     passwordResetToken: String,


// //     passwordResetExpires: Date,



// //     role: {

// //       type: String,

// //       enum: [

// //         "customer",

// //         "admin"

// //       ],

// //       default: "customer"

// //     },



// //     status: {

// //       type: String,

// //       enum: [

// //         "active",

// //         "blocked"

// //       ],

// //       default: "active"

// //     },



// //     addresses: [

// //       {

// //         houseNo: String,

// //         landmark: String,

// //         street: String,

// //         city: String,

// //         state: String,

// //         pincode: String,


// //         isDefault: {

// //           type: Boolean,

// //           default: false

// //         }

// //       }

// //     ]


// //   },

// //   {

// //     timestamps: true

// //   });



// // module.exports =

// //   mongoose.models.User ||

// //   mongoose.model("User", userSchema);




const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const addressSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      trim: true,
      default: ''
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    addressLine1: {
      type: String,
      trim: true,
      default: ''
    },
    addressLine2: {
      type: String,
      trim: true,
      default: ''
    },
    city: {
      type: String,
      trim: true,
      default: ''
    },
    state: {
      type: String,
      trim: true,
      default: ''
    },
    pincode: {
      type: String,
      trim: true,
      default: ''
    },
    landmark: {
      type: String,
      trim: true,
      default: ''
    },
    isDefault: {
      type: Boolean,
      default: false
    }
  },
  { _id: true }
);

const refreshTokenSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    expiresAt: {
      type: Date,
      default: null
    }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: ''
    },

    // Phone number is the primary login identity.
    phone: {
      type: String,
      required: [true, 'Mobile number is required'],
      unique: true,
      trim: true,
      index: true
    },

    // Kept optional for compatibility with existing profile data.
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
      sparse: true
    },

    // Password is no longer required for OTP authentication.
    // Kept optional for compatibility with older records.
    passwordHash: {
      type: String,
      select: false,
      default: undefined
    },

    role: {
      type: String,
      enum: ['user', 'customer', 'admin'],
      default: 'user'
    },

    status: {
      type: String,
      enum: ['active', 'blocked'],
      default: 'active'
    },

    // Link to the worker profile belonging to this same user.
    workerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Worker',
      default: null
    },

    addresses: {
      type: [addressSchema],
      default: []
    },

    refreshTokens: {
      type: [refreshTokenSchema],
      default: []
    },

    // Retained for compatibility with existing database records.
    passwordResetToken: {
      type: String,
      default: undefined,
      select: false
    },

    passwordResetExpires: {
      type: Date,
      default: undefined,
      select: false
    },

    lastLogin: {
      type: Date,
      default: null
    },

    loginHistory: [
      {
        date: {
          type: Date,
          default: Date.now
        },
        ipAddress: {
          type: String,
          default: ''
        },
        userAgent: {
          type: String,
          default: ''
        }
      }
    ],

    isActive: {
      type: Boolean,
      default: true
    },

    isBlocked: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Normalize phone number before saving.
userSchema.pre('save', function (next) {
  if (this.phone) {
    this.phone = this.phone.trim().replace(/\s+/g, '');
  }

  if (this.email) {
    this.email = this.email.trim().toLowerCase();
  }

  next();
});

// Retained for compatibility with older password-based records.
// New OTP login does not use this method.
userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.passwordHash || !enteredPassword) {
    return false;
  }

  return bcrypt.compare(enteredPassword, this.passwordHash);
};

// Remove sensitive information from JSON responses.
userSchema.methods.toJSON = function () {
  const user = this.toObject();

  delete user.passwordHash;
  delete user.refreshTokens;
  delete user.passwordResetToken;
  delete user.passwordResetExpires;

  return user;
};

const User = mongoose.model('User', userSchema);

module.exports = User;













// const mongoose = require('mongoose');
// const bcrypt = require('bcryptjs');

// // =====================================================
// // PHONE NORMALIZATION
// // =====================================================

// function normalizePhone(phone) {
//   if (!phone) return '';

//   let value = String(phone).trim().replace(/\D/g, '');

//   if (value.startsWith('91') && value.length === 12) {
//     value = value.substring(2);
//   }

//   return value;
// }

// // =====================================================
// // ADDRESS SCHEMA
// // =====================================================

// const addressSchema = new mongoose.Schema(
//   {
//     fullName: {
//       type: String,
//       trim: true,
//       default: ''
//     },
//     phone: {
//       type: String,
//       trim: true,
//       default: ''
//     },
//     addressLine1: {
//       type: String,
//       trim: true,
//       default: ''
//     },
//     addressLine2: {
//       type: String,
//       trim: true,
//       default: ''
//     },
//     city: {
//       type: String,
//       trim: true,
//       default: ''
//     },
//     state: {
//       type: String,
//       trim: true,
//       default: ''
//     },
//     pincode: {
//       type: String,
//       trim: true,
//       default: ''
//     },
//     landmark: {
//       type: String,
//       trim: true,
//       default: ''
//     },
//     isDefault: {
//       type: Boolean,
//       default: false
//     }
//   },
//   {
//     _id: true
//   }
// );

// // =====================================================
// // REFRESH TOKEN SCHEMA
// // =====================================================

// const refreshTokenSchema = new mongoose.Schema(
//   {
//     token: {
//       type: String,
//       required: true
//     },
//     createdAt: {
//       type: Date,
//       default: Date.now
//     },
//     expiresAt: {
//       type: Date,
//       default: null
//     }
//   },
//   {
//     _id: false
//   }
// );

// // =====================================================
// // LOGIN HISTORY SCHEMA
// // =====================================================

// const loginHistorySchema = new mongoose.Schema(
//   {
//     date: {
//       type: Date,
//       default: Date.now
//     },
//     ipAddress: {
//       type: String,
//       default: ''
//     },
//     userAgent: {
//       type: String,
//       default: ''
//     }
//   },
//   {
//     _id: false
//   }
// );

// // =====================================================
// // USER SCHEMA
// // =====================================================

// const userSchema = new mongoose.Schema(
//   {
//     name: {
//       type: String,
//       trim: true,
//       default: ''
//     },

//     // Phone is the primary login identity.
//     phone: {
//       type: String,
//       required: [true, 'Mobile number is required'],
//       unique: true,
//       trim: true
//     },

//     // Optional legacy/profile field.
//     email: {
//       type: String,
//       trim: true,
//       lowercase: true,
//       default: null
//     },

//     // Retained only for legacy compatibility.
//     // OTP authentication does not use passwords.
//     passwordHash: {
//       type: String,
//       select: false,
//       default: undefined
//     },

//     role: {
//       type: String,
//       enum: ['user', 'customer', 'admin'],
//       default: 'user'
//     },

//     status: {
//       type: String,
//       enum: ['active', 'blocked'],
//       default: 'active'
//     },

//     // Linked Worker profile for the same phone account.
//     workerProfile: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'Worker',
//       default: null
//     },

//     addresses: {
//       type: [addressSchema],
//       default: []
//     },

//     refreshTokens: {
//       type: [refreshTokenSchema],
//       default: []
//     },

//     // Legacy password reset fields.
//     passwordResetToken: {
//       type: String,
//       default: undefined,
//       select: false
//     },

//     passwordResetExpires: {
//       type: Date,
//       default: undefined,
//       select: false
//     },

//     lastLogin: {
//       type: Date,
//       default: null
//     },

//     loginHistory: {
//       type: [loginHistorySchema],
//       default: []
//     },

//     isActive: {
//       type: Boolean,
//       default: true
//     },

//     isBlocked: {
//       type: Boolean,
//       default: false
//     }
//   },
//   {
//     timestamps: true,
//     versionKey: false
//   }
// );

// // =====================================================
// // NORMALIZE DATA BEFORE SAVE
// // =====================================================

// userSchema.pre('save', function (next) {
//   if (this.phone) {
//     this.phone = normalizePhone(this.phone);
//   }

//   if (this.email) {
//     this.email = this.email.trim().toLowerCase();
//   }

//   next();
// });

// // =====================================================
// // PASSWORD COMPATIBILITY
// // =====================================================

// userSchema.methods.matchPassword = async function (
//   enteredPassword
// ) {
//   if (!this.passwordHash || !enteredPassword) {
//     return false;
//   }

//   return bcrypt.compare(
//     enteredPassword,
//     this.passwordHash
//   );
// };

// // =====================================================
// // REMOVE SENSITIVE INFORMATION FROM JSON
// // =====================================================

// userSchema.methods.toJSON = function () {
//   const user = this.toObject();

//   delete user.password;
//   delete user.passwordHash;
//   delete user.refreshTokens;
//   delete user.passwordResetToken;
//   delete user.passwordResetExpires;

//   return user;
// };

// // =====================================================
// // INDEXES
// // =====================================================

// // Phone uniqueness is already declared in the schema.
// // Do not declare another duplicate phone index.

// // =====================================================
// // MODEL EXPORT
// // =====================================================

// const User =
//   mongoose.models.User ||
//   mongoose.model('User', userSchema);

// module.exports = User;
