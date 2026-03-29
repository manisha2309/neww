const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");
const jwt = require("jsonwebtoken");

const prisma = new PrismaClient();

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "mysecretkey123");
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid token" });
  }
};

router.get("/", authenticateToken, async (req, res) => {
  try {
    const referrals = await prisma.referral.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(referrals);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch referrals" });
  }
});

router.post("/", authenticateToken, async (req, res) => {
  try {
    const { referrerName, referrerEmail, candidateName, candidateEmail, candidatePhone, position, relationship } = req.body;
    if (!referrerName || !candidateName || !candidateEmail || !position) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    const referral = await prisma.referral.create({
      data: {
        referrerName,
        referrerEmail:  referrerEmail  || "",
        candidateName,
        candidateEmail,
        candidatePhone: candidatePhone || "",
        position,
        relationship:   relationship   || "",
        status: "Under Review",
        reward: "$1,000",
      },
    });
    res.status(201).json(referral);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create referral" });
  }
});

router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    await prisma.referral.delete({ where: { id: req.params.id } });
    res.json({ message: "Referral deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete referral" });
  }
});

module.exports = router;