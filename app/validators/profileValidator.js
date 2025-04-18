const Joi = require("joi");

const profileSchema = Joi.object({
  user: Joi.string().required(),
  email: Joi.string().email().required(),
  phoneNumber: Joi.string().required(),
  profileType: Joi.string().required(),
  gender: Joi.string().required(),
  personalDetails: Joi.object({
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    dob: Joi.string().required(),
  }).required(),
  religion: Joi.string().required(),
  community: Joi.string().required(),
  livingCountry: Joi.string().required(),
  height: Joi.string().required(),
  education: Joi.string().required(),
  profession: Joi.string().required(),
  income: Joi.string().required(),
  familyIncome: Joi.string().required(),
  familyType: Joi.string().required(),
  fatherOccupation: Joi.string().required(),
  motherOccupation: Joi.string().required(),
  siblings: Joi.string().required(),
  profilePhoto: Joi.string().allow(null, ""),
  videoIntro: Joi.string().allow(null, ""),
  lifestyle: Joi.array().items(Joi.string()).required(),
  otherInterest: Joi.string().allow(null, ""),
  birthTime: Joi.string().allow(null, ""),
  rashi: Joi.string().allow(null, ""),
});

exports.profileValidator = profileSchema;
