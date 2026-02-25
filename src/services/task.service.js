const Task = require("../models/Task");
const Project = require("../models/Project");

const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");

function canManageTask(user, task) {
  if (user.role === "admin") return true; // Admins can manage all tasks
  const uid = String(user.userId);
  if (String(task.createdBy) === uid) return true; // Creators can manage their tasks
  if (task.assigneeId && String(task.assigneeId) === uid) return true; // Assignees can manage their tasks

  return false;
}

async function ensureProjectAccess({ orgId }, projectId) {
  const project = await Project.findOne({ _id: projectId, orgId });
  if (!project) {
    const err = new Error("Project not found");
    err.status = 404;
    throw err;
  }
  return project;
}

exports.createTask = async (user, projectId, body) => {
  await ensureProjectAccess(user, projectId);

  const title = body.title ? String(body.title).trim() : "";
  if (!title) {
    const err = new Error("Task title is required");
    err.status = 400;
    throw err;
  }

  const task = await Task.create({
    orgId: user.orgId,
    projectId,
    title,
    description: body.description ? String(body.description).trim() : "",
    status: body.status || "todo",
    priority: body.priority || "medium",
    assigneeId: body.assigneeId || null,
    dueDate: body.dueDate || null,
    createdBy: user.userId,
  });

  return task;
};

exports.listTasks = async (user, projectId, tbody) => {
  await ensureProjectAccess(user, projectId);
  let { page = 1, limit = 10, status, assigneeId, search = "" } = tbody;
  console.log(tbody);

  page = Math.max(parseInt(page, 10) || 1, 1);
  limit = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const query = { orgId: user.orgId, projectId };
  if (status) query.status = status;
  if (assigneeId) query.assigneeId = assigneeId;
  if (search) query.title = { $regex: String(search).trim(), $options: "i" };

  const [items, total] = await Promise.all([
    Task.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Task.countDocuments(query),
  ]);

  return { page, limit, total, search, items };
};

exports.getTask = async (user, taskId) => {
  const task = await Task.findOne({ _id: taskId, orgId: user.orgId });
  if (!task) {
    const err = new Error("Task not found");
    err.status = 404;
    throw err;
  }
  return task;
};

exports.updateTask = async (user, taskId, body) => {
  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    const err = new Error("Invalid taskId");
    err.status = 400;
    throw err;
  }

  const task = await Task.findOne({ _id: taskId, orgId: user.orgId });
  if (!task) {
    const err = new Error("Task not found");
    err.status = 404;
    throw err;
  }

  if (!canManageTask(user, task)) {
    const err = new Error(
      "Forbidden: You don't have permission to update this task",
    );
    err.status = 403;
    throw err;
  }

  const allowed = [
    "title",
    "description",
    "status",
    "priority",
    "assigneeId",
    "dueDate",
  ];

  for (const k of allowed) {
    if (body[k] !== undefined && body[k] !== null) {
      task[k] = body[k];
    }
  }

  if (task.title) {
    task.title = String(task.title).trim();
  }

  await task.save();
  return task;
};

exports.addAttachment = async (user, taskId, file) => {
  const task = await Task.findOne({ _id: taskId, orgId: user.orgId });
  if (!task) {
    const err = new Error("Task not found");
    err.status = 404;
    throw err;
  }

  const attachment = {
    url: `/uploads/${file.filename}`,
    filename: file.originalname,
    size: file.size,
    mimeType: file.mimetype,
    uploadedBy: user.userId,
    uploadedAt: new Date(),
  };

  task.attachments.push(attachment);
  await task.save();

  return task;
};

exports.deleteTask = async (user, taskId) => {
  const task = await Task.findOneAndDelete({ _id: taskId, orgId: user.orgId });
  if (!task) {
    const err = new Error("Task not found");
    err.status = 404;
    throw err;
  }

  if (!canManageTask(user, task)) {
    const err = new Error(
      "Forbidden: You don't have permission to delete this task",
    );
    err.status = 403;
    throw err;
  }

  await Task.deleteOne({ _id: task._id });

  return { message: "Task deleted successfully" };
};

exports.deleteAttachment = async (user, taskId, filename) => {
  const task = await Task.findOne({ _id: taskId, orgId: user.orgId });
  if (!task) {
    const err = new Error("Task not found");
    err.status = 404;
    throw err;
  }

  if (!canManageTask(user, task)) {
    const err = new Error(
      "Forbidden: You don't have permission to delete this attachment",
    );
    err.status = 403;
    throw err;
  }

  const before = task.attachments.length;
  task.attachments = task.attachments.filter(
    (a) => !a.url.endsWith("/uploads/${filename}"),
  );

  if (task.attachments.length === before) {
    const err = new Error("Attachment not found");
    err.status = 404;
    throw err;
  }
  await task.save();

  const filePath = path.join(process.cwd(), "uploads", filename);
  fs.promises.unlink(filePath).catch(() => {
    // Ignore file deletion errors
  });

  return { message: "Attachment deleted successfully" };
};
