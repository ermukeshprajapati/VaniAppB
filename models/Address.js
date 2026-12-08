// const mongoose = require('mongoose');

// /**
//  * Model: Address
//  * User-saved addresses for checkout and profile.
//  */
// const ObjectId = mongoose.Schema.Types.ObjectId;

// const addressSchema = new mongoose.Schema({
//   userId: { type: ObjectId, ref: 'User', required: true },
//   houseNo: String,
//   landmark: String,
//   city: String,
//   state: String,
//   pincode: String,
//   isDefault: { type: Boolean, default: false },
// }, { timestamps: true });

// module.exports = mongoose.models.Address || mongoose.model('Address', addressSchema);




const mongoose = require("mongoose");

// ============================================================
// ADDRESS SCHEMA
// ============================================================

const addressSchema = new mongoose.Schema(
  {
    // ========================================================
    // USER
    // ========================================================

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // ========================================================
    // ADDRESS DETAILS
    // ========================================================

    houseNo: {
      type: String,
      default: "",
      trim: true,
    },

    landmark: {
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

    // ========================================================
    // DEFAULT ADDRESS
    // ========================================================

    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// ============================================================
// INDEXES
// ============================================================

addressSchema.index({
  userId: 1,
  createdAt: -1,
});

addressSchema.index({
  userId: 1,
  isDefault: 1,
});

// ============================================================
// EXPORT
// ============================================================

module.exports =
  mongoose.models.Address ||
  mongoose.model("Address", addressSchema);
