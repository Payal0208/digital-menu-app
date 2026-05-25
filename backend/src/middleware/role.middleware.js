export const allowRoles = (...roles) => {

  return (req, res, next) => {

    console.log("========== ROLE DEBUG ==========");
    console.log("REQ.USER =>", req.user);

    const userRole = Number(req.user?.role_id);

    console.log("USER ROLE =>", userRole);
    console.log("ALLOWED ROLES =>", roles);

    if (!userRole) {

      return res.status(403).json({
        message: "role_id missing in token"
      });

    }

    if (!roles.includes(userRole)) {

      return res.status(403).json({
        message: "Access denied"
      });

    }

    next();

  };

};