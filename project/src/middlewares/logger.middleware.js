const { v4: uuid } = require("uuid");

exports.requestLogger = (req, res, next) => {
  req.id = uuid();
  console.log(`[${req.id}] ${req.method} ${req.url}`);
  next();
};