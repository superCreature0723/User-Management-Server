const Project = require("../models/Project");
const mongoose = require("mongoose");

exports.createProject = async (user, body) => {
  const { orgId, name, description } = body;
  if (!name) {
    const err = new Error("Project name is required");
    err.status = 400;
    throw err;
  }

  const newProject = new Project({
    orgId: user.orgId,
    name: String(name).trim(),
    description: description ? String(description).trim() : "",
    createdBy: user.userId,
    members: [user.userId],
  });

  await newProject.save();
  return newProject;
};

exports.listProjects = async ({ orgId }, tquery) => {
  console.log("Raptor: listProjects input:", tquery);
  let { page = 1, limit = 10, search = "" } = tquery;
  page = Math.max(parseInt(page, 10) || 1, 1);
  limit = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

  const skip = (page - 1) * limit;

  const query = {
    orgId,
  };
  if (search) {
    query.name = { $regex: String(search).trim(), $options: "i" };
  }

  const [items, total] = await Promise.all([
    Project.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Project.countDocuments(query),
  ]);

  return { page, limit, total, items };
};

exports.getProject = async ({ orgId }, projectId) => {
  const project = await Project.findOne({ _id: projectId, orgId }).lean();
  if (!project) {
    const err = new Error("Project not found");
    err.status = 404;
    throw err;
  }
  return project;
};

exports.updateProject = async (user, projectId, tquery) => {
  const { name, description, members } = tquery;

  const update = {};

  console.log("Raptor: updateProject input:", tquery.orgId);

  if (name !== undefined) update.name = String(name).trim();
  if (description !== undefined)
    update.description = String(description).trim();
  if (members !== undefined)
    update.members = Array.isArray(members) ? members : [];

  const project = await Project.findOneAndUpdate(
    { _id: projectId, orgId: user.orgId },
    update,
    { new: true },
  );

  if (!project) {
    const err = new Error("Project not found");
    err.status = 404;
    throw err;
  }
  return project;
};

exports.deleteProject = async ({ orgId }, projectId) => {
  const project = await Project.findOneAndDelete({ _id: projectId, orgId });
  if (!project) {
    const err = new Error("Project not found");
    err.status = 404;
    throw err;
  }
  return { message: "Project deleted successfully" };
};
