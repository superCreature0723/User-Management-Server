const router = require("express").Router();
const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

const validate = require("../middlewares/validate");

const {
  createProjectSchema,
  projectIdParamSchema,
} = require("../validators/project.schemas");

const {
  createProject,
  listProjects,
  getProject,
  updateProject,
  deleteProject,
} = require("../controllers/project.controller");

const projectTasksRouter = require("./projectTasks.routes");

router.get("/", auth, listProjects);
router.get("/:id", auth, validate(projectIdParamSchema), getProject);

//router.post("/", auth, admin, createProject);
router.post("/", auth, admin, validate(createProjectSchema), createProject);
router.patch("/:id", auth, admin, validate(createProjectSchema), updateProject);
router.delete("/:id", auth, admin, deleteProject);

router.use("/:projectId/tasks", projectTasksRouter);

module.exports = router;
