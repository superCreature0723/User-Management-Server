const asyncHandler = require("../utils/asyncHandler");
const projectService = require("../services/project.service");

exports.createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.user, req.body);

  res.status(201).json(project);
});

exports.listProjects = asyncHandler(async (req, res) => {
  const qp = req.validated?.query || req.query;
  const result = await projectService.listProjects(req.user, qp);
  res.json(result);
});

exports.getProject = asyncHandler(async (req, res) => {
  const project = await projectService.getProject(req.user, req.params.id);
  res.json(project);
});

exports.updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(
    req.user,
    req.params.id,
    req.body,
  );
  res.json(project);
});

exports.deleteProject = asyncHandler(async (req, res) => {
  const result = await projectService.deleteProject(req.user, req.params.id);
  //res.status(204).end();
  res.json({ message: "Project deleted successfully" });
});
