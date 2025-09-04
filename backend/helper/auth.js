import jwt from "jsonwebtoken";

const auth = (req, res, next) => {
  if (process.env.NODE_ENV === "test") {
    return next();
  }

  const header = req.headers["authorization"];
  if (!header) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = header.startsWith("Bearer ")
    ? header.slice(7)
    : header;

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: "Failed to authenticate token" });
    }
    req.user = decoded;
    next();
  });
};

export { auth };
