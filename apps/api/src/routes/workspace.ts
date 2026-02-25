```typescript
import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const WorkspaceSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  isPublic: z.boolean(),
  ownerId: z.string(),
  createdAt: z.date(),
});

const CreateWorkspaceSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  isPublic: z.boolean(),
  ownerId: z.string().min(1),
});

const UpdateWorkspaceSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  isPublic: z.boolean().optional(),
  ownerId: z.string().min(1).optional(),
});

const GetWorkspaceParamsSchema = z.object({
  id: z.string(),
});

const ListWorkspacesQuerySchema = z.object({
  page: z.string().transform(Number).pipe(z.number().int().min(1)).default('1'),
  limit: z.string().transform(Number).pipe(z.number().int().min(1).max(100)).default('10'),
  ownerId: z.string().optional(),
  isPublic: z.boolean().optional(),
});

async function auditLog(prisma: PrismaClient, action: string, entityId: string, userId: string, changes?: any) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entityType: 'Workspace',
        entityId,
        userId,
        changes: changes ? JSON.stringify(changes) : null,
        createdAt: new Date(),
      },
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
  }
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List workspaces
  app.get('/workspaces', {
    schema: {
      querystring: ListWorkspacesQuerySchema,
    },
  }, async (request, reply) => {
    try {
      const { page, limit, ownerId, isPublic } = request.query as z.infer<typeof ListWorkspacesQuerySchema>;
      const skip = (page - 1) * limit;

      const where: any = {};
      if (ownerId) where.ownerId = ownerId;
      if (isPublic !== undefined) where.isPublic = isPublic;

      const [workspaces, total] = await Promise.all([
        prisma.workspace.findMany({
          where,
          skip,
          take: limit,
          include: {
            owner: true,
            boards: true,
            members: true,
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.workspace.count({ where }),
      ]);

      return {
        data: workspaces,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch workspaces' });
    }
  });

  // Get workspace by ID
  app.get('/workspaces/:id', {
    schema: {
      params: GetWorkspaceParamsSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof GetWorkspaceParamsSchema>;

      const workspace = await prisma.workspace.findUnique({
        where: { id },
        include: {
          owner: true,
          boards: true,
          members: true,
        },
      });

      if (!workspace) {
        return reply.status(404).send({ error: 'Workspace not found' });
      }

      return { data: workspace };
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch workspace' });
    }
  });

  // Create workspace
  app.post('/workspaces', {
    schema: {
      body: CreateWorkspaceSchema,
    },
  }, async (request, reply) => {
    try {
      const data = request.body as z.infer<typeof CreateWorkspaceSchema>;

      // Check if owner exists
      const owner = await prisma.user.findUnique({
        where: { id: data.ownerId },
      });

      if (!owner) {
        return reply.status(400).send({ error: 'Owner not found' });
      }

      const workspace = await prisma.workspace.create({
        data: {
          ...data,
          createdAt: new Date(),
        },
        include: {
          owner: true,
          boards: true,
          members: true,
        },
      });

      await auditLog(prisma, 'CREATE', workspace.id, data.ownerId, data);

      return reply.status(201).send({ data: workspace });
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Failed to create workspace' });
    }
  });

  // Update workspace
  app.put('/workspaces/:id', {
    schema: {
      params: GetWorkspaceParamsSchema,
      body: UpdateWorkspaceSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof GetWorkspaceParamsSchema>;
      const data = request.body as z.infer<typeof UpdateWorkspaceSchema>;

      // Check if workspace exists
      const existingWorkspace = await prisma.workspace.findUnique({
        where: { id },
      });

      if (!existingWorkspace) {
        return reply.status(404).send({ error: 'Workspace not found' });
      }

      // If updating ownerId, check if new owner exists
      if (data.ownerId) {
        const owner = await prisma.user.findUnique({
          where: { id: data.ownerId },
        });

        if (!owner) {
          return reply.status(400).send({ error: 'Owner not found' });
        }
      }

      const workspace = await prisma.workspace.update({
        where: { id },
        data,
        include: {
          owner: true,
          boards: true,
          members: true,
        },
      });

      await auditLog(prisma, 'UPDATE', workspace.id, workspace.ownerId, data);

      return { data: workspace };
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Failed to update workspace' });
    }
  });

  // Delete workspace
  app.delete('/workspaces/:id', {
    schema: {
      params: GetWorkspaceParamsSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof GetWorkspaceParamsSchema>;

      // Check if workspace exists
      const existingWorkspace = await prisma.workspace.findUnique({
        where: { id },
      });

      if (!existingWorkspace) {
        return reply.status(404).send({ error: 'Workspace not found' });
      }

      await prisma.workspace.delete({
        where: { id },
      });

      await auditLog(prisma, 'DELETE', id, existingWorkspace.ownerId);

      return reply.status(204).send();
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Failed to delete workspace' });
    }
  });
}
```