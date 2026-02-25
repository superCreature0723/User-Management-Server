const router = require("express").Router();
const auth = require("../middlewares/auth");
const upload = require("../middlewares/upload");
const validate = require("../middlewares/validate");
const {
  taskIdParamSchema,
  updateTaskSchema,
} = require("../validators/task.schemas");
const {
  getTask,
  updateTask,
  addAttachment,
  deleteTask,
} = require("../controllers/task.controller");

router.get("/:id", auth, validate(taskIdParamSchema), getTask);
router.patch("/:id", auth, validate(updateTaskSchema), updateTask);
router.delete("/:id", auth, validate(taskIdParamSchema), deleteTask);
router.post(
  "/:id/attachments",
  auth,
  validate(taskIdParamSchema),
  upload.single("file"),
  addAttachment,
);

module.exports = router;
