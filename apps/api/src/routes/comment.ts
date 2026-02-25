```typescript
import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

// Validation schemas
const CommentSchema = z.object({
  id: z.string(),
  content: z.string().min(1),
  taskId: z.string(),
  authorId: z.string(),
  createdAt: z.date(),
});

const CreateCommentSchema = z.object({
  content: z.string().min(1),
  taskId: z.string(),
  authorId: z.string(),
});

const UpdateCommentSchema = z.object({
  content: z.string().min(1).optional(),
  taskId: z.string().optional(),
  authorId: z.string().optional(),
});

const CommentParamsSchema = z.object({
  id: z.string(),
});

const CommentQuerySchema = z.object({
  page: z.string().transform(Number).optional().default('1'),
  limit: z.string().transform(Number).optional().default('10'),
  taskId: z.string().optional(),
  authorId: z.string().optional(),
});

// Types
type Comment = z.infer<typeof CommentSchema>;
type CreateComment = z.infer<typeof CreateCommentSchema>;
type UpdateComment = z.infer<typeof UpdateCommentSchema>;
type CommentParams = z.infer<typeof CommentParamsSchema>;
type CommentQuery = z.infer<typeof CommentQuerySchema>;

// Audit logging helper
const logAudit = (action: string, entityId: string, userId?: string, changes?: any) => {
  console.log(`[AUDIT] ${new Date().toISOString()} - ${action} - Comment ${entityId} - User: ${userId || 'system'}`, changes ? JSON.stringify(changes) : '');
};

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List comments
  app.get<{
    Querystring: CommentQuery;
  }>('/comments', {
    schema: {
      querystring: CommentQuerySchema,
    },
  }, async (request, reply) => {
    try {
      const { page, limit, taskId, authorId } = request.query;
      const skip = (page - 1) * limit;

      const where: any = {};
      if (taskId) where.taskId = taskId;
      if (authorId) where.authorId = authorId;

      const [comments, total] = await Promise.all([
        prisma.comment.findMany({
          where,
          skip,
          take: limit,
          include: {
            task: {
              select: { id: true, title: true }
            },
            author: {
              select: { id: true, name: true, email: true }
            }
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.comment.count({ where }),
      ]);

      return {
        data: comments,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      app.log.error('Error listing comments:', error);
      reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to retrieve comments',
      });
    }
  });

  // Get comment by ID
  app.get<{
    Params: CommentParams;
  }>('/comments/:id', {
    schema: {
      params: CommentParamsSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params;

      const comment = await prisma.comment.findUnique({
        where: { id },
        include: {
          task: {
            select: { id: true, title: true }
          },
          author: {
            select: { id: true, name: true, email: true }
          }
        },
      });

      if (!comment) {
        return reply.status(404).send({
          error: 'Not Found',
          message: 'Comment not found',
        });
      }

      return { data: comment };
    } catch (error) {
      app.log.error('Error getting comment:', error);
      reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to retrieve comment',
      });
    }
  });

  // Create comment
  app.post<{
    Body: CreateComment;
  }>('/comments', {
    schema: {
      body: CreateCommentSchema,
    },
  }, async (request, reply) => {
    try {
      const commentData = request.body;

      // Verify task exists
      const task = await prisma.task.findUnique({
        where: { id: commentData.taskId },
      });

      if (!task) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'Task not found',
        });
      }

      // Verify author exists
      const author = await prisma.user.findUnique({
        where: { id: commentData.authorId },
      });

      if (!author) {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'Author not found',
        });
      }

      const comment = await prisma.comment.create({
        data: {
          ...commentData,
          createdAt: new Date(),
        },
        include: {
          task: {
            select: { id: true, title: true }
          },
          author: {
            select: { id: true, name: true, email: true }
          }
        },
      });

      logAudit('CREATE', comment.id, commentData.authorId, commentData);

      reply.status(201).send({ data: comment });
    } catch (error) {
      app.log.error('Error creating comment:', error);
      reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to create comment',
      });
    }
  });

  // Update comment
  app.put<{
    Params: CommentParams;
    Body: UpdateComment;
  }>('/comments/:id', {
    schema: {
      params: CommentParamsSchema,
      body: UpdateCommentSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      // Check if comment exists
      const existingComment = await prisma.comment.findUnique({
        where: { id },
      });

      if (!existingComment) {
        return reply.status(404).send({
          error: 'Not Found',
          message: 'Comment not found',
        });
      }

      // Verify task exists if taskId is being updated
      if (updateData.taskId) {
        const task = await prisma.task.findUnique({
          where: { id: updateData.taskId },
        });

        if (!task) {
          return reply.status(400).send({
            error: 'Bad Request',
            message: 'Task not found',
          });
        }
      }

      // Verify author exists if authorId is being updated
      if (updateData.authorId) {
        const author = await prisma.user.findUnique({
          where: { id: updateData.authorId },
        });

        if (!author) {
          return reply.status(400).send({
            error: 'Bad Request',
            message: 'Author not found',
          });
        }
      }

      const comment = await prisma.comment.update({
        where: { id },
        data: updateData,
        include: {
          task: {
            select: { id: true, title: true }
          },
          author: {
            select: { id: true, name: true, email: true }
          }
        },
      });

      logAudit('UPDATE', id, updateData.authorId || existingComment.authorId, { before: existingComment, after: updateData });

      return { data: comment };
    } catch (error) {
      app.log.error('Error updating comment:', error);
      reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to update comment',
      });
    }
  });

  // Delete comment
  app.delete<{
    Params: CommentParams;
  }>('/comments/:id', {
    schema: {
      params: CommentParamsSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params;

      // Check if comment exists
      const existingComment = await prisma.comment.findUnique({
        where: { id },
      });

      if (!existingComment) {
        return reply.status(404).send({
          error: 'Not Found',
          message: 'Comment not found',
        });
      }

      await prisma.comment.delete({
        where: { id },
      });

      logAudit('DELETE', id, existingComment.authorId, existingComment);

      reply.status(204).send();
    } catch (error) {
      app.log.error('Error deleting comment:', error);
      reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to delete comment',
      });
    }
  });
}
```