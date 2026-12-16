const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../models/dbModels");
const handle = require("../middleware/handle");

const publicUser = ({ id, name, email, role, phone }) => ({ id, name, email, role, phone });

// What the browser needs to stay logged in.
const startSession = (user) => ({
  token: jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "12h" },
  ),
  user: publicUser(user),
});

const register = handle(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (await db.findUserByEmail(email))
    return res.status(400).json({ error: "Email already registered" });

  const hashed = await bcrypt.hash(password, 10);
  const { id } = await db.createUser({ name, email, password: hashed, phone });
  res.status(201).json(startSession(await db.findUserById(id)));
});

const login = handle(async (req, res) => {
  const { email, password } = req.body;
  const user = await db.findUserByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(400).json({ error: "Invalid credentials" });
  res.json(startSession(user));
});

const verifyLogin = handle(async (req, res) => {
  const user = await db.findUserById(req.user.id);
  if (!user) return res.status(401).json({ error: "User not found" });
  res.json({ user: publicUser(user) });
});

module.exports = { register, login, verifyLogin };
