// // const { sendPushNotificationToMany } = require("../utils/sendPushNotification");
// const bookingService = require("../services/bookingService");
// const { getLocationFromRequest } = require("../utils/location");
// const mongoose = require("mongoose");
// const BookingRequest = require("../models/BookingRequest");
// const Worker = require("../models/Worker"); // path check kar lena

// /**
//  * ============================================================
//  * BOOKING CONTROLLER
//  * ============================================================
//  */

// /**
//  * ============================================================
//  * CREATE BOOKING
//  * ============================================================
//  */
// async function createBooking(req, res, next) {
//   try {
//     let {
//       address,
//       bookingDate,
//       bookingTime,
//       paymentMethod,
//       paymentStatus,
//       bookingStatus,
//       totalAmount,
//       products,
//       job,
//       serviceId,
//       serviceName,
//       pickupLocation,
//       destinationLocation,
//       distanceKm,
//       estimatedCharge,
//       estimatedArrival,
//       customerId,
//       customerName,
//       customerEmail,
//       customerPhone,
//     } = req.body;

//     console.log("========================================");
//     console.log("CREATE BOOKING REQUEST");
//     console.log("========================================");
//     console.log("BODY:", JSON.stringify(req.body, null, 2));

//     // ========================================================
//     // USER CHECK
//     // ========================================================
//     if (!req.user || !req.user.id) {
//       return res.status(401).json({
//         status: "error",
//         message: "Authentication required.",
//       });
//     }

//     // ========================================================
//     // NORMALIZE ADDRESS
//     // ========================================================
//     if (typeof address === "string") {
//       const addressText = address.trim();

//       if (addressText) {
//         const parts = addressText
//           .split(",")
//           .map((item) => item.trim())
//           .filter(Boolean);

//         let pincode = "";
//         let state = "";
//         let city = "";
//         let houseNo = "";
//         let landmark = "";

//         const pincodeMatch = addressText.match(/\b\d{6}\b/);

//         if (pincodeMatch) {
//           pincode = pincodeMatch[0];
//         }

//         if (parts.length >= 1) houseNo = parts[0] || "";
//         if (parts.length >= 2) landmark = parts[1] || "";
//         if (parts.length >= 3) city = parts[2] || "";
//         if (parts.length >= 4) state = parts[3] || "";

//         address = {
//           houseNo,
//           landmark,
//           city,
//           state,
//           pincode,
//           fullAddress: addressText,
//         };
//       }
//     }

//     if (
//       address &&
//       typeof address === "object" &&
//       !Array.isArray(address)
//     ) {
//       const builtFull =
//         address.fullAddress ||
//         address.address ||
//         [
//           address.houseNo || address.house || "",
//           address.landmark || "",
//           address.city || "",
//           address.state || "",
//           address.pincode ||
//             address.postalCode ||
//             address.zipCode ||
//             "",
//         ]
//           .map((p) => String(p || "").trim())
//           .filter(Boolean)
//           .join(", ");

//       address = {
//         houseNo: address.houseNo || address.house || "",
//         landmark: address.landmark || "",
//         city: address.city || "",
//         state: address.state || "",
//         pincode:
//           address.pincode ||
//           address.postalCode ||
//           address.zipCode ||
//           "",
//         fullAddress: builtFull,
//       };
//     }

//     // ========================================================
//     // LOCATION DETECTION
//     // Sirf jab city/state/pincode/fullAddress sab missing hon
//     // Edited address overwrite nahi hoga
//     // ========================================================
//     const needsDetection =
//       !address ||
//       (!address.city &&
//         !address.state &&
//         !address.pincode &&
//         !address.fullAddress);

//     if (needsDetection) {
//       try {
//         const detected = await getLocationFromRequest(req);

//         if (detected) {
//           const merged = {
//             houseNo: address?.houseNo || detected.houseNo || "",
//             landmark: address?.landmark || detected.landmark || "",
//             city: address?.city || detected.city || "",
//             state: address?.state || detected.state || "",
//             pincode: address?.pincode || detected.pincode || "",
//             fullAddress: "",
//           };

//           merged.fullAddress =
//             address?.fullAddress ||
//             detected.fullAddress ||
//             [
//               merged.houseNo,
//               merged.landmark,
//               merged.city,
//               merged.state,
//               merged.pincode,
//             ]
//               .filter(Boolean)
//               .join(", ");

//           address = merged;
//         }
//       } catch (err) {
//         console.error(
//           "Location detection failed:",
//           err?.message || err
//         );
//       }
//     }

//     // Final safety: fullAddress hamesha set rahe
//     if (address && !address.fullAddress) {
//       address.fullAddress = [
//         address.houseNo,
//         address.landmark,
//         address.city,
//         address.state,
//         address.pincode,
//       ]
//         .filter(Boolean)
//         .join(", ");
//     }

//     if (!address) {
//       return res.status(400).json({
//         status: "error",
//         message: "Address is required.",
//       });
//     }

//     // ========================================================
//     // BOOKING TIME & DATE
//     // ========================================================
//     if (!bookingTime) {
//       bookingTime = new Date().toISOString();
//     }

//     if (!bookingDate) {
//       const now = new Date();
//       bookingDate = now.toISOString().split("T")[0];
//     }

//     if (!bookingDate) {
//       return res.status(400).json({
//         status: "error",
//         message: "Booking date is required.",
//       });
//     }

//     if (!bookingTime) {
//       return res.status(400).json({
//         status: "error",
//         message: "Booking time is required.",
//       });
//     }

//     // ========================================================
//     // PRODUCTS
//     // ========================================================
//     const safeProducts = Array.isArray(products)
//       ? products
//       : [];

//     // ========================================================
//     // EXTRACT LOCATION
//     // ========================================================
//     let bookingLocation = null;

//     if (
//       pickupLocation &&
//       pickupLocation.latitude &&
//       pickupLocation.longitude
//     ) {
//       bookingLocation = {
//         type: "Point",
//         coordinates: [
//           parseFloat(pickupLocation.longitude),
//           parseFloat(pickupLocation.latitude),
//         ],
//       };

//       console.log(
//         "Booking location extracted:",
//         bookingLocation
//       );
//     }

//     // ========================================================
//     // MAP SERVICE ID TO PRODUCTS
//     // ========================================================
//     if (
//       safeProducts.length === 0 &&
//       serviceId &&
//       mongoose.isValidObjectId(serviceId)
//     ) {
//       safeProducts.push({
//         productId: serviceId,
//         quantity: 1,
//         price: estimatedCharge || 0,
//         serviceName:
//           serviceName ||
//           job ||
//           "Service",
//       });
//     }

//     // ========================================================
//     // CREATE BOOKING
//     // ========================================================
//     const booking = await bookingService.createBooking({
//       userId: req.user.id,
//       products: safeProducts,
//       address,
//       bookingDate,
//       bookingTime,
//       paymentMethod:
//         paymentMethod || "COD",
//       paymentStatus:
//         paymentStatus || "pending",
//       bookingStatus:
//         bookingStatus || "SEARCHING_WORKER",
//       totalAmount:
//         Number(totalAmount) ||
//         Number(estimatedCharge) ||
//         0,
//       location: bookingLocation,

//       serviceDetails: {
//         job,
//         serviceId,
//         serviceName,
//         pickupLocation,
//         destinationLocation,
//         distanceKm,
//         estimatedCharge,
//         estimatedArrival,
//         customerName,
//         customerEmail,
//         customerPhone,
//       },
//     });

//     console.log(
//       "BOOKING CREATED SUCCESSFULLY:",
//       booking?._id
//     );

//     console.log("========================================");

//     // ========================================================
//     // SEND REQUEST TO ALL AVAILABLE WORKERS
//     // ========================================================
//     try {
//       // ======================================================
//       // 1. FIND AVAILABLE + APPROVED WORKERS
//       // ======================================================
//       const availableWorkers =
//         await Worker.find({
//           availabilityStatus: "ON",
//           status: "approved",
//         }).select("_id");




      

//       console.log(
//         `Found ${availableWorkers.length} available workers`
//       );

//       if (availableWorkers.length === 0) {
//         console.log(
//           "⚠️ No available workers found"
//         );
//       } else {
//         // ====================================================
//         // 2. PREPARE SERVICE ID
//         // ====================================================
//         let finalServiceId = null;

//         if (
//           serviceId &&
//           mongoose.isValidObjectId(serviceId)
//         ) {
//           finalServiceId = serviceId;
//         } else if (
//           booking.products?.[0]?.productId &&
//           mongoose.isValidObjectId(
//             booking.products[0].productId
//           )
//         ) {
//           finalServiceId =
//             booking.products[0].productId;
//         }

//         // ====================================================
//         // 3. PREPARE CUSTOMER ADDRESS
//         // ====================================================
//         const customerAddress = {
//           houseNo:
//             address?.houseNo || "",

//           landmark:
//             address?.landmark || "",

//           city:
//             address?.city || "",

//           state:
//             address?.state || "",

//           pincode:
//             address?.pincode || "",

//           fullAddress:
//             address?.fullAddress ||
//             [
//               address?.houseNo,
//               address?.landmark,
//               address?.city,
//               address?.state,
//               address?.pincode,
//             ]
//               .filter(Boolean)
//               .join(", ") ||
//             "",
//         };

//         // ====================================================
//         // 4. CREATE BOOKING REQUEST FOR EACH WORKER
//         // ====================================================
//         const requests =
//           availableWorkers.map((worker) => ({
//             bookingId: booking._id,

//             workerId: worker._id,

//             userId: booking.userId,

//             serviceId: finalServiceId,

//             // ================================================
//             // CUSTOMER DETAILS
//             // ================================================
//             customerName:
//               customerName ||
//               "",

//             customerPhone:
//               customerPhone ||
//               "",

//             customerEmail:
//               customerEmail ||
//               "",

//             // ================================================
//             // CUSTOMER ADDRESS
//             // ================================================
//             customerAddress,

//             // ================================================
//             // OTHER REQUEST DETAILS
//             // ================================================
//             distance:
//               Number(distanceKm) || 0,

//             status: "SENT",

//             sentAt: new Date(),
//           }));

//         // ====================================================
//         // 5. SAVE ALL REQUESTS
//         // ====================================================
//         await BookingRequest.insertMany(
//           requests,
//           {
//             ordered: false,
//           }
//         );

//         console.log(
//           `✅ BookingRequest created for ${availableWorkers.length} workers`
//         );

//         console.log(
//           "Customer Name:",
//           customerName || ""
//         );

//         console.log(
//           "Customer Phone:",
//           customerPhone || ""
//         );

//         console.log(
//           "Customer Email:",
//           customerEmail || ""
//         );

//         console.log(
//           "Customer Address:",
//           JSON.stringify(
//             customerAddress,
//             null,
//             2
//           )
//         );
//       }
//     } catch (requestErr) {
//       console.error(
//         "❌ Failed to create BookingRequests:",
//         requestErr.message
//       );

//       // Booking fail mat karo
//     }

//     // ========================================================
//     // RESPONSE
//     // ========================================================
//     return res.status(201).json({
//       status: "success",
//       message: "Booking created successfully.",
//       data: booking,
//     });
//   } catch (err) {
//     console.error(
//       "CREATE BOOKING ERROR:",
//       err?.message || err
//     );

//     console.error(
//       "CREATE BOOKING STACK:",
//       err?.stack || ""
//     );

//     next(err);
//   }
// }

// /**
//  * ============================================================
//  * GET LOGGED-IN USER BOOKINGS
//  * ============================================================
//  */
// async function listBookings(req, res, next) {
//   try {
//     if (!req.user || !req.user.id) {
//       return res.status(401).json({
//         status: "error",
//         message: "Authentication required.",
//       });
//     }

//     const bookings =
//       await bookingService.getBookingsByUser(
//         req.user.id
//       );

//     return res.json({
//       status: "success",
//       data: bookings,
//     });
//   } catch (err) {
//     next(err);
//   }
// }

// /**
//  * ============================================================
//  * GET SINGLE BOOKING
//  * ============================================================
//  */
// async function getBooking(req, res, next) {
//   try {
//     const booking =
//       await bookingService.getBooking(
//         req.params.id
//       );

//     if (!booking) {
//       return res.status(404).json({
//         status: "error",
//         message: "Booking not found.",
//       });
//     }

//     if (
//       String(booking.userId) !==
//         String(req.user.id) &&
//       req.user.role !== "admin"
//     ) {
//       return res.status(403).json({
//         status: "error",
//         message: "Access denied.",
//       });
//     }

//     return res.json({
//       status: "success",
//       data: booking,
//     });
//   } catch (err) {
//     next(err);
//   }
// }

// /**
//  * ============================================================
//  * UPDATE BOOKING STATUS
//  * ============================================================
//  */
// async function updateStatus(req, res, next) {
//   try {
//     const { status } = req.body;

//     if (!status) {
//       return res.status(400).json({
//         status: "error",
//         message: "Booking status is required.",
//       });
//     }

//     const booking =
//       await bookingService.changeBookingStatus(
//         req.params.id,
//         status
//       );

//     if (!booking) {
//       return res.status(404).json({
//         status: "error",
//         message: "Booking not found.",
//       });
//     }

//     return res.json({
//       status: "success",
//       data: booking,
//     });
//   } catch (err) {
//     next(err);
//   }
// }

// /**
//  * ============================================================
//  * ADMIN - GET ALL BOOKINGS
//  * ============================================================
//  */
// async function adminAll(req, res, next) {
//   try {
//     const list =
//       await bookingService.listAllBookings();

//     return res.json({
//       status: "success",
//       data: list,
//     });
//   } catch (err) {
//     next(err);
//   }
// }

// /**
//  * ============================================================
//  * UPDATE PAYMENT STATUS (Admin / system)
//  * ============================================================
//  */
// async function updatePaymentStatus(req, res, next) {
//   try {
//     const { paymentStatus, paymentMethod } = req.body || {};

//     if (!paymentStatus) {
//       return res.status(400).json({
//         status: "error",
//         message: "paymentStatus is required.",
//       });
//     }

//     const normalized = String(paymentStatus).trim().toLowerCase();
//     if (!["pending", "paid", "failed"].includes(normalized)) {
//       return res.status(400).json({
//         status: "error",
//         message: "paymentStatus must be pending, paid or failed.",
//       });
//     }

//     const Booking = require("../models/Booking");

//     const update = { paymentStatus: normalized };
//     if (paymentMethod) update.paymentMethod = paymentMethod;

//     const booking = await Booking.findByIdAndUpdate(
//       req.params.id,
//       { $set: update },
//       { new: true }
//     );

//     if (!booking) {
//       return res.status(404).json({
//         status: "error",
//         message: "Booking not found.",
//       });
//     }

//     return res.json({
//       status: "success",
//       message: "Payment status updated.",
//       data: booking,
//     });
//   } catch (err) {
//     next(err);
//   }
// }

// module.exports = {
//   createBooking,
//   listBookings,
//   getBooking,
//   updateStatus,
//   adminAll,
//   updatePaymentStatus,
// };


const mongoose = require("mongoose");

const bookingService = require("../services/bookingService");
const workerMatchingService = require("../services/workerMatchingService");
const Booking = require("../models/Booking");
const { getLocationFromRequest } = require("../utils/location");

// ============================================================
// HELPERS
// ============================================================

function getUserId(req) {
  return (
    req.auth?.userId ||
    req.user?._id ||
    req.user?.id ||
    null
  );
}

function normalizeAddress(address) {
  if (typeof address === "string") {
    const fullAddress = address.trim();

    if (!fullAddress) return null;

    const parts = fullAddress
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const pincodeMatch = fullAddress.match(/\b\d{6}\b/);

    return {
      houseNo: parts[0] || "",
      landmark: parts[1] || "",
      city: parts[2] || "",
      state: parts[3] || "",
      pincode: pincodeMatch ? pincodeMatch[0] : "",
      fullAddress,
    };
  }

  if (
    !address ||
    typeof address !== "object" ||
    Array.isArray(address)
  ) {
    return null;
  }

  const normalized = {
    houseNo: String(
      address.houseNo || address.house || ""
    ).trim(),

    landmark: String(address.landmark || "").trim(),

    city: String(address.city || "").trim(),

    state: String(address.state || "").trim(),

    pincode: String(
      address.pincode ||
      address.postalCode ||
      address.zipCode ||
      ""
    ).trim(),

    fullAddress: String(
      address.fullAddress ||
      address.address ||
      ""
    ).trim(),
  };

  if (!normalized.fullAddress) {
    normalized.fullAddress = [
      normalized.houseNo,
      normalized.landmark,
      normalized.city,
      normalized.state,
      normalized.pincode,
    ]
      .filter(Boolean)
      .join(", ");
  }

  return normalized;
}

function normalizeLocation(pickupLocation) {
  if (!pickupLocation) return null;

  const latitude = Number(
    pickupLocation.latitude ?? pickupLocation.lat
  );

  const longitude = Number(
    pickupLocation.longitude ?? pickupLocation.lng
  );

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180 ||
    (latitude === 0 && longitude === 0)
  ) {
    return null;
  }

  return {
    type: "Point",
    coordinates: [longitude, latitude],
  };
}

// ============================================================
// CREATE BOOKING
// ============================================================

async function createBooking(req, res, next) {
  try {
    const userId = getUserId(req);

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        status: "error",
        message: "Authentication required.",
      });
    }

    let {
      address,
      bookingDate,
      bookingTime,
      paymentMethod,
      products,
      job,
      serviceId,
      serviceName,
      pickupLocation,
      destinationLocation,
      distanceKm,
      estimatedCharge,
      estimatedArrival,
      totalAmount,
    } = req.body || {};

    console.log("========================================");
    console.log("CREATE BOOKING REQUEST");
    console.log("USER:", String(userId));
    console.log("BODY:", JSON.stringify(req.body, null, 2));
    console.log("========================================");

    // ========================================================
    // VALIDATE SERVICE ID
    // ========================================================

    let validServiceId = null;

    if (serviceId) {
      if (!mongoose.isValidObjectId(serviceId)) {
        return res.status(400).json({
          status: "error",
          message: "Invalid service ID.",
        });
      }

      validServiceId = serviceId;
    }

    // ========================================================
    // NORMALIZE ADDRESS
    // ========================================================

    address = normalizeAddress(address);

    // ========================================================
    // LOCATION DETECTION
    // ========================================================

    const needsDetection =
      !address ||
      (
        !address.city &&
        !address.state &&
        !address.pincode &&
        !address.fullAddress
      );

    if (needsDetection) {
      try {
        const detected = await getLocationFromRequest(req);

        if (detected) {
          const detectedAddress = normalizeAddress(detected);

          if (detectedAddress) {
            address = {
              houseNo:
                address?.houseNo ||
                detectedAddress.houseNo,

              landmark:
                address?.landmark ||
                detectedAddress.landmark,

              city:
                address?.city ||
                detectedAddress.city,

              state:
                address?.state ||
                detectedAddress.state,

              pincode:
                address?.pincode ||
                detectedAddress.pincode,

              fullAddress:
                address?.fullAddress ||
                detectedAddress.fullAddress,
            };
          }
        }
      } catch (error) {
        console.error(
          "Location detection failed:",
          error.message
        );
      }
    }

    if (!address) {
      return res.status(400).json({
        status: "error",
        message: "Address is required.",
      });
    }

    if (!address.fullAddress) {
      address.fullAddress = [
        address.houseNo,
        address.landmark,
        address.city,
        address.state,
        address.pincode,
      ]
        .filter(Boolean)
        .join(", ");
    }

    // ========================================================
    // BOOKING DATE AND TIME
    // ========================================================

    const now = new Date();

    if (!bookingDate) {
      bookingDate = now.toISOString().split("T")[0];
    }

    if (!bookingTime) {
      bookingTime = now.toISOString();
    }

    // ========================================================
    // PRODUCTS
    // ========================================================

    const safeProducts = Array.isArray(products)
      ? products
      : [];

    // ========================================================
    // BOOKING LOCATION
    // ========================================================

    const bookingLocation = normalizeLocation(pickupLocation);

    // ========================================================
    // CUSTOMER DETAILS
    // Authenticated User information is trusted.
    // ========================================================

    const customerName =
      req.user?.name ||
      req.user?.fullName ||
      "";

    const customerPhone =
      req.user?.phone ||
      "";

    const customerEmail =
      req.user?.email ||
      "";

    // ========================================================
    // AMOUNT
    // ========================================================

    const amountValue =
      totalAmount !== undefined && totalAmount !== null
        ? totalAmount
        : estimatedCharge;

    const finalAmount = Number(amountValue ?? 0);

    if (!Number.isFinite(finalAmount) || finalAmount < 0) {
      return res.status(400).json({
        status: "error",
        message: "Invalid booking amount.",
      });
    }

    // ========================================================
    // CREATE BOOKING
    // ========================================================

    const booking = await bookingService.createBooking({
      userId,

      products: safeProducts,

      address,

      bookingDate,
      bookingTime,

      paymentMethod: paymentMethod || "COD",
      paymentStatus: "pending",

      bookingStatus: "SEARCHING_WORKER",

      totalAmount: finalAmount,

      location: bookingLocation,

      serviceDetails: {
        serviceId: validServiceId,
        serviceName: serviceName || "",
        description: job || "",
      },

      // Additional booking details are retained in the
      // request context for compatibility with existing app.
      destinationLocation,
      distanceKm,
      estimatedArrival,

      customerName,
      customerPhone,
      customerEmail,
    });

    if (!booking) {
      return res.status(500).json({
        status: "error",
        message: "Booking could not be created.",
      });
    }

    console.log("BOOKING CREATED:", booking._id);

    // ========================================================
    // WORKER MATCHING
    // ========================================================

    let matchingResult = null;
    let matchingError = null;

    if (validServiceId) {
      if (!bookingLocation) {
        matchingError =
          "Valid pickup location is required for worker matching.";

        console.warn(matchingError);
      } else {
        try {
          matchingResult =
            await workerMatchingService.sendBookingRequests(
              booking._id
            );

          console.log(
            "WORKER MATCHING COMPLETED:",
            matchingResult?.length || 0,
            "requests created."
          );
        } catch (error) {
          matchingError = error.message;

          console.error(
            "WORKER MATCHING ERROR:",
            error.message
          );
        }
      }
    } else {
      console.log(
        "Worker matching skipped: serviceId not provided."
      );
    }

    // ========================================================
    // FETCH UPDATED BOOKING
    // ========================================================

    const updatedBooking = await Booking.findById(
      booking._id
    )
      .populate("userId", "name phone email")
      .populate("workerId", "name phone status")
      .lean();

    console.log("========================================");

    // ========================================================
    // RESPONSE
    // ========================================================

    return res.status(201).json({
      status: "success",
      message: "Booking created successfully.",

      data: updatedBooking || booking,

      workerMatching: {
        attempted: Boolean(validServiceId),
        success: Boolean(
          validServiceId &&
          !matchingError &&
          matchingResult !== null
        ),
        requestsSent: matchingResult?.length || 0,
        error: matchingError,
      },
    });
  } catch (error) {
    console.error(
      "CREATE BOOKING ERROR:",
      error.message
    );

    console.error(
      "CREATE BOOKING STACK:",
      error.stack
    );

    next(error);
  }
}

// ============================================================
// GET LOGGED-IN USER BOOKINGS
// ============================================================

async function listBookings(req, res, next) {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        status: "error",
        message: "Authentication required.",
      });
    }

    const bookings =
      await bookingService.getBookingsByUser(userId);

    return res.json({
      status: "success",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================================
// GET SINGLE BOOKING
// ============================================================

async function getBooking(req, res, next) {
  try {
    const booking =
      await bookingService.getBooking(req.params.id);

    if (!booking) {
      return res.status(404).json({
        status: "error",
        message: "Booking not found.",
      });
    }

    const userId = getUserId(req);
    const role = String(
      req.auth?.role || req.user?.role || ""
    ).toLowerCase();

    const bookingUserId =
      booking.userId?._id || booking.userId;

    if (
      String(bookingUserId) !== String(userId) &&
      role !== "admin"
    ) {
      return res.status(403).json({
        status: "error",
        message: "Access denied.",
      });
    }

    return res.json({
      status: "success",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================================
// UPDATE BOOKING STATUS
// ============================================================

async function updateStatus(req, res, next) {
  try {
    const { status } = req.body || {};

    if (!status) {
      return res.status(400).json({
        status: "error",
        message: "Booking status is required.",
      });
    }

    const booking =
      await bookingService.changeBookingStatus(
        req.params.id,
        status
      );

    if (!booking) {
      return res.status(404).json({
        status: "error",
        message: "Booking not found.",
      });
    }

    return res.json({
      status: "success",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================================
// ADMIN - GET ALL BOOKINGS
// ============================================================

async function adminAll(req, res, next) {
  try {
    const list =
      await bookingService.listAllBookings();

    return res.json({
      status: "success",
      data: list,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================================
// UPDATE PAYMENT STATUS
// ============================================================

async function updatePaymentStatus(req, res, next) {
  try {
    const {
      paymentStatus,
      paymentMethod,
    } = req.body || {};

    if (!paymentStatus) {
      return res.status(400).json({
        status: "error",
        message: "paymentStatus is required.",
      });
    }

    const normalized = String(paymentStatus)
      .trim()
      .toLowerCase();

    if (!["pending", "paid", "failed"].includes(normalized)) {
      return res.status(400).json({
        status: "error",
        message:
          "paymentStatus must be pending, paid or failed.",
      });
    }

    const update = {
      paymentStatus: normalized,
    };

    if (paymentMethod) {
      update.paymentMethod = paymentMethod;
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      {
        $set: update,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!booking) {
      return res.status(404).json({
        status: "error",
        message: "Booking not found.",
      });
    }

    return res.json({
      status: "success",
      message: "Payment status updated.",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  createBooking,
  listBookings,
  getBooking,
  updateStatus,
  adminAll,
  updatePaymentStatus,
};
