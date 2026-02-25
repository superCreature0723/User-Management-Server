const router = require("express").Router();
const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

const {
  listUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/user.controller");

router.get("/", auth, admin, listUsers);
router.get("/:id", auth, admin, getUserById);
router.put("/:id", auth, admin, updateUser);
router.delete("/:id", auth, admin, deleteUser);

module.exports = router;
