const db = require("../models/dbModels");
const handle = require("../middleware/handle");

const PERIODS = [7, 30, 60];
const readDays = (req) => (PERIODS.includes(Number(req.query.days)) ? Number(req.query.days) : 30);

const summary = handle(async (req, res) => {
  res.json(await db.getSummary(readDays(req)));
});

const sales = handle(async (req, res) => {
  res.json({ sales: await db.getDailySales(readDays(req)) });
});

module.exports = { summary, sales };
