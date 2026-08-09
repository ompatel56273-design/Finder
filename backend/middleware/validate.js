const Joi = require("joi");

// Password: min 8, at least 1 uppercase, 1 number
const passwordSchema = Joi.string()
  .min(8)
  .pattern(/[A-Z]/, "uppercase")
  .pattern(/[0-9]/, "number")
  .required()
  .messages({
    "string.min": "Password must be at least 8 characters",
    "string.pattern.name": "Password must contain at least one {#name}",
  });

const schemas = {
  signup: Joi.object({
    first_name: Joi.string().trim().min(1).max(100).required(),
    last_name: Joi.string().trim().max(100).allow("", null).optional(),
    dob: Joi.string().required(),
    age: Joi.number().integer().min(16).max(100).required(),
    email: Joi.string().email().trim().max(150).required(),
    password: Joi.string().length(64).hex().required().messages({
      "string.length": "Password hash must be 64 characters (SHA-256)",
      "string.hex": "Password hash must be a valid hex string",
    }),
  }),

  login: Joi.object({
    email: Joi.string().email().trim().required(),
    password: Joi.string().length(64).hex().required(),
  }),

  addShop: Joi.object({
    shop_ID: Joi.string().required(),
    shop_name: Joi.string().trim().required(),
    shop_ownername: Joi.string().trim().required(),
    shop_phonenumber: Joi.string().trim().required(),
    shop_address: Joi.string().trim().required(),
  }),

  addAddress: Joi.object({
    add_ID: Joi.string().required(),
    add_name: Joi.string().trim().required(),
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
  }),

  searchKeyword: Joi.object({
    keyword: Joi.string().trim().required(),
    latitude: Joi.number().optional().allow(null),
    longitude: Joi.number().optional().allow(null),
  }),
};

/**
 * Middleware factory: validates req.body against a Joi schema
 */
function validate(schemaName) {
  return (req, res, next) => {
    const schema = schemas[schemaName];
    if (!schema) return next();

    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: false, // keep extra fields for product routes
    });

    if (error) {
      const messages = error.details.map((d) => d.message);
      return res.status(400).json({ message: messages.join(", ") });
    }

    req.body = value;
    next();
  };
}

module.exports = { validate, schemas };
