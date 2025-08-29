const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.protect = async (req, res, next) => {
  let token;

  // Check for the "Bearer" token in the Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      // Get token from header and split it to get the actual token value
      token = req.headers.authorization.split(" ")[1];

      // Verify the token using the secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find the user associated with the decoded token's ID
      req.user = await User.findById(decoded.id).select("-password");

      // Check if the user was actually found in the database
      if (!req.user) {
        return res.status(401).json({ message: "Not authorized, user not found" });
      }

      next();
    } catch (error) {
      // This catches errors like an expired or invalid token
      res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  // This handles the case where the authorization header or a valid token is missing
  if (!token) {
    res.status(401).json({ message: "Not authorized, no token" });
  }
};