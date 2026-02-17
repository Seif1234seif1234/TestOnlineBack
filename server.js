require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

/* --------- Test Route --------- */
app.get("/", (req, res) => {
  res.json({ message: "Backend is working 🚀" });
});

/* --------- Login Route --------- */
app.post("/login", (req, res) => {
  const { username } = req.body;

  const token = jwt.sign(
    { id: 1, username },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Strict",
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  res.json({ message: "Login success ✅" });
});

/* --------- Protected Route --------- */
app.get("/profile", (req, res) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: "Not authorized" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ user: decoded });
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});

/* --------- Logout --------- */
app.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out 👋" });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
