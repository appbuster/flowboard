```typescript
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

// Validation schemas
const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  position: z.number(),
  dueDate: z.string().datetime().optional(),
  isCompleted: z.boolean().default(false),
  columnId: z.string().min(1),
});

const updateTaskSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  position: z.number().optional(),
  dueDate: z.string().datetime().optional(),
  isCompleted: z.boolean().optional(),
  columnId: z.string().min(1).optional(),
});

const taskIdSchema = z.object({
  id: z.string().min(1),
});

const querySchema = z.object({
  columnId: z.string().optional(),
  isCompleted: z.boolean().optional(),
  page: z.string().transform(Number).pipe(z.number().min(1)).default('1'),
  limit: z.string().transform(Number).pipe(z.number().min(1).max(100)).default('20'),
});

type CreateTaskBody = z.infer<typeof createTaskSchema>;
type UpdateTaskBody = z.infer<typeof updateTaskSchema>;
type TaskIdParams = z.infer<typeof taskIdSchema>;
type QueryParams = z.infer<typeof querySchema>;

interface TaskRequest extends FastifyRequest {
  body: CreateTaskBody | UpdateTaskBody;
  params: TaskIdParams;
  query: QueryParams;
}

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List tasks
  app.get('/tasks', async (request: FastifyRequest<{ Querystring: QueryParams }>, reply: FastifyReply) => {
    try {
      const query = querySchema.parse(request.query);
      const { columnId, isCompleted, page, limit } = query;
      const offset = (page - 1) * limit;

      const where: any = {};
      if (columnId) where.columnId = columnId;
      if (isCompleted !== undefined) where.isCompleted = isCompleted;

      const [tasks, total] = await Promise.all([
        prisma.task.findMany({
          where,
          include: {
            column: true,
            taskAssignments: true,
            comments: true,
            attachments: true,
            checklistItems: true,
            taskLabels: true,
          },
          orderBy: [
            { position: 'asc' },
            { createdAt: 'desc' }
          ],
          skip: offset,
          take: limit,
        }),
        prisma.task.count({ where }),
      ]);

      reply.send({
        data: tasks,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      app.log.error('Error listing tasks:', error);
      if (error instanceof z.ZodError) {
        reply.status(400).send({ error: 'Invalid query parameters', details: error.errors });
        return;
      }
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get task by ID
  app.get('/tasks/:id', async (request: FastifyRequest<{ Params: TaskIdParams }>, reply: FastifyReply) => {
    try {
      const { id } = taskIdSchema.parse(request.params);

      const task = await prisma.task.findUnique({
        where: { id },
        include: {
          column: true,
          taskAssignments: {
            include: {
              user: true,
            },
          },
          comments: {
            include: {
              user: true,
            },
          },
          attachments: true,
          checklistItems: true,
          taskLabels: {
            include: {
              label: true,
            },
          },
        },
      });

      if (!task) {
        reply.status(404).send({ error: 'Task not found' });
        return;
      }

      reply.send({ data: task });
    } catch (error) {
      app.log.error('Error getting task:', error);
      if (error instanceof z.ZodError) {
        reply.status(400).send({ error: 'Invalid task ID', details: error.errors });
        return;
      }
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create task
  app.post('/tasks', async (request: FastifyRequest<{ Body: CreateTaskBody }>, reply: FastifyReply) => {
    try {
      const data = createTaskSchema.parse(request.body);

      // Verify column exists
      const column = await prisma.column.findUnique({
        where: { id: data.columnId },
      });

      if (!column) {
        reply.status(400).send({ error: 'Column not found' });
        return;
      }

      const task = await prisma.task.create({
        data: {
          ...data,
          id: crypto.randomUUID(),
          dueDate: data.dueDate ? new Date(data.dueDate) : null,
          createdAt: new Date(),
        },
        include: {
          column: true,
          taskAssignments: true,
          comments: true,
          attachments: true,
          checklistItems: true,
          taskLabels: true,
        },
      });

      // Audit log
      app.log.info('Task created', {
        taskId: task.id,
        userId: (request as any).user?.id,
        action: 'CREATE',
        entity: 'Task',
        data: task,
      });

      reply.status(201).send({ data: task });
    } catch (error) {
      app.log.error('Error creating task:', error);
      if (error instanceof z.ZodError) {
        reply.status(400).send({ error: 'Invalid task data', details: error.errors });
        return;
      }
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update task
  app.put('/tasks/:id', async (request: FastifyRequest<{ Params: TaskIdParams; Body: UpdateTaskBody }>, reply: FastifyReply) => {
    try {
      const { id } = taskIdSchema.parse(request.params);
      const data = updateTaskSchema.parse(request.body);

      // Check if task exists
      const existingTask = await prisma.task.findUnique({
        where: { id },
      });

      if (!existingTask) {
        reply.status(404).send({ error: 'Task not found' });
        return;
      }

      // Verify column exists if columnId is being updated
      if (data.columnId) {
        const column = await prisma.column.findUnique({
          where: { id: data.columnId },
        });

        if (!column) {
          reply.status(400).send({ error: 'Column not found' });
          return;
        }
      }

      const updateData: any = { ...data };
      if (data.dueDate) {
        updateData.dueDate = new Date(data.dueDate);
      }

      const task = await prisma.task.update({
        where: { id },
        data: updateData,
        include: {
          column: true,
          taskAssignments: true,
          comments: true,
          attachments: true,
          checklistItems: true,
          taskLabels: true,
        },
      });

      // Audit log
      app.log.info('Task updated', {
        taskId: task.id,
        userId: (request as any).user?.id,
        action: 'UPDATE',
        entity: 'Task',
        changes: data,
        previousData: existingTask,
      });

      reply.send({ data: task });
    } catch (error) {
      app.log.error('Error updating task:', error);
      if (error instanceof z.ZodError) {
        reply.status(400).send({ error: 'Invalid task data', details: error.errors });
        return;
      }
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete task
  app.delete('/tasks/:id', async (request: FastifyRequest<{ Params: TaskIdParams }>, reply: FastifyReply) => {
    try {
      const { id } = taskIdSchema.parse(request.params);

      // Check if task exists and get it for audit log
      const existingTask = await prisma.task.findUnique({
        where: { id },
        include: {
          taskAssignments: true,
          comments: true,
          attachments: true,
          checklistItems: true,
          taskLabels: true,
        },
      });

      if (!existingTask) {
        reply.status(404).send({ error: 'Task not found' });
        return;
      }

      // Delete task and related data in transaction
      await prisma.$transaction(async (tx) => {
        // Delete related records first
        await tx.taskAssignment.deleteMany({ where: { taskId: id } });
        await tx.comment.deleteMany({ where: { taskId: id } });
        await tx.attachment.deleteMany({ where: { taskId: id } });
        await tx.checklistItem.deleteMany({ where: { taskId: id } });
        await tx.taskLabel.deleteMany({ where: { taskId: id } });
        
        // Delete the task
        await tx.task.delete({ where: { id } });
      });

      // Audit log
      app.log.info('Task deleted', {
        taskId: id,
        userId: (request as any).user?.id,
        action: 'DELETE',
        entity: 'Task',
        deletedData: existingTask,
      });

      reply.status(204).send();
    } catch (error) {
      app.log.error('Error deleting task:', error);
      if (error instanceof z.ZodError) {
        reply.status(400).send({ error: 'Invalid task ID', details: error.errors });
        return;
      }
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
}
```