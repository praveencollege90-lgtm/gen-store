const { validationResult } = require("express-validator");

// Put after express-validator rules: answers 400 with the errors, if any.
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });
  next();
};

module.exports = validate;
