const { z, objectId } = require("./common");

const createProjectSchema = z.object({
  body: z.object({
    name: z.string().min(1, "Project name is required").max(100),
    description: z.string().max(500).optional(),
    members: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/)).optional(),
  }),
});

const projectIdParamSchema = z.object({
  params: z.object({
    id: objectId,
  }),
});

module.exports = {
  createProjectSchema,
  projectIdParamSchema,
};
