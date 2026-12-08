// const mongoose = require("mongoose");

// const bookingSchema = new mongoose.Schema(
//   {
//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },

//     workerId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Worker",
//       default: null,
//     },

//     orderId: {
//       type: String,
//       unique: true,
//       required: true,
//     },

//     bookingId: {
//       type: String,
//       unique: true,
//       required: true,
//     },

//     products: [
//       {
//         productId: {
//           type: mongoose.Schema.Types.ObjectId,
//           ref: "Product",
//         },
//         title: String,
//         price: Number,
//         quantity: Number,
//       },
//     ],

//    address: {
//   houseNo: String,
//   landmark: String,
//   city: String,
//   state: String,
//   pincode: String,
//   fullAddress: String,   // ← ADD THIS
// },

//     addressId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Address",
//       default: null,
//     },

//     location: {
//       type: {
//         type: String,
//         enum: ["Point"],
//         default: "Point",
//       },
//       coordinates: {
//         type: [Number],
//         default: [0, 0],
//       },
//     },

//     serviceDetails: {
//       serviceId: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: "Service",
//       },
//       serviceName: String,
//       description: String,
//     },

//     bookingDate: String,
//     bookingTime: String,

//     paymentMethod: {
//       type: String,
//       default: "COD",
//     },

//     paymentStatus: {
//       type: String,
//       enum: ["pending", "paid", "failed"],
//       default: "pending",
//     },

//     bookingStatus: {
//       type: String,
//       enum: [
//         "pending",
//         "SEARCHING_WORKER",
//         "accepted",
//         "rejected",
//         "started",
//         "completed",
//         "cancelled",
//       ],
//       default: "pending",
//     },

//     workProof: {
//       images: [String],
//       notes: String,
//     },

//     totalAmount: {
//       type: Number,
//       default: 0,
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// bookingSchema.index({ location: "2dsphere" });

// module.exports =
//   mongoose.models.Booking || mongoose.model("Booking", bookingSchema);



const mongoose = require("mongoose");

// ============================================================
// BOOKING SCHEMA
// ============================================================

const bookingSchema = new mongoose.Schema(
  {
    // ========================================================
    // USER AND WORKER
    // ========================================================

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
      index: true,
    },

    // ========================================================
    // BOOKING IDENTIFIERS
    // ========================================================

    orderId: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },

    bookingId: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },

    // ========================================================
    // CUSTOMER DETAILS
    // ========================================================

    customerName: {
      type: String,
      default: "",
      trim: true,
    },

    customerPhone: {
      type: String,
      default: "",
      trim: true,
    },

    customerEmail: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },

    // ========================================================
    // PRODUCTS
    // ========================================================

    products: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },

        title: {
          type: String,
          default: "",
        },

        price: {
          type: Number,
          default: 0,
          min: 0,
        },

        quantity: {
          type: Number,
          default: 1,
          min: 1,
        },
      },
    ],

    // ========================================================
    // CUSTOMER ADDRESS
    // ========================================================

    address: {
      houseNo: {
        type: String,
        default: "",
      },

      landmark: {
        type: String,
        default: "",
      },

      city: {
        type: String,
        default: "",
      },

      state: {
        type: String,
        default: "",
      },

      pincode: {
        type: String,
        default: "",
      },

      fullAddress: {
        type: String,
        default: "",
      },
    },

    addressId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Address",
      default: null,
    },

    // ========================================================
    // PICKUP / CUSTOMER LOCATION
    // ========================================================

    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },

      coordinates: {
        type: [Number],
        default: [0, 0],
      },
    },

    // ========================================================
    // DESTINATION LOCATION
    // ========================================================

    destinationLocation: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    // ========================================================
    // DISTANCE AND ESTIMATED ARRIVAL
    // ========================================================

    distanceKm: {
      type: Number,
      default: 0,
      min: 0,
    },

    estimatedArrival: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    // ========================================================
    // SERVICE DETAILS
    // ========================================================

    serviceDetails: {
      serviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        default: null,
      },

      serviceName: {
        type: String,
        default: "",
      },

      description: {
        type: String,
        default: "",
      },
    },

    // ========================================================
    // BOOKING SCHEDULE
    // ========================================================

    bookingDate: {
      type: String,
      default: "",
    },

    bookingTime: {
      type: String,
      default: "",
    },

    // ========================================================
    // PAYMENT
    // ========================================================

    paymentMethod: {
      type: String,
      default: "COD",
      trim: true,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },

    totalAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ========================================================
    // BOOKING STATUS
    // ========================================================

    bookingStatus: {
      type: String,
      enum: [
        "pending",
        "SEARCHING_WORKER",
        "accepted",
        "rejected",
        "started",
        "completed",
        "cancelled",
      ],
      default: "pending",
      index: true,
    },

    // ========================================================
    // WORK COMPLETION PROOF
    // ========================================================

    workProof: {
      images: {
        type: [String],
        default: [],
      },

      notes: {
        type: String,
        default: "",
      },
    },
  },
  {
    timestamps: true,
  }
);

// ============================================================
// INDEXES
// ============================================================

bookingSchema.index({
  location: "2dsphere",
});

bookingSchema.index({
  workerId: 1,
  bookingStatus: 1,
});

bookingSchema.index({
  userId: 1,
  createdAt: -1,
});

bookingSchema.index({
  bookingStatus: 1,
  createdAt: -1,
});

// ============================================================
// EXPORT
// ============================================================

module.exports =
  mongoose.models.Booking ||
  mongoose.model("Booking", bookingSchema);


