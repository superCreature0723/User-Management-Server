const { z, objectId } = require("../validators/common");

const statusEnum = z.enum(["todo", "in-progress", "done"]);
const priorityEnum = z.enum(["low", "medium", "high"]);

const projectIdParamSchema = z.object({
  params: z.object({
    projectId: objectId,
  }),
});

const taskIdParamSchema = z.object({
  params: z.object({
    id: objectId,
  }),
});

// GET /projects/:projectId/tasks?page&limit&status&assigneeId&search
const listProjectTasksSchema = z.object({
  params: z.object({
    projectId: objectId,
  }),
  query: z.object({
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    status: statusEnum.optional(),
    assigneeId: objectId.optional(),
    search: z.string().max(100).optional(),
  }),
});

// POST /projects/:projectId/tasks
const createTaskSchema = z.object({
  params: z.object({
    projectId: objectId,
  }),
  body: z.object({
    title: z.string().min(1, "title is required").max(200),
    description: z.string().max(2000).optional(),
    status: statusEnum.optional(),
    priority: priorityEnum.optional(),
    assigneeId: objectId.optional().nullable(),
    dueDate: z.coerce.date().optional().nullable(), // accepts ISO date string
  }),
});

// PATCH /tasks/:id  (all optional)
const updateTaskSchema = z.object({
  params: z.object({
    id: objectId,
  }),
  body: z
    .object({
      title: z.string().min(1).max(200).optional(),
      description: z.string().max(2000).optional(),
      status: statusEnum.optional(),
      priority: priorityEnum.optional(),
      assigneeId: objectId.optional().nullable(),
      dueDate: z.coerce.date().optional().nullable(),
    })
    .refine((obj) => Object.keys(obj).length > 0, {
      message: "At least one field is required",
    }),
});

module.exports = {
  projectIdParamSchema,
  taskIdParamSchema,
  listProjectTasksSchema,
  createTaskSchema,
  updateTaskSchema,
};
