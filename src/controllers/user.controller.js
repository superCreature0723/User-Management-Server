const asyncHandler = require("../utils/asyncHandler");
const userService = require("../services/user.service");

exports.listUsers = asyncHandler(async (req, res) => {
  const result = await userService.listUsers(req.body);
  res.status(201).json(result);
});

exports.getUserById = asyncHandler(async (req, res) => {
  const result = await userService.getUserById(req.params.id);
  res.status(200).json(result);
});

exports.updateUser = asyncHandler(async (req, res) => {
  const result = await userService.updateUser(req.params.id, req.body);
  res.status(200).json(result);
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const result = await userService.deleteUser(req.params.id);
  res.status(200).json(result);
});
