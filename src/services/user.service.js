const User = require("../models/User");

function toPbblicUser(user) {
  return {
    id: user._id,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

exports.listUsers = async (query) => {
  let { page = 1, limit = 10, search = "", role, isActive } = query;
  page = Math.max(parseInt(page, 10) || 1, 1);
  limit = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
  console.log("List users with", { page, limit, search });
  const q = {};
  if (search) {
    q.email = { $regex: String(search).trim(), $options: "i" };
  }
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    User.find(q)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec(), // optional but nice for read-only
    User.countDocuments(q),
  ]);

  return {
    items: items.map(toPbblicUser),
    total,
    page,
    limit,
  };
};

exports.getUserById = async (id) => {
  const user = await User.findById(id).select("-password");
  if (!user) {
    const err = new Error("User not found");
    err.status = 404;
    throw err;
  }
  return toPbblicUser(user);
};

exports.updateUser = async (id, { role, isActive, email }) => {
  const update = {};
  if (role !== undefined) {
    if (!["user", "admin"].includes(role)) {
      const err = new Error("Invalid role");
      err.status = 400;
      throw err;
    }
    update.role = role;
  }

  if (isActive !== undefined) {
    update.isActive = Boolean(isActive);
  }
  if (email !== undefined) {
    update.email = String(email).trim().toLowerCase();
  }

  const user = await User.findByIdAndUpdate(id, update, {
    new: true,
    select: "-password",
  });

  if (!user) {
    const err = new Error("User not found");
    err.status = 404;
    throw err;
  }
  return toPbblicUser(user);
};

exports.deleteUser = async (id) => {
  const user = await User.findByIdAndDelete(id).select("-password");
  if (!user) {
    const err = new Error("User not found");
    err.status = 404;
    throw err;
  }
  return { message: "User deleted successfully" };
};
