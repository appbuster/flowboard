```typescript
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const CreateBoardSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  backgroundColor: z.string().optional(),
  isTemplate: z.boolean(),
  workspaceId: z.string(),
});

const UpdateBoardSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  backgroundColor: z.string().optional(),
  isTemplate: z.boolean().optional(),
  workspaceId: z.string().optional(),
});

const BoardParamsSchema = z.object({
  id: z.string(),
});

const BoardQuerySchema = z.object({
  workspaceId: z.string().optional(),
  isTemplate: z.boolean().optional(),
  limit: z.coerce.number().int().positive().max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

type CreateBoardRequest = FastifyRequest<{
  Body: z.infer<typeof CreateBoardSchema>;
}>;

type UpdateBoardRequest = FastifyRequest<{
  Params: z.infer<typeof BoardParamsSchema>;
  Body: z.infer<typeof UpdateBoardSchema>;
}>;

type GetBoardRequest = FastifyRequest<{
  Params: z.infer<typeof BoardParamsSchema>;
}>;

type ListBoardsRequest = FastifyRequest<{
  Querystring: z.infer<typeof BoardQuerySchema>;
}>;

type DeleteBoardRequest = FastifyRequest<{
  Params: z.infer<typeof BoardParamsSchema>;
}>;

async function auditLog(prisma: PrismaClient, action: string, entityType: string, entityId: string, data?: any) {
  try {
    console.log(`[AUDIT] ${action} ${entityType} ${entityId}`, data ? JSON.stringify(data) : '');
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List boards
  app.get('/boards', async (request: ListBoardsRequest, reply: FastifyReply) => {
    try {
      const query = BoardQuerySchema.parse(request.query);
      
      const where: any = {};
      if (query.workspaceId) {
        where.workspaceId = query.workspaceId;
      }
      if (query.isTemplate !== undefined) {
        where.isTemplate = query.isTemplate;
      }

      const boards = await prisma.board.findMany({
        where,
        include: {
          workspace: true,
          columns: true,
          labels: true,
        },
        take: query.limit,
        skip: query.offset,
        orderBy: {
          createdAt: 'desc',
        },
      });

      const total = await prisma.board.count({ where });

      return reply.send({
        data: boards,
        meta: {
          total,
          limit: query.limit,
          offset: query.offset,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation error',
          details: error.errors,
        });
      }
      
      console.error('Error listing boards:', error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });

  // Get board by ID
  app.get('/boards/:id', async (request: GetBoardRequest, reply: FastifyReply) => {
    try {
      const params = BoardParamsSchema.parse(request.params);

      const board = await prisma.board.findUnique({
        where: { id: params.id },
        include: {
          workspace: true,
          columns: true,
          labels: true,
        },
      });

      if (!board) {
        return reply.status(404).send({
          error: 'Board not found',
        });
      }

      return reply.send({ data: board });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation error',
          details: error.errors,
        });
      }

      console.error('Error getting board:', error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });

  // Create board
  app.post('/boards', async (request: CreateBoardRequest, reply: FastifyReply) => {
    try {
      const data = CreateBoardSchema.parse(request.body);

      // Check if workspace exists
      const workspace = await prisma.workspace.findUnique({
        where: { id: data.workspaceId },
      });

      if (!workspace) {
        return reply.status(400).send({
          error: 'Workspace not found',
        });
      }

      // Check if board with same ID already exists
      const existingBoard = await prisma.board.findUnique({
        where: { id: data.id },
      });

      if (existingBoard) {
        return reply.status(409).send({
          error: 'Board with this ID already exists',
        });
      }

      const board = await prisma.board.create({
        data: {
          ...data,
          createdAt: new Date(),
        },
        include: {
          workspace: true,
          columns: true,
          labels: true,
        },
      });

      await auditLog(prisma, 'CREATE', 'Board', board.id, data);

      return reply.status(201).send({ data: board });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation error',
          details: error.errors,
        });
      }

      console.error('Error creating board:', error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });

  // Update board
  app.put('/boards/:id', async (request: UpdateBoardRequest, reply: FastifyReply) => {
    try {
      const params = BoardParamsSchema.parse(request.params);
      const data = UpdateBoardSchema.parse(request.body);

      // Check if board exists
      const existingBoard = await prisma.board.findUnique({
        where: { id: params.id },
      });

      if (!existingBoard) {
        return reply.status(404).send({
          error: 'Board not found',
        });
      }

      // Check if workspace exists (if workspaceId is being updated)
      if (data.workspaceId) {
        const workspace = await prisma.workspace.findUnique({
          where: { id: data.workspaceId },
        });

        if (!workspace) {
          return reply.status(400).send({
            error: 'Workspace not found',
          });
        }
      }

      const board = await prisma.board.update({
        where: { id: params.id },
        data,
        include: {
          workspace: true,
          columns: true,
          labels: true,
        },
      });

      await auditLog(prisma, 'UPDATE', 'Board', board.id, data);

      return reply.send({ data: board });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation error',
          details: error.errors,
        });
      }

      console.error('Error updating board:', error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });

  // Delete board
  app.delete('/boards/:id', async (request: DeleteBoardRequest, reply: FastifyReply) => {
    try {
      const params = BoardParamsSchema.parse(request.params);

      // Check if board exists
      const existingBoard = await prisma.board.findUnique({
        where: { id: params.id },
      });

      if (!existingBoard) {
        return reply.status(404).send({
          error: 'Board not found',
        });
      }

      await prisma.board.delete({
        where: { id: params.id },
      });

      await auditLog(prisma, 'DELETE', 'Board', params.id);

      return reply.status(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Validation error',
          details: error.errors,
        });
      }

      console.error('Error deleting board:', error);
      return reply.status(500).send({
        error: 'Internal server error',
      });
    }
  });
}
```