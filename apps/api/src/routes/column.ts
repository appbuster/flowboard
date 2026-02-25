```typescript
import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const ColumnSchema = z.object({
  id: z.string(),
  title: z.string(),
  position: z.number(),
  boardId: z.string(),
  createdAt: z.date(),
});

const CreateColumnSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  position: z.number().int().min(0),
  boardId: z.string().min(1, 'Board ID is required'),
});

const UpdateColumnSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  position: z.number().int().min(0).optional(),
  boardId: z.string().min(1, 'Board ID is required').optional(),
});

const ParamsSchema = z.object({
  id: z.string().min(1, 'ID is required'),
});

const QuerySchema = z.object({
  boardId: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50).optional(),
  offset: z.coerce.number().int().min(0).default(0).optional(),
});

type Column = z.infer<typeof ColumnSchema>;
type CreateColumn = z.infer<typeof CreateColumnSchema>;
type UpdateColumn = z.infer<typeof UpdateColumnSchema>;

async function auditLog(
  prisma: PrismaClient,
  action: string,
  entityType: string,
  entityId: string,
  userId?: string,
  changes?: any
) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entityType,
        entityId,
        userId,
        changes: changes ? JSON.stringify(changes) : null,
        timestamp: new Date(),
      },
    });
  } catch (error) {
    console.error('Audit logging failed:', error);
  }
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List columns
  app.get('/columns', {
    schema: {
      querystring: QuerySchema,
    },
  }, async (request, reply) => {
    try {
      const { boardId, limit, offset } = request.query as z.infer<typeof QuerySchema>;
      
      const where = boardId ? { boardId } : {};
      
      const [columns, total] = await Promise.all([
        prisma.column.findMany({
          where,
          include: {
            board: true,
            tasks: true,
          },
          orderBy: { position: 'asc' },
          take: limit,
          skip: offset,
        }),
        prisma.column.count({ where }),
      ]);

      return reply.code(200).send({
        data: columns,
        meta: {
          total,
          limit,
          offset,
        },
      });
    } catch (error) {
      app.log.error(error);
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to fetch columns',
      });
    }
  });

  // Get column by ID
  app.get('/columns/:id', {
    schema: {
      params: ParamsSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof ParamsSchema>;

      const column = await prisma.column.findUnique({
        where: { id },
        include: {
          board: true,
          tasks: {
            orderBy: { position: 'asc' },
          },
        },
      });

      if (!column) {
        return reply.code(404).send({
          error: 'Not found',
          message: 'Column not found',
        });
      }

      return reply.code(200).send({ data: column });
    } catch (error) {
      app.log.error(error);
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to fetch column',
      });
    }
  });

  // Create column
  app.post('/columns', {
    schema: {
      body: CreateColumnSchema,
    },
  }, async (request, reply) => {
    try {
      const data = request.body as CreateColumn;

      // Verify board exists
      const board = await prisma.board.findUnique({
        where: { id: data.boardId },
      });

      if (!board) {
        return reply.code(400).send({
          error: 'Bad request',
          message: 'Board not found',
        });
      }

      const column = await prisma.column.create({
        data: {
          ...data,
          id: crypto.randomUUID(),
          createdAt: new Date(),
        },
        include: {
          board: true,
          tasks: true,
        },
      });

      await auditLog(
        prisma,
        'CREATE',
        'Column',
        column.id,
        request.user?.id,
        data
      );

      return reply.code(201).send({ data: column });
    } catch (error) {
      app.log.error(error);
      if (error.code === 'P2002') {
        return reply.code(409).send({
          error: 'Conflict',
          message: 'Column already exists',
        });
      }
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to create column',
      });
    }
  });

  // Update column
  app.put('/columns/:id', {
    schema: {
      params: ParamsSchema,
      body: UpdateColumnSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof ParamsSchema>;
      const data = request.body as UpdateColumn;

      // Check if column exists
      const existingColumn = await prisma.column.findUnique({
        where: { id },
      });

      if (!existingColumn) {
        return reply.code(404).send({
          error: 'Not found',
          message: 'Column not found',
        });
      }

      // If boardId is being updated, verify the new board exists
      if (data.boardId && data.boardId !== existingColumn.boardId) {
        const board = await prisma.board.findUnique({
          where: { id: data.boardId },
        });

        if (!board) {
          return reply.code(400).send({
            error: 'Bad request',
            message: 'Board not found',
          });
        }
      }

      const column = await prisma.column.update({
        where: { id },
        data,
        include: {
          board: true,
          tasks: true,
        },
      });

      await auditLog(
        prisma,
        'UPDATE',
        'Column',
        id,
        request.user?.id,
        { before: existingColumn, after: data }
      );

      return reply.code(200).send({ data: column });
    } catch (error) {
      app.log.error(error);
      if (error.code === 'P2002') {
        return reply.code(409).send({
          error: 'Conflict',
          message: 'Column update violates constraints',
        });
      }
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to update column',
      });
    }
  });

  // Delete column
  app.delete('/columns/:id', {
    schema: {
      params: ParamsSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof ParamsSchema>;

      // Check if column exists
      const existingColumn = await prisma.column.findUnique({
        where: { id },
        include: {
          tasks: true,
        },
      });

      if (!existingColumn) {
        return reply.code(404).send({
          error: 'Not found',
          message: 'Column not found',
        });
      }

      // Check if column has tasks
      if (existingColumn.tasks.length > 0) {
        return reply.code(400).send({
          error: 'Bad request',
          message: 'Cannot delete column with existing tasks',
        });
      }

      await prisma.column.delete({
        where: { id },
      });

      await auditLog(
        prisma,
        'DELETE',
        'Column',
        id,
        request.user?.id,
        existingColumn
      );

      return reply.code(204).send();
    } catch (error) {
      app.log.error(error);
      if (error.code === 'P2003') {
        return reply.code(400).send({
          error: 'Bad request',
          message: 'Cannot delete column due to existing references',
        });
      }
      return reply.code(500).send({
        error: 'Internal server error',
        message: 'Failed to delete column',
      });
    }
  });
}
```