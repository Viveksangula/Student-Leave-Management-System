const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  const token = req.header('x-auth-token');

  // DEBUG LOGS - These will show up in your Terminal
  console.log("--- Security Check ---");
  console.log("Token received in header:", token ? "YES (starts with " + token.substring(0,10) + "...)" : "NO TOKEN FOUND");
  console.log("Secret being used:", process.env.JWT_SECRET);

  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    console.log("JWT Verification Error:", err.message);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const roleCheck = (allowedRoles) => (req, res, next) => {
  if (!req.user || !req.user.role) {
    return res.status(401).json({ message: 'User not authenticated' });
  }

  const userRole = (req.user.role || '').toUpperCase();
  const normalizedAllowed = allowedRoles.map(r => {
    let upper = r.toUpperCase();
    if (upper === 'CLASSTEACHER') return 'TEACHER';
    return upper;
  });

  let effectiveUserRole = userRole;
  if (effectiveUserRole === 'CLASSTEACHER') effectiveUserRole = 'TEACHER';

  if (!normalizedAllowed.includes(effectiveUserRole) && !normalizedAllowed.includes(userRole)) {
    return res.status(403).json({ message: 'Access denied: insufficient role' });
  }
  next();
};

module.exports = { auth, roleCheck };