// const workerService = require("../services/workerService");
// const workerMatchingService = require("../services/workerMatchingService");
// const Worker = require("../models/Worker");

// // =====================================================
// // REGISTER WORKER
// // =====================================================

// exports.register = async (
//   req,
//   res,
//   next
// ) => {
//   try {
//     const result =
//       await workerService.registerWorker(
//         req.body
//       );

//     return res.status(201).json({
//       status: "success",
//       message: "Worker registered successfully",
//       data: result,
//     });
//   } catch (err) {
//     // Handle MongoDB duplicate key errors cleanly
//     if (err.code === 11000) {
//       const field =
//         Object.keys(err.keyPattern || {})[0] || "field";

//       return res.status(409).json({
//         status: "error",
//         message: `Worker with this ${field} already exists.`,
//       });
//     }

//     next(err);
//   }
// };

// // =====================================================
// // WORKER LOGIN
// // =====================================================

// exports.login = async (
//   req,
//   res,
//   next
// ) => {
//   try {
//     const {
//       email,
//       password,
//     } = req.body;

//     if (!email || !password) {
//       return res.status(400).json({
//         status: "error",
//         message: "Email and password are required.",
//       });
//     }

//     const result =
//       await workerService.loginWorker(
//         email.trim().toLowerCase(),
//         password
//       );

//     return res.status(200).json({
//       status: "success",
//       message: "Worker login successful",
//       data: result,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // =====================================================
// // PROFILE
// // COMPLETE WORKER PROFILE
// // =====================================================

// exports.profile = async (
//   req,
//   res,
//   next
// ) => {
//   try {
//     const worker = await Worker.findById(
//       req.user.id
//     )
//       .populate("serviceCategory")
//       .select("-passwordHash")
//       .lean();

//     if (!worker) {
//       return res.status(404).json({
//         status: "error",
//         message: "Worker profile not found.",
//       });
//     }

//     // Always return complete worker document
//     return res.status(200).json({
//       status: "success",
//       data: worker,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // =====================================================
// // UPDATE PROFILE
// // ALL PROFILE DATA SAVED PROPERLY
// // =====================================================

// exports.updateProfile = async (
//   req,
//   res,
//   next
// ) => {
//   try {
//     const worker = await Worker.findById(
//       req.user.id
//     );

//     if (!worker) {
//       return res.status(404).json({
//         status: "error",
//         message: "Worker profile not found.",
//       });
//     }

//     const body = req.body || {};

//     // =================================================
//     // BASIC PROFILE FIELDS
//     // =================================================

//     if (body.name !== undefined) {
//       worker.name = body.name;
//     }

//     if (body.phone !== undefined) {
//       worker.phone = body.phone;
//     }

//     if (body.email !== undefined) {
//       worker.email = String(body.email)
//         .trim()
//         .toLowerCase();
//     }

//     if (body.profileImage !== undefined) {
//       worker.profileImage = body.profileImage;
//     }

//     if (body.address !== undefined) {
//       worker.address = body.address;
//     }

//     if (body.city !== undefined) {
//       worker.city = body.city;
//     }

//     if (body.state !== undefined) {
//       worker.state = body.state;
//     }

//     if (body.pincode !== undefined) {
//       worker.pincode = body.pincode;
//     }

//     if (body.experience !== undefined) {
//       worker.experience = Number(body.experience);
//     }

//     // =================================================
//     // SERVICE CATEGORY
//     // =================================================

//     if (body.serviceCategory !== undefined) {
//       if (!Array.isArray(body.serviceCategory)) {
//         return res.status(400).json({
//           status: "error",
//           message: "serviceCategory must be an array.",
//         });
//       }

//       worker.serviceCategory =
//         body.serviceCategory;
//     }

//     // Support alternate frontend name: services
//     if (
//       body.services !== undefined &&
//       Array.isArray(body.services)
//     ) {
//       worker.serviceCategory =
//         body.services;
//     }

//     // =================================================
//     // KYC DOCUMENTS
//     // =================================================

//     if (body.kycDocuments !== undefined) {
//       if (
//         typeof body.kycDocuments !== "object" ||
//         Array.isArray(body.kycDocuments)
//       ) {
//         return res.status(400).json({
//           status: "error",
//           message: "kycDocuments must be an object.",
//         });
//       }

//       worker.kycDocuments = {
//         ...(worker.kycDocuments || {}),
//         ...body.kycDocuments,
//       };
//     }

//     // Direct KYC fields support
//     if (
//       body.aadhaar !== undefined ||
//       body.pan !== undefined ||
//       body.certificate !== undefined
//     ) {
//       worker.kycDocuments = {
//         ...(worker.kycDocuments || {}),
//         ...(body.aadhaar !== undefined
//           ? { aadhaar: body.aadhaar }
//           : {}),
//         ...(body.pan !== undefined
//           ? { pan: body.pan }
//           : {}),
//         ...(body.certificate !== undefined
//           ? { certificate: body.certificate }
//           : {}),
//       };
//     }

//     // =================================================
//     // AVAILABILITY
//     // =================================================

//     if (body.availabilityStatus !== undefined) {
//       const availability =
//         String(body.availabilityStatus)
//           .trim()
//           .toUpperCase();

//       if (!["ON", "OFF"].includes(availability)) {
//         return res.status(400).json({
//           status: "error",
//           message:
//             "Availability status must be ON or OFF.",
//         });
//       }

//       worker.availabilityStatus =
//         availability;
//     }

//     // =================================================
//     // LOCATION
//     // =================================================

//     if (
//       body.location &&
//       Array.isArray(body.location.coordinates) &&
//       body.location.coordinates.length === 2
//     ) {
//       const longitude =
//         Number(body.location.coordinates[0]);

//       const latitude =
//         Number(body.location.coordinates[1]);

//       if (
//         !Number.isFinite(longitude) ||
//         !Number.isFinite(latitude)
//       ) {
//         return res.status(400).json({
//           status: "error",
//           message: "Invalid location coordinates.",
//         });
//       }

//       worker.location = {
//         type: "Point",
//         coordinates: [
//           longitude,
//           latitude,
//         ],
//       };
//     }

//     // =================================================
//     // LATITUDE / LONGITUDE DIRECT SUPPORT
//     // =================================================

//     if (
//       body.latitude !== undefined &&
//       body.longitude !== undefined
//     ) {
//       const latitude = Number(
//         body.latitude
//       );

//       const longitude = Number(
//         body.longitude
//       );

//       if (
//         !Number.isFinite(latitude) ||
//         !Number.isFinite(longitude)
//       ) {
//         return res.status(400).json({
//           status: "error",
//           message:
//             "Invalid latitude or longitude.",
//         });
//       }

//       worker.location = {
//         type: "Point",
//         coordinates: [
//           longitude,
//           latitude,
//         ],
//       };
//     }

//     // =================================================
//     // SAVE EVERYTHING
//     // =================================================

//     const updatedWorker =
//       await worker.save();

//     // Return complete updated worker
//     const result =
//       await Worker.findById(
//         updatedWorker._id
//       )
//         .populate("serviceCategory")
//         .select("-passwordHash")
//         .lean();

//     return res.status(200).json({
//       status: "success",
//       message: "Worker profile updated successfully.",
//       data: result,
//     });
//   } catch (err) {
//     // Handle duplicate email/phone etc.
//     if (err.code === 11000) {
//       const field =
//         Object.keys(err.keyPattern || {})[0] ||
//         "field";

//       return res.status(409).json({
//         status: "error",
//         message:
//           `Worker with this ${field} already exists.`,
//       });
//     }

//     next(err);
//   }
// };

// // =====================================================
// // UPDATE KYC
// // =====================================================

// exports.updateKYC = async (
//   req,
//   res,
//   next
// ) => {
//   try {
//     const worker = await Worker.findById(
//       req.user.id
//     );

//     if (!worker) {
//       return res.status(404).json({
//         status: "error",
//         message: "Worker profile not found.",
//       });
//     }

//     const body = req.body || {};

//     // Accept both:
//     // { kycDocuments: {...} }
//     // and
//     // { aadhaar, pan, certificate }

//     let kycData = {};

//     if (
//       body.kycDocuments &&
//       typeof body.kycDocuments === "object" &&
//       !Array.isArray(body.kycDocuments)
//     ) {
//       kycData = {
//         ...body.kycDocuments,
//       };
//     }

//     if (body.aadhaar !== undefined) {
//       kycData.aadhaar = body.aadhaar;
//     }

//     if (body.pan !== undefined) {
//       kycData.pan = body.pan;
//     }

//     if (body.certificate !== undefined) {
//       kycData.certificate =
//         body.certificate;
//     }

//     if (
//       Object.keys(kycData).length === 0
//     ) {
//       return res.status(400).json({
//         status: "error",
//         message:
//           "At least one KYC document is required.",
//       });
//     }

//     worker.kycDocuments = {
//       ...(worker.kycDocuments || {}),
//       ...kycData,
//     };

//     await worker.save();

//     const updatedWorker =
//       await Worker.findById(
//         worker._id
//       )
//         .populate("serviceCategory")
//         .select("-passwordHash")
//         .lean();

//     return res.status(200).json({
//       status: "success",
//       message: "Worker KYC updated successfully.",
//       data: updatedWorker,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // =====================================================
// // AVAILABILITY
// // =====================================================

// exports.availability = async (
//   req,
//   res,
//   next
// ) => {
//   try {
//     const status = String(
//       req.body?.status || ""
//     )
//       .trim()
//       .toUpperCase();

//     if (!["ON", "OFF"].includes(status)) {
//       return res.status(400).json({
//         status: "error",
//         message:
//           "Availability must be ON or OFF.",
//       });
//     }

//     const worker =
//       await Worker.findById(
//         req.user.id
//       );

//     if (!worker) {
//       return res.status(404).json({
//         status: "error",
//         message: "Worker profile not found.",
//       });
//     }

//     worker.availabilityStatus =
//       status;

//     await worker.save();

//     const updatedWorker =
//       await Worker.findById(
//         worker._id
//       )
//         .populate("serviceCategory")
//         .select("-passwordHash")
//         .lean();

//     return res.status(200).json({
//       status: "success",
//       message:
//         `Worker availability updated to ${status}.`,
//       data: updatedWorker,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // =====================================================
// // SERVICE LIST
// // =====================================================

// exports.services = async (
//   req,
//   res,
//   next
// ) => {
//   try {
//     const data =
//       await workerService.getServices();

//     return res.status(200).json({
//       status: "success",
//       data,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // =====================================================
// // SELECT SERVICES
// // =====================================================

// exports.selectServices = async (
//   req,
//   res,
//   next
// ) => {
//   try {
//     const services =
//       req.body.services;

//     if (!Array.isArray(services)) {
//       return res.status(400).json({
//         status: "error",
//         message:
//           "Services must be an array.",
//       });
//     }

//     const worker =
//       await Worker.findById(
//         req.user.id
//       );

//     if (!worker) {
//       return res.status(404).json({
//         status: "error",
//         message: "Worker profile not found.",
//       });
//     }

//     // Save serviceCategory directly
//     // so selected services definitely persist.
//     worker.serviceCategory =
//       services;

//     await worker.save();

//     const updatedWorker =
//       await Worker.findById(
//         worker._id
//       )
//         .populate("serviceCategory")
//         .select("-passwordHash")
//         .lean();

//     return res.status(200).json({
//       status: "success",
//       message:
//         "Worker services updated successfully.",
//       data: updatedWorker,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // =====================================================
// // GET BOOKING REQUESTS
// // =====================================================

// exports.getBookingRequests = async (
//   req,
//   res,
//   next
// ) => {
//   try {
//     const worker =
//       await Worker.findById(
//         req.user.id
//       );

//     if (!worker) {
//       return res.status(404).json({
//         status: "error",
//         message:
//           "Worker profile not found.",
//       });
//     }

//     if (
//       worker.status !== "approved"
//     ) {
//       return res.status(403).json({
//         status: "error",
//         message:
//           "Your worker profile is awaiting admin approval.",
//       });
//     }

//     const requests =
//       await workerMatchingService.getWorkerRequests(
//         worker._id
//       );

//     return res.status(200).json({
//       status: "success",
//       data: requests,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // =====================================================
// // ACCEPT BOOKING REQUEST
// // =====================================================

// exports.acceptBookingRequest =
//   async (
//     req,
//     res,
//     next
//   ) => {
//     try {
//       const {
//         requestId,
//       } = req.params;

//       const worker =
//         await Worker.findById(
//           req.user.id
//         );

//       if (!worker) {
//         return res.status(404).json({
//           status: "error",
//           message:
//             "Worker profile not found.",
//         });
//       }

//       if (
//         worker.status !==
//           "approved" ||
//         worker.availabilityStatus !==
//           "ON"
//       ) {
//         return res.status(403).json({
//           status: "error",
//           message:
//             "Only approved, online workers can accept bookings.",
//         });
//       }

//       const result =
//         await workerMatchingService.acceptBookingRequest(
//           requestId,
//           worker._id
//         );

//       return res.status(200).json({
//         status: "success",
//         message:
//           "Booking accepted successfully",
//         data: result,
//       });
//     } catch (err) {
//       next(err);
//     }
//   };

// // =====================================================
// // REJECT BOOKING REQUEST
// // =====================================================

// exports.rejectBookingRequest =
//   async (
//     req,
//     res,
//     next
//   ) => {
//     try {
//       const {
//         requestId,
//       } = req.params;

//       const worker =
//         await Worker.findById(
//           req.user.id
//         );

//       if (!worker) {
//         return res.status(404).json({
//           status: "error",
//           message:
//             "Worker profile not found.",
//         });
//       }

//       const result =
//         await workerMatchingService.rejectBookingRequest(
//           requestId,
//           worker._id
//         );

//       return res.status(200).json({
//         status: "success",
//         message:
//           "Booking rejected successfully",
//         data: result,
//       });
//     } catch (err) {
//       next(err);
//     }
//   };

// // =====================================================
// // GET ASSIGNED BOOKING
// // =====================================================

// exports.getAssignedBooking =
//   async (
//     req,
//     res,
//     next
//   ) => {
//     try {
//       const worker =
//         await Worker.findById(
//           req.user.id
//         );

//       if (!worker) {
//         return res.status(404).json({
//           status: "error",
//           message:
//             "Worker profile not found.",
//         });
//       }

//       const booking =
//         await workerMatchingService.getAssignedBooking(
//           worker._id
//         );

//       if (!booking) {
//         return res.status(404).json({
//           status: "error",
//           message:
//             "No assigned booking found.",
//         });
//       }

//       return res.status(200).json({
//         status: "success",
//         data: booking,
//       });
//     } catch (err) {
//       next(err);
//     }
//   };

// // =====================================================
// // UPDATE BOOKING STATUS
// // =====================================================

// // exports.updateBookingStatus =
// //   async (
// //     req,
// //     res,
// //     next
// //   ) => {
// //     try {
// //       const {
// //         bookingId,
// //       } = req.params;

// //       const {
// //         status,
// //       } = req.body;

// //       if (!status) {
// //         return res.status(400).json({
// //           status: "error",
// //           message:
// //             "Status is required.",
// //         });
// //       }

// //       const worker =
// //         await Worker.findById(
// //           req.user.id
// //         );

// //       if (!worker) {
// //         return res.status(404).json({
// //           status: "error",
// //           message:
// //             "Worker profile not found.",
// //         });
// //       }

// //       const booking =
// //         await workerMatchingService.updateBookingStatus(
// //           bookingId,
// //           worker._id,
// //           status
// //         );

// //       return res.status(200).json({
// //         status: "success",
// //         data: booking,
// //       });
// //     } catch (err) {
// //       next(err);
// //     }
// //   };


// // =====================================================
// // UPDATE BOOKING STATUS  (+ optional paymentStatus)
// // =====================================================

// exports.updateBookingStatus = async (req, res, next) => {
//   try {
//     const { bookingId } = req.params;

//     const {
//       status,
//       paymentStatus,
//       paymentMethod,
//       paidAmount,
//     } = req.body || {};

//     if (!status && !paymentStatus) {
//       return res.status(400).json({
//         status: "error",
//         message: "Status or paymentStatus is required.",
//       });
//     }

//     const worker = await Worker.findById(req.user.id);

//     if (!worker) {
//       return res.status(404).json({
//         status: "error",
//         message: "Worker profile not found.",
//       });
//     }

//     let booking = null;

//     // 1) bookingStatus update (purana flow same)
//     if (status) {
//       booking = await workerMatchingService.updateBookingStatus(
//         bookingId,
//         worker._id,
//         status
//       );
//     }

//     // 2) paymentStatus update (ye pehle missing tha)
//     if (paymentStatus || paymentMethod) {
//       const Booking = require("../models/Booking");

//       const paymentUpdate = {};

//       if (paymentStatus) {
//         const normalized = String(paymentStatus).trim().toLowerCase();
//         if (!["pending", "paid", "failed"].includes(normalized)) {
//           return res.status(400).json({
//             status: "error",
//             message: "paymentStatus must be pending, paid or failed.",
//           });
//         }
//         paymentUpdate.paymentStatus = normalized;
//       }

//       if (paymentMethod) {
//         paymentUpdate.paymentMethod = paymentMethod;
//       }

//       if (paidAmount !== undefined && paidAmount !== null) {
//         paymentUpdate.paidAmount = Number(paidAmount);
//       }

//       booking = await Booking.findOneAndUpdate(
//         {
//           _id: bookingId,
//           workerId: worker._id,
//         },
//         { $set: paymentUpdate },
//         { new: true }
//       );

//       if (!booking) {
//         // fallback without workerId check (agar workerId null ho kabhi)
//         booking = await Booking.findByIdAndUpdate(
//           bookingId,
//           { $set: paymentUpdate },
//           { new: true }
//         );
//       }
//     }

//     if (!booking) {
//       return res.status(404).json({
//         status: "error",
//         message: "Booking not found.",
//       });
//     }

//     return res.status(200).json({
//       status: "success",
//       data: booking,
//     });
//   } catch (err) {
//     next(err);
//   }
// };
// // =====================================================
// // UPDATE LOCATION
// // =====================================================

// exports.updateLocation = async (
//   req,
//   res,
//   next
// ) => {
//   try {
//     const {
//       latitude,
//       longitude,
//     } = req.body;

//     if (
//       latitude === undefined ||
//       longitude === undefined
//     ) {
//       return res.status(400).json({
//         status: "error",
//         message:
//           "Latitude and longitude are required.",
//       });
//     }

//     const lat = Number(latitude);
//     const lng = Number(longitude);

//     if (
//       !Number.isFinite(lat) ||
//       !Number.isFinite(lng)
//     ) {
//       return res.status(400).json({
//         status: "error",
//         message:
//           "Latitude and longitude must be valid numbers.",
//       });
//     }

//     if (
//       lat < -90 ||
//       lat > 90 ||
//       lng < -180 ||
//       lng > 180
//     ) {
//       return res.status(400).json({
//         status: "error",
//         message:
//           "Invalid latitude or longitude range.",
//       });
//     }

//     const worker =
//       await Worker.findById(
//         req.user.id
//       );

//     if (!worker) {
//       return res.status(404).json({
//         status: "error",
//         message:
//           "Worker profile not found.",
//       });
//     }

//     // Save directly as GeoJSON:
//     // [longitude, latitude]
//     worker.location = {
//       type: "Point",
//       coordinates: [
//         lng,
//         lat,
//       ],
//     };

//     await worker.save();

//     const updatedWorker =
//       await Worker.findById(
//         worker._id
//       )
//         .populate("serviceCategory")
//         .select("-passwordHash")
//         .lean();

//     return res.status(200).json({
//       status: "success",
//       message:
//         "Location updated successfully",
//       data: updatedWorker,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // =====================================================
// // WORKER JOB STATISTICS
// // =====================================================



// // =====================================================
// // WORKER REQUEST HISTORY
// // =====================================================
// exports.getRequestHistory = async (req, res, next) => {
//   try {
//     const worker = await Worker.findById(req.user.id);
//     if (!worker) {
//       return res.status(404).json({
//         status: "error",
//         message: "Worker profile not found.",
//       });
//     }

//     const history = await workerMatchingService.getWorkerRequestHistory(
//       worker._id
//     );

//     return res.status(200).json({
//       status: "success",
//       data: history,
//     });
//   } catch (err) {
//     next(err);
//   }
// };
// exports.getJobStats = async (
//   req,
//   res,
//   next
// ) => {
//   try {
//     const worker =
//       await Worker.findById(
//         req.user.id
//       );

//     if (!worker) {
//       return res.status(404).json({
//         status: "error",
//         message:
//           "Worker profile not found.",
//       });
//     }

//     const stats =
//       await workerMatchingService.getWorkerJobStats(
//         worker._id
//       );

//     return res.status(200).json({
//       status: "success",
//       data: stats,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // =====================================================
// // WORKER COMPLETED JOBS
// // =====================================================

// exports.getCompletedJobs = async (
//   req,
//   res,
//   next
// ) => {
//   try {
//     const worker =
//       await Worker.findById(
//         req.user.id
//       );

//     if (!worker) {
//       return res.status(404).json({
//         status: "error",
//         message:
//           "Worker profile not found.",
//       });
//     }

//     const jobs =
//       await workerMatchingService.getWorkerCompletedJobs(
//         worker._id
//       );

//     return res.status(200).json({
//       status: "success",
//       data: jobs,
//     });
//   } catch (err) {
//     next(err);
//   }
// };
// // =====================================================
// // MARK PAYMENT PAID
// // PATCH /api/workers/bookings/:bookingId/payment
// // =====================================================

// exports.markBookingPayment = async (req, res, next) => {
//   try {
//     const { bookingId } = req.params;
//     const {
//       paymentStatus = "paid",
//       paymentMethod,
//       paidAmount,
//     } = req.body || {};

//     const worker = await Worker.findById(req.user.id);

//     if (!worker) {
//       return res.status(404).json({
//         status: "error",
//         message: "Worker profile not found.",
//       });
//     }

//     const Booking = require("../models/Booking");

//     const normalized = String(paymentStatus).trim().toLowerCase();
//     if (!["pending", "paid", "failed"].includes(normalized)) {
//       return res.status(400).json({
//         status: "error",
//         message: "paymentStatus must be pending, paid or failed.",
//       });
//     }

//     const update = {
//       paymentStatus: normalized,
//     };

//     if (paymentMethod) {
//       update.paymentMethod = paymentMethod;
//     }

//     if (paidAmount !== undefined && paidAmount !== null) {
//       update.paidAmount = Number(paidAmount);
//     }

//     let booking = await Booking.findOneAndUpdate(
//       {
//         _id: bookingId,
//         workerId: worker._id,
//       },
//       { $set: update },
//       { new: true }
//     );

//     if (!booking) {
//       booking = await Booking.findByIdAndUpdate(
//         bookingId,
//         { $set: update },
//         { new: true }
//       );
//     }

//     if (!booking) {
//       return res.status(404).json({
//         status: "error",
//         message: "Booking not found.",
//       });
//     }

//     return res.status(200).json({
//       status: "success",
//       message: "Payment status updated.",
//       data: booking,
//     });
//   } catch (err) {
//     next(err);
//   }
// };



const workerService = require("../services/workerService");
const workerMatchingService = require("../services/workerMatchingService");
const Worker = require("../models/Worker");
const User = require("../models/User");
const Booking = require("../models/Booking");

// =====================================================
// COMMON HELPERS
// =====================================================

const getWorkerId = (req) => req.user?._id || req.user?.id;

const handleDuplicateError = (err, res) => {
  if (err.code === 11000) {
    const field =
      Object.keys(err.keyPattern || {})[0] || "field";

    return res.status(409).json({
      status: "error",
      message: `Worker with this ${field} already exists.`,
    });
  }

  return null;
};

const getCompleteWorker = async (workerId) => {
  return Worker.findById(workerId)
    .populate("serviceCategory")
    .select("-passwordHash")
    .lean();
};

const getAuthenticatedWorker = async (req) => {
  return Worker.findById(getWorkerId(req));
};

// =====================================================
// REGISTER WORKER
// User must already be logged in using phone OTP.
// =====================================================

exports.register = async (req, res, next) => {
  try {
    if (!req.user || !getWorkerId(req)) {
      return res.status(401).json({
        status: "error",
        message: "Please login using OTP first.",
      });
    }

    const result = await workerService.registerWorker(
      req.body || {},
      getWorkerId(req)
    );

    return res.status(201).json({
      status: "success",
      message:
        "Worker application submitted successfully. Awaiting admin approval.",
      data: result,
    });
  } catch (err) {
    const duplicateResponse = handleDuplicateError(err, res);
    if (duplicateResponse) return duplicateResponse;

    next(err);
  }
};

// =====================================================
// WORKER LOGIN
// Email/password login is disabled.
// Worker login happens through common phone OTP login.
// =====================================================

exports.login = async (req, res) => {
  return res.status(410).json({
    status: "error",
    message:
      "Worker email/password login is disabled. Please login using your registered phone number and OTP.",
  });
};

// =====================================================
// PROFILE
// =====================================================

exports.profile = async (req, res, next) => {
  try {
    const worker = await getCompleteWorker(getWorkerId(req));

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    return res.status(200).json({
      status: "success",
      data: worker,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// UPDATE PROFILE
// =====================================================

exports.updateProfile = async (req, res, next) => {
  try {
    const worker = await getAuthenticatedWorker(req);

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    const body = req.body || {};

    // Phone number is the OTP login identity.
    // It must not be changed through profile update.
    if (
      body.phone !== undefined &&
      String(body.phone).trim() !== String(worker.phone).trim()
    ) {
      return res.status(400).json({
        status: "error",
        message:
          "Phone number cannot be changed here. Phone number change requires a separate OTP verification process.",
      });
    }

    // Basic profile fields
    if (body.name !== undefined) {
      worker.name = String(body.name).trim();
    }

    if (body.email !== undefined) {
      worker.email = body.email
        ? String(body.email).trim().toLowerCase()
        : undefined;
    }

    if (body.profileImage !== undefined) {
      worker.profileImage = body.profileImage;
    }

    if (body.address !== undefined) {
      worker.address = body.address;
    }

    if (body.city !== undefined) {
      worker.city = body.city;
    }

    if (body.state !== undefined) {
      worker.state = body.state;
    }

    if (body.pincode !== undefined) {
      worker.pincode = body.pincode;
    }

    if (body.experience !== undefined) {
      const experience = Number(body.experience);

      if (!Number.isFinite(experience) || experience < 0) {
        return res.status(400).json({
          status: "error",
          message: "Experience must be a valid non-negative number.",
        });
      }

      worker.experience = experience;
    }

    // Service categories
    if (body.serviceCategory !== undefined) {
      if (!Array.isArray(body.serviceCategory)) {
        return res.status(400).json({
          status: "error",
          message: "serviceCategory must be an array.",
        });
      }

      worker.serviceCategory = body.serviceCategory;
    }

    // Alternate frontend field
    if (body.services !== undefined) {
      if (!Array.isArray(body.services)) {
        return res.status(400).json({
          status: "error",
          message: "services must be an array.",
        });
      }

      worker.serviceCategory = body.services;
    }

    // KYC documents
    if (body.kycDocuments !== undefined) {
      if (
        !body.kycDocuments ||
        typeof body.kycDocuments !== "object" ||
        Array.isArray(body.kycDocuments)
      ) {
        return res.status(400).json({
          status: "error",
          message: "kycDocuments must be an object.",
        });
      }

      worker.kycDocuments = {
        ...(worker.kycDocuments?.toObject?.() ||
          worker.kycDocuments ||
          {}),
        ...body.kycDocuments,
      };
    }

    // Direct KYC fields
    if (
      body.aadhaar !== undefined ||
      body.pan !== undefined ||
      body.certificate !== undefined
    ) {
      const currentKyc =
        worker.kycDocuments?.toObject?.() ||
        worker.kycDocuments ||
        {};

      worker.kycDocuments = {
        ...currentKyc,
        ...(body.aadhaar !== undefined
          ? { aadhaar: body.aadhaar }
          : {}),
        ...(body.pan !== undefined
          ? { pan: body.pan }
          : {}),
        ...(body.certificate !== undefined
          ? { certificate: body.certificate }
          : {}),
      };
    }

    // Availability
    if (body.availabilityStatus !== undefined) {
      const availability = String(body.availabilityStatus)
        .trim()
        .toUpperCase();

      if (!["ON", "OFF"].includes(availability)) {
        return res.status(400).json({
          status: "error",
          message: "Availability status must be ON or OFF.",
        });
      }

      if (worker.status !== "approved" && availability === "ON") {
        return res.status(403).json({
          status: "error",
          message: "Only approved workers can go online.",
        });
      }

      worker.availabilityStatus = availability;
    }

    // GeoJSON location
    if (body.location !== undefined) {
      if (
        !body.location ||
        !Array.isArray(body.location.coordinates) ||
        body.location.coordinates.length !== 2
      ) {
        return res.status(400).json({
          status: "error",
          message: "Invalid location coordinates.",
        });
      }

      const longitude = Number(body.location.coordinates[0]);
      const latitude = Number(body.location.coordinates[1]);

      if (
        !Number.isFinite(longitude) ||
        !Number.isFinite(latitude) ||
        longitude < -180 ||
        longitude > 180 ||
        latitude < -90 ||
        latitude > 90
      ) {
        return res.status(400).json({
          status: "error",
          message: "Invalid location coordinates.",
        });
      }

      worker.location = {
        type: "Point",
        coordinates: [longitude, latitude],
      };
    }

    // Direct latitude/longitude support
    if (
      body.latitude !== undefined ||
      body.longitude !== undefined
    ) {
      if (
        body.latitude === undefined ||
        body.longitude === undefined
      ) {
        return res.status(400).json({
          status: "error",
          message: "Both latitude and longitude are required.",
        });
      }

      const latitude = Number(body.latitude);
      const longitude = Number(body.longitude);

      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        return res.status(400).json({
          status: "error",
          message: "Invalid latitude or longitude.",
        });
      }

      worker.location = {
        type: "Point",
        coordinates: [longitude, latitude],
      };
    }

    await worker.save();

    // Keep User name synchronized with Worker name
    if (worker.userId && body.name !== undefined) {
      await User.findByIdAndUpdate(worker.userId, {
        $set: { name: worker.name },
      });
    }

    const updatedWorker = await getCompleteWorker(worker._id);

    return res.status(200).json({
      status: "success",
      message: "Worker profile updated successfully.",
      data: updatedWorker,
    });
  } catch (err) {
    const duplicateResponse = handleDuplicateError(err, res);
    if (duplicateResponse) return duplicateResponse;

    next(err);
  }
};

// =====================================================
// UPDATE KYC
// =====================================================

exports.updateKYC = async (req, res, next) => {
  try {
    const worker = await getAuthenticatedWorker(req);

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    const body = req.body || {};
    let kycData = {};

    if (body.kycDocuments !== undefined) {
      if (
        !body.kycDocuments ||
        typeof body.kycDocuments !== "object" ||
        Array.isArray(body.kycDocuments)
      ) {
        return res.status(400).json({
          status: "error",
          message: "kycDocuments must be an object.",
        });
      }

      kycData = { ...body.kycDocuments };
    }

    if (body.aadhaar !== undefined) {
      kycData.aadhaar = body.aadhaar;
    }

    if (body.pan !== undefined) {
      kycData.pan = body.pan;
    }

    if (body.certificate !== undefined) {
      kycData.certificate = body.certificate;
    }

    if (Object.keys(kycData).length === 0) {
      return res.status(400).json({
        status: "error",
        message: "At least one KYC document is required.",
      });
    }

    const currentKyc =
      worker.kycDocuments?.toObject?.() ||
      worker.kycDocuments ||
      {};

    worker.kycDocuments = {
      ...currentKyc,
      ...kycData,
    };

    await worker.save();

    const updatedWorker = await getCompleteWorker(worker._id);

    return res.status(200).json({
      status: "success",
      message: "Worker KYC updated successfully.",
      data: updatedWorker,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// AVAILABILITY
// =====================================================

exports.availability = async (req, res, next) => {
  try {
    const status = String(req.body?.status || "")
      .trim()
      .toUpperCase();

    if (!["ON", "OFF"].includes(status)) {
      return res.status(400).json({
        status: "error",
        message: "Availability must be ON or OFF.",
      });
    }

    const worker = await getAuthenticatedWorker(req);

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    if (status === "ON" && worker.status !== "approved") {
      return res.status(403).json({
        status: "error",
        message: "Only approved workers can go online.",
      });
    }

    worker.availabilityStatus = status;
    await worker.save();

    const updatedWorker = await getCompleteWorker(worker._id);

    return res.status(200).json({
      status: "success",
      message: `Worker availability updated to ${status}.`,
      data: updatedWorker,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// SERVICE LIST
// =====================================================

exports.services = async (req, res, next) => {
  try {
    const data = await workerService.getServices();

    return res.status(200).json({
      status: "success",
      data,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// SELECT SERVICES
// =====================================================

exports.selectServices = async (req, res, next) => {
  try {
    const services = req.body?.services;

    if (!Array.isArray(services)) {
      return res.status(400).json({
        status: "error",
        message: "Services must be an array.",
      });
    }

    const worker = await getAuthenticatedWorker(req);

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    worker.serviceCategory = services;
    await worker.save();

    const updatedWorker = await getCompleteWorker(worker._id);

    return res.status(200).json({
      status: "success",
      message: "Worker services updated successfully.",
      data: updatedWorker,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// GET BOOKING REQUESTS
// =====================================================

exports.getBookingRequests = async (req, res, next) => {
  try {
    const worker = await getAuthenticatedWorker(req);

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    if (worker.status !== "approved") {
      return res.status(403).json({
        status: "error",
        message: "Your worker profile is awaiting admin approval.",
      });
    }

    const requests =
      await workerMatchingService.getWorkerRequests(worker._id);

    return res.status(200).json({
      status: "success",
      data: requests,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// ACCEPT BOOKING REQUEST
// =====================================================

exports.acceptBookingRequest = async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const worker = await getAuthenticatedWorker(req);

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    if (
      worker.status !== "approved" ||
      worker.availabilityStatus !== "ON"
    ) {
      return res.status(403).json({
        status: "error",
        message:
          "Only approved, online workers can accept bookings.",
      });
    }

    const result =
      await workerMatchingService.acceptBookingRequest(
        requestId,
        worker._id
      );

    return res.status(200).json({
      status: "success",
      message: "Booking accepted successfully.",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// REJECT BOOKING REQUEST
// =====================================================

exports.rejectBookingRequest = async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const worker = await getAuthenticatedWorker(req);

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    if (worker.status !== "approved") {
      return res.status(403).json({
        status: "error",
        message: "Only approved workers can reject bookings.",
      });
    }

    const result =
      await workerMatchingService.rejectBookingRequest(
        requestId,
        worker._id
      );

    return res.status(200).json({
      status: "success",
      message: "Booking rejected successfully.",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// GET ASSIGNED BOOKING
// =====================================================

exports.getAssignedBooking = async (req, res, next) => {
  try {
    const worker = await getAuthenticatedWorker(req);

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    if (worker.status !== "approved") {
      return res.status(403).json({
        status: "error",
        message: "Worker account is not approved.",
      });
    }

    const booking =
      await workerMatchingService.getAssignedBooking(worker._id);

    if (!booking) {
      return res.status(404).json({
        status: "error",
        message: "No assigned booking found.",
      });
    }

    return res.status(200).json({
      status: "success",
      data: booking,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// UPDATE BOOKING STATUS AND PAYMENT DETAILS
// =====================================================

exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { bookingId } = req.params;

    const {
      status,
      paymentStatus,
      paymentMethod,
      paidAmount,
    } = req.body || {};

    if (!status && !paymentStatus && !paymentMethod &&
        paidAmount === undefined) {
      return res.status(400).json({
        status: "error",
        message: "At least one booking or payment field is required.",
      });
    }

    const worker = await getAuthenticatedWorker(req);

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    if (worker.status !== "approved") {
      return res.status(403).json({
        status: "error",
        message: "Worker account is not approved.",
      });
    }

    let booking = null;

    // Booking status update
    if (status) {
      booking = await workerMatchingService.updateBookingStatus(
        bookingId,
        worker._id,
        status
      );
    }

    // Payment update
    if (
      paymentStatus !== undefined ||
      paymentMethod !== undefined ||
      paidAmount !== undefined
    ) {
      const paymentUpdate = {};

      if (paymentStatus !== undefined) {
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

        paymentUpdate.paymentStatus = normalized;
      }

      if (paymentMethod !== undefined) {
        paymentUpdate.paymentMethod = paymentMethod;
      }

      if (paidAmount !== undefined && paidAmount !== null) {
        const amount = Number(paidAmount);

        if (!Number.isFinite(amount) || amount < 0) {
          return res.status(400).json({
            status: "error",
            message: "paidAmount must be a valid non-negative number.",
          });
        }

        paymentUpdate.paidAmount = amount;
      }

      // Only update a booking assigned to this worker.
      booking = await Booking.findOneAndUpdate(
        {
          _id: bookingId,
          workerId: worker._id,
        },
        { $set: paymentUpdate },
        { new: true, runValidators: true }
      );
    }

    if (!booking) {
      return res.status(404).json({
        status: "error",
        message: "Booking not found or not assigned to this worker.",
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Booking updated successfully.",
      data: booking,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// UPDATE LOCATION
// =====================================================

exports.updateLocation = async (req, res, next) => {
  try {
    const { latitude, longitude } = req.body || {};

    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        status: "error",
        message: "Latitude and longitude are required.",
      });
    }

    const lat = Number(latitude);
    const lng = Number(longitude);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid latitude or longitude.",
      });
    }

    const worker = await getAuthenticatedWorker(req);

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    worker.location = {
      type: "Point",
      coordinates: [lng, lat],
    };

    await worker.save();

    const updatedWorker = await getCompleteWorker(worker._id);

    return res.status(200).json({
      status: "success",
      message: "Location updated successfully.",
      data: updatedWorker,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// WORKER REQUEST HISTORY
// =====================================================

exports.getRequestHistory = async (req, res, next) => {
  try {
    const worker = await getAuthenticatedWorker(req);

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    const history =
      await workerMatchingService.getWorkerRequestHistory(
        worker._id
      );

    return res.status(200).json({
      status: "success",
      data: history,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// WORKER JOB STATISTICS
// =====================================================

exports.getJobStats = async (req, res, next) => {
  try {
    const worker = await getAuthenticatedWorker(req);

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    const stats =
      await workerMatchingService.getWorkerJobStats(worker._id);

    return res.status(200).json({
      status: "success",
      data: stats,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// WORKER COMPLETED JOBS
// =====================================================

exports.getCompletedJobs = async (req, res, next) => {
  try {
    const worker = await getAuthenticatedWorker(req);

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    const jobs =
      await workerMatchingService.getWorkerCompletedJobs(
        worker._id
      );

    return res.status(200).json({
      status: "success",
      data: jobs,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// MARK BOOKING PAYMENT PAID
// PATCH /api/workers/bookings/:bookingId/payment
// =====================================================

exports.markBookingPayment = async (req, res, next) => {
  try {
    const { bookingId } = req.params;

    const {
      paymentStatus = "paid",
      paymentMethod,
      paidAmount,
    } = req.body || {};

    const worker = await getAuthenticatedWorker(req);

    if (!worker) {
      return res.status(404).json({
        status: "error",
        message: "Worker profile not found.",
      });
    }

    if (worker.status !== "approved") {
      return res.status(403).json({
        status: "error",
        message: "Worker account is not approved.",
      });
    }

    const normalized = String(paymentStatus)
      .trim()
      .toLowerCase();

    if (!["pending", "paid", "failed"].includes(normalized)) {
      return res.status(400).json({
        status: "error",
        message: "paymentStatus must be pending, paid or failed.",
      });
    }

    const update = {
      paymentStatus: normalized,
    };

    if (paymentMethod !== undefined) {
      update.paymentMethod = paymentMethod;
    }

    if (paidAmount !== undefined && paidAmount !== null) {
      const amount = Number(paidAmount);

      if (!Number.isFinite(amount) || amount < 0) {
        return res.status(400).json({
          status: "error",
          message: "paidAmount must be a valid non-negative number.",
        });
      }

      update.paidAmount = amount;
    }

    // Do not update bookings belonging to another worker.
    const booking = await Booking.findOneAndUpdate(
      {
        _id: bookingId,
        workerId: worker._id,
      },
      { $set: update },
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({
        status: "error",
        message: "Booking not found or not assigned to this worker.",
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Payment status updated.",
      data: booking,
    });
  } catch (err) {
    next(err);
  }
};











