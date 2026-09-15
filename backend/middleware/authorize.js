const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        status: 'error',
        message: 'Unauthorized. User role not determined.',
      });
    }

    const hasRole = allowedRoles.some(
      (role) => role.toLowerCase() === req.user.role.toLowerCase()
    );

    if (!hasRole) {
      return res.status(403).json({
        status: 'error',
        message: `Forbidden. Role '${req.user.role}' is not authorized to access this resource.`,
      });
    }

    next();
  };
};

module.exports = authorize;
