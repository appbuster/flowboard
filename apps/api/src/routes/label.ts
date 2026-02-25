```typescript
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

// Validation schemas
const labelCreateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  color: z.string().min(1, 'Color is required'),
  boardId: z.string().min(1, 'Board ID is required')
});

const labelUpdateSchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  color: z.string().min(1, 'Color is required').optional(),
  boardId: z.string().min(1, 'Board ID is required').optional()
});

const labelParamsSchema = z.object({
  id: z.string().min(1, 'ID is required')
});

const labelQuerySchema = z.object({
  boardId: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(10),
  offset: z.coerce.number().int().nonnegative().default(0)
});

// Types
type LabelCreateInput = z.infer<typeof labelCreateSchema>;
type LabelUpdateInput = z.infer<typeof labelUpdateSchema>;
type LabelParams = z.infer<typeof labelParamsSchema>;
type LabelQuery = z.infer<typeof labelQuerySchema>;

interface LabelRequest<TBody = unknown, TQuery = unknown, TParams = unknown> extends FastifyRequest {
  body: TBody;
  query: TQuery;
  params: TParams;
}

// Audit logging helper
async function auditLog(
  prisma: PrismaClient,
  action: string,
  entityId: string,
  entityType: string = 'Label',
  changes?: any
) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entityType,
        entityId,
        changes: changes ? JSON.stringify(changes) : null,
        timestamp: new Date(),
        userId: 'system' // Replace with actual user ID from request context
      }
    });
  } catch (error) {
    console.error('Audit logging failed:', error);
  }
}

// Error handler
function handleError(reply: FastifyReply, error: any) {
  console.error('Label route error:', error);
  
  if (error.code === 'P2002') {
    return reply.status(409).send({
      error: 'Conflict',
      message: 'Label with this name already exists for this board'
    });
  }
  
  if (error.code === 'P2025') {
    return reply.status(404).send({
      error: 'Not Found',
      message: 'Label not found'
    });
  }
  
  if (error.code === 'P2003') {
    return reply.status(400).send({
      error: 'Bad Request',
      message: 'Referenced board does not exist'
    });
  }
  
  return reply.status(500).send({
    error: 'Internal Server Error',
    message: 'An unexpected error occurred'
  });
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List labels
  app.get('/labels', async (
    request: LabelRequest<unknown, LabelQuery, unknown>,
    reply: FastifyReply
  ) => {
    try {
      const query = labelQuerySchema.parse(request.query);
      
      const where = query.boardId ? { boardId: query.boardId } : {};
      
      const [labels, total] = await Promise.all([
        prisma.label.findMany({
          where,
          include: {
            board: {
              select: {
                id: true,
                name: true
              }
            },
            taskLabels: {
              select: {
                id: true,
                taskId: true
              }
            }
          },
          skip: query.offset,
          take: query.limit,
          orderBy: {
            name: 'asc'
          }
        }),
        prisma.label.count({ where })
      ]);
      
      return reply.send({
        data: labels,
        pagination: {
          total,
          limit: query.limit,
          offset: query.offset,
          hasMore: query.offset + query.limit < total
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'Invalid query parameters',
          details: error.errors
        });
      }
      return handleError(reply, error);
    }
  });

  // Get label by ID
  app.get('/labels/:id', async (
    request: LabelRequest<unknown, unknown, LabelParams>,
    reply: FastifyReply
  ) => {
    try {
      const params = labelParamsSchema.parse(request.params);
      
      const label = await prisma.label.findUnique({
        where: { id: params.id },
        include: {
          board: {
            select: {
              id: true,
              name: true
            }
          },
          taskLabels: {
            include: {
              task: {
                select: {
                  id: true,
                  title: true
                }
              }
            }
          }
        }
      });
      
      if (!label) {
        return reply.status(404).send({
          error: 'Not Found',
          message: 'Label not found'
        });
      }
      
      return reply.send({ data: label });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'Invalid parameters',
          details: error.errors
        });
      }
      return handleError(reply, error);
    }
  });

  // Create label
  app.post('/labels', async (
    request: LabelRequest<LabelCreateInput, unknown, unknown>,
    reply: FastifyReply
  ) => {
    try {
      const data = labelCreateSchema.parse(request.body);
      
      // Verify board exists
      const boardExists = await prisma.board.findUnique({
        where: { id: data.boardId },
        select: { id: true }
      });
      
      if (!boardExists) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'Referenced board does not exist'
        });
      }
      
      const label = await prisma.label.create({
        data: {
          id: crypto.randomUUID(),
          ...data
        },
        include: {
          board: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });
      
      await auditLog(prisma, 'CREATE', label.id, 'Label', data);
      
      return reply.status(201).send({ data: label });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'Invalid input data',
          details: error.errors
        });
      }
      return handleError(reply, error);
    }
  });

  // Update label
  app.put('/labels/:id', async (
    request: LabelRequest<LabelUpdateInput, unknown, LabelParams>,
    reply: FastifyReply
  ) => {
    try {
      const params = labelParamsSchema.parse(request.params);
      const data = labelUpdateSchema.parse(request.body);
      
      if (Object.keys(data).length === 0) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'No update data provided'
        });
      }
      
      // Verify board exists if boardId is being updated
      if (data.boardId) {
        const boardExists = await prisma.board.findUnique({
          where: { id: data.boardId },
          select: { id: true }
        });
        
        if (!boardExists) {
          return reply.status(400).send({
            error: 'Bad Request',
            message: 'Referenced board does not exist'
          });
        }
      }
      
      const label = await prisma.label.update({
        where: { id: params.id },
        data,
        include: {
          board: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });
      
      await auditLog(prisma, 'UPDATE', label.id, 'Label', data);
      
      return reply.send({ data: label });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'Invalid input data',
          details: error.errors
        });
      }
      return handleError(reply, error);
    }
  });

  // Delete label
  app.delete('/labels/:id', async (
    request: LabelRequest<unknown, unknown, LabelParams>,
    reply: FastifyReply
  ) => {
    try {
      const params = labelParamsSchema.parse(request.params);
      
      // Check if label has associated task labels
      const taskLabelCount = await prisma.taskLabel.count({
        where: { labelId: params.id }
      });
      
      if (taskLabelCount > 0) {
        return reply.status(409).send({
          error: 'Conflict',
          message: 'Cannot delete label that is associated with tasks'
        });
      }
      
      await prisma.label.delete({
        where: { id: params.id }
      });
      
      await auditLog(prisma, 'DELETE', params.id, 'Label');
      
      return reply.status(204).send();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'Invalid parameters',
          details: error.errors
        });
      }
      return handleError(reply, error);
    }
  });
}
```