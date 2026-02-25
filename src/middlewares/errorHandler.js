const { ZodError } = require("zod");

module.exports = function errorHandler(err, req, res, next) {
  // 1) Your custom status errors
  if (err?.status) {
    return res.status(err.status).json({ message: err.message });
  }

  // 2) Zod errors (if any route throws instead of safeParse)
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Validation error",
      errors: err.flatten(),
    });
  }

  // 3) Mongo duplicate key
  if (err?.code === 11000) {
    return res.status(409).json({
      message: "Duplicate key",
      details: err.keyValue,
    });
  }

  // 4) Mongoose invalid ObjectId / cast problems
  if (err?.name === "CastError") {
    return res.status(400).json({
      message: "Invalid id format",
      details: { path: err.path, value: err.value },
    });
  }

  // 5) Mongoose schema validation
  if (err?.name === "ValidationError") {
    return res.status(400).json({
      message: "Validation error",
      details: err.errors,
    });
  }

  // 6) Multer file upload errors
  if (err?.name === "MulterError") {
    // e.g. LIMIT_FILE_SIZE
    return res.status(400).json({
      message: "Upload error",
      details: { code: err.code, field: err.field },
    });
  }

  console.error(err); // log stack server-side only

  return res.status(500).json({ message: "Internal Server Error" });
};
