const router = require("express").Router({ mergeParams: true });
const auth = require("../middlewares/auth");
const taskController = require("../controllers/task.controller");
const validate = require("../middlewares/validate");
const {
  createTaskSchema,
  listProjectTasksSchema,
} = require("../validators/task.schemas");

router.get(
  "/",
  auth,
  validate(listProjectTasksSchema),
  taskController.listTasks,
);
router.post("/", auth, validate(createTaskSchema), taskController.createTask);

module.exports = router;
