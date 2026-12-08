// // const mongoose = require("mongoose");

// // const workerSchema = new mongoose.Schema(
// //   {
// //     // =====================================================
// //     // BASIC INFORMATION
// //     // =====================================================

// //     name: {
// //       type: String,
// //       required: true,
// //       trim: true,
// //     },

// //     phone: {
// //       type: String,
// //       required: true,
// //       trim: true,
// //     },

// //     email: {
// //       type: String,
// //       required: true,
// //       unique: true,
// //       trim: true,
// //       lowercase: true,
// //     },

// //     // =====================================================
// //     // WORKER PASSWORD
// //     // =====================================================
// //     // IMPORTANT:
// //     // Password plain text mein kabhi save nahi hoga.
// //     // Registration par bcrypt hash save hoga.
// //     // Login mein .select("+passwordHash") use hoga.
// //     // =====================================================

// //     passwordHash: {
// //       type: String,
// //       required: true,
// //       select: false,
// //       trim: true,
// //     },

// //     // =====================================================
// //     // PROFILE
// //     // =====================================================

// //     profileImage: {
// //       type: String,
// //       default: "",
// //     },

// //     address: {
// //       type: String,
// //       default: "",
// //       trim: true,
// //     },

// //     city: {
// //       type: String,
// //       default: "",
// //       trim: true,
// //     },

// //     state: {
// //       type: String,
// //       default: "",
// //       trim: true,
// //     },

// //     pincode: {
// //       type: String,
// //       default: "",
// //       trim: true,
// //     },

// //     // =====================================================
// //     // SERVICES
// //     // =====================================================

// //     serviceCategory: [
// //       {
// //         type: mongoose.Schema.Types.ObjectId,
// //         ref: "Service",
// //       },
// //     ],

// //     experience: {
// //       type: Number,
// //       default: 0,
// //       min: 0,
// //     },

// //     // =====================================================
// //     // KYC
// //     // =====================================================

// //     kycDocuments: {
// //       aadhaar: {
// //         type: String,
// //         default: "",
// //       },

// //       pan: {
// //         type: String,
// //         default: "",
// //       },

// //       certificate: {
// //         type: String,
// //         default: "",
// //       },
// //     },

// //     // =====================================================
// //     // AVAILABILITY
// //     // =====================================================

// //     availabilityStatus: {
// //       type: String,
// //       enum: ["ON", "OFF"],
// //       default: "OFF",
// //     },

// //     // =====================================================
// //     // ACCOUNT STATUS
// //     // =====================================================

// //     status: {
// //       type: String,
// //       enum: [
// //         "pending",
// //         "approved",
// //         "rejected",
// //         "blocked",
// //       ],
// //       default: "pending",
// //     },

// //     // =====================================================
// //     // JOB STATISTICS
// //     // =====================================================

// //     totalJobs: {
// //       type: Number,
// //       default: 0,
// //       min: 0,
// //     },

// //     completedJobs: {
// //       type: Number,
// //       default: 0,
// //       min: 0,
// //     },

// //     rating: {
// //       type: Number,
// //       default: 0,
// //       min: 0,
// //       max: 5,
// //     },
// //     totalReviews: {
// //       type: Number,
// //       default: 0,
// //       min: 0,
// // },

// //     // =====================================================
// //     // ROLE
// //     // =====================================================

// //     role: {
// //       type: String,
// //       enum: ["worker"],
// //       default: "worker",
// //     },

// //     // =====================================================
// //     // LOCATION
// //     // =====================================================

// //     location: {
// //       type: {
// //         type: String,
// //         enum: ["Point"],
// //         default: "Point",
// //       },

// //       coordinates: {
// //         type: [Number],
// //         default: [0, 0],
// //       },
// //     },
// //   },
// //   {
// //     timestamps: true,
// //   }
// // );

// // // =====================================================
// // // GEO LOCATION INDEX
// // // =====================================================





    
// // workerSchema.index({
// //   location: "2dsphere",
// // });

// // // =====================================================
// // // EXPORT MODEL SAFELY
// // // =====================================================

// // module.exports =
// //   mongoose.models.Worker ||
// //   mongoose.model("Worker", workerSchema);







// const mongoose = require("mongoose");

// // =====================================================
// // KYC DOCUMENT SCHEMA
// // =====================================================

// const kycDocumentsSchema = new mongoose.Schema(
//   {
//     aadhaar: {
//       type: String,
//       default: "",
//       trim: true,
//     },

//     pan: {
//       type: String,
//       default: "",
//       trim: true,
//     },

//     certificate: {
//       type: String,
//       default: "",
//       trim: true,
//     },
//   },
//   {
//     _id: false,
//   }
// );

// // =====================================================
// // LOCATION SCHEMA
// // =====================================================

// const locationSchema = new mongoose.Schema(
//   {
//     type: {
//       type: String,
//       enum: ["Point"],
//       default: "Point",
//     },

//     coordinates: {
//       type: [Number],
//       default: [0, 0],
//       validate: {
//         validator: function (coordinates) {
//           if (!Array.isArray(coordinates)) {
//             return false;
//           }

//           if (coordinates.length !== 2) {
//             return false;
//           }

//           const longitude = Number(coordinates[0]);
//           const latitude = Number(coordinates[1]);

//           return (
//             Number.isFinite(longitude) &&
//             Number.isFinite(latitude) &&
//             longitude >= -180 &&
//             longitude <= 180 &&
//             latitude >= -90 &&
//             latitude <= 90
//           );
//         },
//         message:
//           "Location coordinates must be valid [longitude, latitude].",
//       },
//     },
//   },
//   {
//     _id: false,
//   }
// );

// // =====================================================
// // WORKER SCHEMA
// // =====================================================

// const workerSchema = new mongoose.Schema(
//   {
//     // =================================================
//     // LINK WITH USER ACCOUNT
//     // =================================================

//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       default: null,
//       index: true,
//     },

//     // =================================================
//     // BASIC INFORMATION
//     // =================================================

//     name: {
//       type: String,
//       required: [true, "Worker name is required"],
//       trim: true,
//     },

//     phone: {
//       type: String,
//       required: [true, "Worker phone number is required"],
//       trim: true,
//       index: true,
//     },

//     // Email is optional because login uses mobile OTP.
//     email: {
//       type: String,
//       trim: true,
//       lowercase: true,
//       default: null,
//       sparse: true,
//     },

//     // Password is no longer required for OTP login.
//     // Kept optional for compatibility with old records.
//     passwordHash: {
//       type: String,
//       select: false,
//       default: undefined,
//     },

//     profileImage: {
//       type: String,
//       default: "",
//       trim: true,
//     },

//     // =================================================
//     // ADDRESS INFORMATION
//     // =================================================

//     address: {
//       type: String,
//       default: "",
//       trim: true,
//     },

//     city: {
//       type: String,
//       default: "",
//       trim: true,
//     },

//     state: {
//       type: String,
//       default: "",
//       trim: true,
//     },

//     pincode: {
//       type: String,
//       default: "",
//       trim: true,
//     },

//     // =================================================
//     // EXPERIENCE
//     // =================================================

//     experience: {
//       type: Number,
//       default: 0,
//       min: 0,
//     },

//     // =================================================
//     // WORKER SERVICES
//     // =================================================

//     serviceCategory: [
//       {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: "Service",
//       },
//     ],

//     // =================================================
//     // KYC DOCUMENTS
//     // =================================================

//     kycDocuments: {
//       type: kycDocumentsSchema,
//       default: () => ({}),
//     },

//     // =================================================
//     // WORKER AVAILABILITY
//     // =================================================

//     availabilityStatus: {
//       type: String,
//       enum: ["ON", "OFF"],
//       default: "OFF",
//     },

//     // =================================================
//     // WORKER APPROVAL STATUS
//     // =================================================

//     status: {
//       type: String,
//       enum: [
//         "pending",
//         "approved",
//         "rejected",
//         "blocked",
//       ],
//       default: "pending",
//       index: true,
//     },

//     // =================================================
//     // JOB STATISTICS
//     // =================================================

//     totalJobs: {
//       type: Number,
//       default: 0,
//       min: 0,
//     },

//     completedJobs: {
//       type: Number,
//       default: 0,
//       min: 0,
//     },

//     // =================================================
//     // RATINGS
//     // =================================================

//     rating: {
//       type: Number,
//       default: 0,
//       min: 0,
//       max: 5,
//     },

//     totalReviews: {
//       type: Number,
//       default: 0,
//       min: 0,
//     },

//     // =================================================
//     // ROLE
//     // =================================================

//     role: {
//       type: String,
//       enum: ["worker"],
//       default: "worker",
//     },

//     // =================================================
//     // GEO LOCATION
//     // =================================================

//     location: {
//       type: locationSchema,
//       default: () => ({
//         type: "Point",
//         coordinates: [0, 0],
//       }),
//     },

//     // =================================================
//     // ADMIN APPROVAL INFORMATION
//     // =================================================

//     approvedAt: {
//       type: Date,
//       default: null,
//     },

//     rejectedAt: {
//       type: Date,
//       default: null,
//     },

//     rejectionReason: {
//       type: String,
//       default: "",
//       trim: true,
//     },

//     blockedAt: {
//       type: Date,
//       default: null,
//     },

//     // =================================================
//     // LOGIN INFORMATION
//     // =================================================

//     lastLogin: {
//       type: Date,
//       default: null,
//     },
//   },
//   {
//     timestamps: true,
//     versionKey: false,
//   }
// );

// // =====================================================
// // INDEXES
// // =====================================================

// // GeoJSON location search.
// workerSchema.index({
//   location: "2dsphere",
// });

// // One User can have only one Worker profile.
// // Sparse allows older records without userId.
// workerSchema.index(
//   { userId: 1 },
//   {
//     unique: true,
//     sparse: true,
//   }
// );

// // Worker lookup by phone.
// workerSchema.index({
//   phone: 1,
// });

// // Worker filtering by approval status and availability.
// workerSchema.index({
//   status: 1,
//   availabilityStatus: 1,
// });

// // =====================================================
// // PRE-SAVE NORMALIZATION
// // =====================================================

// workerSchema.pre("save", function (next) {
//   if (this.phone) {
//     this.phone = String(this.phone)
//       .trim()
//       .replace(/\s+/g, "");
//   }

//   if (this.email) {
//     this.email = String(this.email)
//       .trim()
//       .toLowerCase();
//   }

//   if (this.status === "approved" && !this.approvedAt) {
//     this.approvedAt = new Date();
//   }

//   if (this.status === "rejected" && !this.rejectedAt) {
//     this.rejectedAt = new Date();
//   }

//   if (this.status === "blocked" && !this.blockedAt) {
//     this.blockedAt = new Date();
//   }

//   next();
// });

// // =====================================================
// // REMOVE SENSITIVE DATA FROM JSON
// // =====================================================

// workerSchema.methods.toJSON = function () {
//   const worker = this.toObject();

//   delete worker.passwordHash;

//   return worker;
// };

// // =====================================================
// // MODEL
// // =====================================================

// const Worker =
//   mongoose.models.Worker ||
//   mongoose.model("Worker", workerSchema);

// module.exports = Worker;







const mongoose = require("mongoose");

// =====================================================
// PHONE NORMALIZATION
// =====================================================

function normalizePhone(phone) {
  if (!phone) return "";

  let value = String(phone).trim().replace(/\D/g, "");

  if (value.startsWith("91") && value.length === 12) {
    value = value.substring(2);
  }

  return value;
}

// =====================================================
// KYC DOCUMENT SCHEMA
// =====================================================

const kycDocumentsSchema = new mongoose.Schema(
  {
    aadhaar: {
      type: String,
      default: "",
      trim: true,
    },

    pan: {
      type: String,
      default: "",
      trim: true,
    },

    certificate: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: false,
  }
);

// =====================================================
// LOCATION SCHEMA
// =====================================================

const locationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
    },

    coordinates: {
      type: [Number],
      default: [0, 0],
      validate: {
        validator: function (coordinates) {
          if (!Array.isArray(coordinates) || coordinates.length !== 2) {
            return false;
          }

          const longitude = Number(coordinates[0]);
          const latitude = Number(coordinates[1]);

          return (
            Number.isFinite(longitude) &&
            Number.isFinite(latitude) &&
            longitude >= -180 &&
            longitude <= 180 &&
            latitude >= -90 &&
            latitude <= 90
          );
        },
        message:
          "Location coordinates must be valid [longitude, latitude].",
      },
    },
  },
  {
    _id: false,
  }
);

// =====================================================
// WORKER SCHEMA
// =====================================================

const workerSchema = new mongoose.Schema(
  {
    // =================================================
    // LINK WITH USER ACCOUNT
    // =================================================

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // =================================================
    // BASIC INFORMATION
    // =================================================

    name: {
      type: String,
      required: [true, "Worker name is required"],
      trim: true,
    },

    phone: {
      type: String,
      required: [true, "Worker phone number is required"],
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
    },

    // Legacy compatibility only.
    passwordHash: {
      type: String,
      select: false,
      default: undefined,
    },

    profileImage: {
      type: String,
      default: "",
      trim: true,
    },

    // =================================================
    // ADDRESS INFORMATION
    // =================================================

    address: {
      type: String,
      default: "",
      trim: true,
    },

    city: {
      type: String,
      default: "",
      trim: true,
    },

    state: {
      type: String,
      default: "",
      trim: true,
    },

    pincode: {
      type: String,
      default: "",
      trim: true,
    },

    // =================================================
    // EXPERIENCE
    // =================================================

    experience: {
      type: Number,
      default: 0,
      min: 0,
    },

    // =================================================
    // WORKER SERVICES
    // =================================================

    serviceCategory: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
      },
    ],

    // =================================================
    // KYC DOCUMENTS
    // =================================================

    kycDocuments: {
      type: kycDocumentsSchema,
      default: () => ({}),
    },

    // =================================================
    // WORKER AVAILABILITY
    // =================================================

    availabilityStatus: {
      type: String,
      enum: ["ON", "OFF"],
      default: "OFF",
    },

    // =================================================
    // WORKER APPROVAL STATUS
    // =================================================

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "blocked"],
      default: "pending",
    },

    // =================================================
    // JOB STATISTICS
    // =================================================

    totalJobs: {
      type: Number,
      default: 0,
      min: 0,
    },

    completedJobs: {
      type: Number,
      default: 0,
      min: 0,
    },

    // =================================================
    // RATINGS
    // =================================================

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    totalReviews: {
      type: Number,
      default: 0,
      min: 0,
    },

    // =================================================
    // ROLE
    // =================================================

    role: {
      type: String,
      enum: ["worker"],
      default: "worker",
    },

    // =================================================
    // GEO LOCATION
    // =================================================

    location: {
      type: locationSchema,
      default: () => ({
        type: "Point",
        coordinates: [0, 0],
      }),
    },

    // =================================================
    // ADMIN APPROVAL INFORMATION
    // =================================================

    approvedAt: {
      type: Date,
      default: null,
    },

    rejectedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      default: "",
      trim: true,
    },

    blockedAt: {
      type: Date,
      default: null,
    },

    // =================================================
    // LOGIN INFORMATION
    // =================================================

    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// =====================================================
// INDEXES
// =====================================================

// GeoJSON location search.
workerSchema.index({
  location: "2dsphere",
});

// One Worker profile per User.
workerSchema.index(
  { userId: 1 },
  {
    unique: true,
    sparse: true,
  }
);

// Worker lookup by phone.
workerSchema.index({
  phone: 1,
});

// Worker filtering.
workerSchema.index({
  status: 1,
  availabilityStatus: 1,
});

// =====================================================
// PRE-SAVE NORMALIZATION
// =====================================================

workerSchema.pre("save", function (next) {
  if (this.phone) {
    this.phone = normalizePhone(this.phone);
  }

  if (this.email) {
    this.email = this.email.trim().toLowerCase();
  }

  if (this.status === "approved" && !this.approvedAt) {
    this.approvedAt = new Date();
  }

  if (this.status !== "approved") {
    this.approvedAt = null;
  }

  if (this.status === "rejected" && !this.rejectedAt) {
    this.rejectedAt = new Date();
  }

  if (this.status !== "rejected") {
    this.rejectedAt = null;
  }

  if (this.status === "blocked" && !this.blockedAt) {
    this.blockedAt = new Date();
  }

  if (this.status !== "blocked") {
    this.blockedAt = null;
  }

  // Pending, rejected and blocked workers must stay offline.
  if (this.status !== "approved") {
    this.availabilityStatus = "OFF";
  }

  next();
});

// =====================================================
// REMOVE SENSITIVE DATA FROM JSON
// =====================================================

workerSchema.methods.toJSON = function () {
  const worker = this.toObject();

  delete worker.passwordHash;

  return worker;
};

// =====================================================
// MODEL EXPORT
// =====================================================

const Worker =
  mongoose.models.Worker ||
  mongoose.model("Worker", workerSchema);

module.exports = Worker;
