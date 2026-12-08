// // const express = require("express");
// // const { protect, authorizeRoles } = require("../middleware/auth");
// // const bookingController = require("../controllers/bookingController");

// // const router = express.Router();

// // /**
// //  * ==========================================
// //  * BOOKING ROUTES
// //  * Base URL : /api/bookings
// //  * ==========================================
// //  */

// // /**
// //  * CREATE NEW BOOKING
// //  * POST /api/bookings
// //  */
// // router.post("/", protect, bookingController.createBooking);

// // /**
// //  * GET LOGGED-IN USER BOOKINGS
// //  * GET /api/bookings
// //  */
// // router.get("/", protect, bookingController.listBookings);

// // /**
// //  * GET ALL BOOKINGS (ADMIN ONLY)
// //  * GET /api/bookings/admin/all
// //  *
// //  * NOTE:
// //  * This route MUST be above "/:id"
// //  * otherwise Express will treat "admin"
// //  * as the booking id.
// //  */
// // router.get(
// //   "/admin/all",
// //   protect,
// //   authorizeRoles("admin"),
// //   bookingController.adminAll,
// // );

// // /**
// //  * GET SINGLE BOOKING
// //  * GET /api/bookings/:id
// //  */
// // router.get("/:id", protect, bookingController.getBooking);

// // /**
// //  * UPDATE BOOKING STATUS
// //  * PATCH /api/bookings/:id/status
// //  */
// // router.patch(
// //   "/:id/status",
// //   protect,
// //   authorizeRoles("admin"),
// //   bookingController.updateStatus,
// // );

// // /**
// //  * UPDATE PAYMENT STATUS
// //  * PATCH /api/bookings/:id/payment
// //  */
// // router.patch(
// //   "/:id/payment",
// //   protect,
// //   authorizeRoles("admin"),
// //   bookingController.updatePaymentStatus
// // );



// // module.exports = router;






// const express = require("express");
// const {
//   protect,
//   authorizeRoles,
// } = require("../middleware/auth");

// const bookingController = require("../controllers/bookingController");

// const router = express.Router();

// // ============================================================
// // BOOKING ROUTES
// // Base URL: /api/bookings
// // ============================================================

// // CREATE NEW BOOKING
// // POST /api/bookings
// router.post(
//   "/",
//   protect,
//   authorizeRoles("user"),
//   bookingController.createBooking
// );

// // GET LOGGED-IN USER BOOKINGS
// // GET /api/bookings
// router.get(
//   "/",
//   protect,
//   authorizeRoles("user"),
//   bookingController.listBookings
// );

// // ADMIN - GET ALL BOOKINGS
// // GET /api/bookings/admin/all
// router.get(
//   "/admin/all",
//   protect,
//   authorizeRoles("admin"),
//   bookingController.adminAll
// );

// // GET SINGLE BOOKING
// // GET /api/bookings/:id
// router.get(
//   "/:id",
//   protect,
//   bookingController.getBooking
// );

// // ADMIN - UPDATE BOOKING STATUS
// // PATCH /api/bookings/:id/status
// router.patch(
//   "/:id/status",
//   protect,
//   authorizeRoles("admin"),
//   bookingController.updateStatus
// );

// // ADMIN - UPDATE PAYMENT STATUS
// // PATCH /api/bookings/:id/payment
// router.patch(
//   "/:id/payment",
//   protect,
//   authorizeRoles("admin"),
//   bookingController.updatePaymentStatus
// );

// // ============================================================
// // EXPORT
// // ============================================================

// module.exports = router;







const express = require("express");

const {
  protect,
  authorizeRoles,
} = require("../middleware/auth");

const bookingController = require("../controllers/bookingController");

const router = express.Router();

// ============================================================
// BOOKING ROUTES
// Base URL: /api/bookings
// ============================================================

// ============================================================
// CREATE NEW BOOKING
// POST /api/bookings
// Customer only
// ============================================================

router.post(
  "/",
  protect,
  authorizeRoles("customer"),
  bookingController.createBooking
);

// ============================================================
// GET LOGGED-IN CUSTOMER BOOKINGS
// GET /api/bookings
// Customer only
// ============================================================

router.get(
  "/",
  protect,
  authorizeRoles("customer"),
  bookingController.listBookings
);

// ============================================================
// ADMIN - GET ALL BOOKINGS
// GET /api/bookings/admin/all
// Admin only
// IMPORTANT: Keep this route above /:id
// ============================================================

router.get(
  "/admin/all",
  protect,
  authorizeRoles("admin"),
  bookingController.adminAll
);

// ============================================================
// GET SINGLE BOOKING
// GET /api/bookings/:id
// Customer / Admin
// ============================================================

router.get(
  "/:id",
  protect,
  bookingController.getBooking
);

// ============================================================
// ADMIN - UPDATE BOOKING STATUS
// PATCH /api/bookings/:id/status
// Admin only
// ============================================================

router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin"),
  bookingController.updateStatus
);

// ============================================================
// ADMIN - UPDATE PAYMENT STATUS
// PATCH /api/bookings/:id/payment
// Admin only
// ============================================================

router.patch(
  "/:id/payment",
  protect,
  authorizeRoles("admin"),
  bookingController.updatePaymentStatus
);

// ============================================================
// EXPORT ROUTER
// ============================================================

module.exports = router;
