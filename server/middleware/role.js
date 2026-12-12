/**
 * Role-based access control middleware.
 * Example: router.get('/admin', auth, requireRole('admin'), handler)
 */
module.exports = function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied for your role' });
    }
    next();
  };
};
