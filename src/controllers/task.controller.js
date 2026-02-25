const asyncHandler = require("../utils/asyncHandler");
const taskService = require("../services/task.service");

exports.createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(
    req.user,
    req.params.projectId,
    req.body,
  );
  res.status(201).json(task);
});

exports.listTasks = asyncHandler(async (req, res) => {
  const tasks = await taskService.listTasks(
    req.user,
    req.params.projectId,
    req.body,
  );
  res.json(tasks);
});

exports.getTask = asyncHandler(async (req, res) => {
  const task = await taskService.getTask(req.user, req.params.id);
  res.json(task);
});

exports.updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.user, req.params.id, req.body);
  res.json(task);
});

exports.addAttachment = asyncHandler(async (req, res) => {
  if (!req.file) {
    const err = new Error("No file uploaded");
    err.status = 400;
    throw err;
  }
  const task = await taskService.addAttachment(
    req.user,
    req.params.id,
    req.file,
  );
  res.json(task);
});

exports.deleteTask = asyncHandler(async (req, res) => {
  const result = await taskService.deleteTask(req.user, req.params.id);
  res.json(result);
});

exports.deleteAttachment = asyncHandler(async (req, res) => {
  const result = await taskService.deleteAttachment(
    req.user,
    req.params.id,
    req.params.filename,
  );
  res.json(result);
});
