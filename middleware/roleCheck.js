// module.exports = function (...roles){

//     return function(req,res,next){

//         if(!req.user){

//             return res.status(401).json({
//                 status:"error",
//                 message:"Unauthorized"
//             });

//         }


//         if(!roles.includes(req.user.role)){

//             return res.status(403).json({

//                 status:"error",
//                 message:"Access denied"

//             });

//         }


//         next();

//     }

// }





module.exports = function (...roles) {
  return function (req, res, next) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: "error",
          message: "Unauthorized. Please login first."
        });
      }

      // Role from authentication middleware
      const userRole =
        req.auth?.role ||
        req.user.role;

      // Backward compatibility for old customer role
      const normalizedRole =
        userRole === "customer" ? "user" : userRole;

      if (!roles.includes(normalizedRole)) {
        return res.status(403).json({
          status: "error",
          message: "Access denied. You do not have permission."
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        status: "error",
        message: "Role authorization failed."
      });
    }
  };
};
