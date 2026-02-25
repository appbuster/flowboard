```typescript
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const AttachmentSchema = z.object({
  id: z.string().min(1),
  filename: z.string().min(1),
  fileUrl: z.string().url(),
  fileSize: z.number().positive(),
  mimeType: z.string().min(1),
  taskId: z.string().min(1),
  uploadedAt: z.date()
});

const CreateAttachmentSchema = AttachmentSchema.omit({ id: true, uploadedAt: true });
const UpdateAttachmentSchema = CreateAttachmentSchema.partial();

type CreateAttachmentInput = z.infer<typeof CreateAttachmentSchema>;
type UpdateAttachmentInput = z.infer<typeof UpdateAttachmentSchema>;

interface AttachmentParams {
  id: string;
}

interface AttachmentQuery {
  page?: string;
  limit?: string;
  taskId?: string;
}

const auditLog = (action: string, entityId: string, userId?: string, data?: any) => {
  console.log(`[AUDIT] ${new Date().toISOString()} - Action: ${action}, Entity: Attachment, ID: ${entityId}, User: ${userId || 'system'}`, data ? JSON.stringify(data) : '');
};

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List attachments
  app.get<{
    Querystring: AttachmentQuery;
  }>('/attachments', async (request: FastifyRequest<{ Querystring: AttachmentQuery }>, reply: FastifyReply) => {
    try {
      const { page = '1', limit = '10', taskId } = request.query;
      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10);
      const skip = (pageNum - 1) * limitNum;

      const where = taskId ? { taskId } : {};

      const [attachments, total] = await Promise.all([
        prisma.attachment.findMany({
          where,
          skip,
          take: limitNum,
          include: {
            task: true
          },
          orderBy: { uploadedAt: 'desc' }
        }),
        prisma.attachment.count({ where })
      ]);

      return reply.send({
        data: attachments,
        meta: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum)
        }
      });
    } catch (error) {
      console.error('Error fetching attachments:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get attachment by ID
  app.get<{
    Params: AttachmentParams;
  }>('/attachments/:id', async (request: FastifyRequest<{ Params: AttachmentParams }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const attachment = await prisma.attachment.findUnique({
        where: { id },
        include: {
          task: true
        }
      });

      if (!attachment) {
        return reply.status(404).send({ error: 'Attachment not found' });
      }

      return reply.send({ data: attachment });
    } catch (error) {
      console.error('Error fetching attachment:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create attachment
  app.post<{
    Body: CreateAttachmentInput;
  }>('/attachments', async (request: FastifyRequest<{ Body: CreateAttachmentInput }>, reply: FastifyReply) => {
    try {
      const validatedData = CreateAttachmentSchema.parse(request.body);

      // Verify task exists
      const taskExists = await prisma.task.findUnique({
        where: { id: validatedData.taskId }
      });

      if (!taskExists) {
        return reply.status(400).send({ error: 'Task not found' });
      }

      const attachment = await prisma.attachment.create({
        data: {
          ...validatedData,
          uploadedAt: new Date()
        },
        include: {
          task: true
        }
      });

      auditLog('CREATE', attachment.id, request.headers['user-id'] as string, validatedData);

      return reply.status(201).send({ data: attachment });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({ error: 'Validation error', details: error.errors });
      }
      console.error('Error creating attachment:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update attachment
  app.put<{
    Params: AttachmentParams;
    Body: UpdateAttachmentInput;
  }>('/attachments/:id', async (request: FastifyRequest<{ Params: AttachmentParams; Body: UpdateAttachmentInput }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const validatedData = UpdateAttachmentSchema.parse(request.body);

      // Check if attachment exists
      const existingAttachment = await prisma.attachment.findUnique({
        where: { id }
      });

      if (!existingAttachment) {
        return reply.status(404).send({ error: 'Attachment not found' });
      }

      // Verify task exists if taskId is being updated
      if (validatedData.taskId) {
        const taskExists = await prisma.task.findUnique({
          where: { id: validatedData.taskId }
        });

        if (!taskExists) {
          return reply.status(400).send({ error: 'Task not found' });
        }
      }

      const attachment = await prisma.attachment.update({
        where: { id },
        data: validatedData,
        include: {
          task: true
        }
      });

      auditLog('UPDATE', id, request.headers['user-id'] as string, validatedData);

      return reply.send({ data: attachment });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({ error: 'Validation error', details: error.errors });
      }
      console.error('Error updating attachment:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete attachment
  app.delete<{
    Params: AttachmentParams;
  }>('/attachments/:id', async (request: FastifyRequest<{ Params: AttachmentParams }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      // Check if attachment exists
      const existingAttachment = await prisma.attachment.findUnique({
        where: { id }
      });

      if (!existingAttachment) {
        return reply.status(404).send({ error: 'Attachment not found' });
      }

      await prisma.attachment.delete({
        where: { id }
      });

      auditLog('DELETE', id, request.headers['user-id'] as string);

      return reply.status(204).send();
    } catch (error) {
      console.error('Error deleting attachment:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
}
```