```typescript
import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const UserCreateSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  avatar: z.string().optional(),
});

const UserUpdateSchema = z.object({
  email: z.string().email().optional(),
  name: z.string().min(1).optional(),
  avatar: z.string().optional(),
  lastActive: z.string().datetime().optional(),
});

const UserParamsSchema = z.object({
  id: z.string(),
});

const UserQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  include: z.string().optional(),
});

export async function register(app: FastifyInstance, prisma: PrismaClient) {
  // List Users
  app.get('/users', {
    schema: {
      querystring: UserQuerySchema,
    },
  }, async (request, reply) => {
    try {
      const { page = 1, limit = 10, include } = request.query as z.infer<typeof UserQuerySchema>;
      const offset = (page - 1) * limit;

      const includeOptions: any = {};
      if (include) {
        const relations = include.split(',');
        relations.forEach(relation => {
          if (['workspaceMembers', 'taskAssignments', 'comments'].includes(relation)) {
            includeOptions[relation] = true;
          }
        });
      }

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          skip: offset,
          take: limit,
          include: includeOptions,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.user.count(),
      ]);

      return {
        data: users,
        meta: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      app.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get User by ID
  app.get('/users/:id', {
    schema: {
      params: UserParamsSchema,
      querystring: z.object({
        include: z.string().optional(),
      }),
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof UserParamsSchema>;
      const { include } = request.query as { include?: string };

      const includeOptions: any = {};
      if (include) {
        const relations = include.split(',');
        relations.forEach(relation => {
          if (['workspaceMembers', 'taskAssignments', 'comments'].includes(relation)) {
            includeOptions[relation] = true;
          }
        });
      }

      const user = await prisma.user.findUnique({
        where: { id },
        include: includeOptions,
      });

      if (!user) {
        return reply.status(404).send({ error: 'User not found' });
      }

      return { data: user };
    } catch (error) {
      app.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create User
  app.post('/users', {
    schema: {
      body: UserCreateSchema,
    },
  }, async (request, reply) => {
    try {
      const data = request.body as z.infer<typeof UserCreateSchema>;

      const user = await prisma.user.create({
        data: {
          ...data,
          createdAt: new Date(),
        },
      });

      app.log.info({
        action: 'CREATE_USER',
        userId: user.id,
        data,
        timestamp: new Date().toISOString(),
      });

      return reply.status(201).send({ data: user });
    } catch (error) {
      if (error.code === 'P2002') {
        return reply.status(409).send({ error: 'User with this email already exists' });
      }
      app.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update User
  app.put('/users/:id', {
    schema: {
      params: UserParamsSchema,
      body: UserUpdateSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof UserParamsSchema>;
      const data = request.body as z.infer<typeof UserUpdateSchema>;

      const existingUser = await prisma.user.findUnique({
        where: { id },
      });

      if (!existingUser) {
        return reply.status(404).send({ error: 'User not found' });
      }

      const updateData: any = { ...data };
      if (data.lastActive) {
        updateData.lastActive = new Date(data.lastActive);
      }

      const user = await prisma.user.update({
        where: { id },
        data: updateData,
      });

      app.log.info({
        action: 'UPDATE_USER',
        userId: id,
        data,
        previousData: existingUser,
        timestamp: new Date().toISOString(),
      });

      return { data: user };
    } catch (error) {
      if (error.code === 'P2002') {
        return reply.status(409).send({ error: 'User with this email already exists' });
      }
      app.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Patch User (partial update)
  app.patch('/users/:id', {
    schema: {
      params: UserParamsSchema,
      body: UserUpdateSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof UserParamsSchema>;
      const data = request.body as z.infer<typeof UserUpdateSchema>;

      const existingUser = await prisma.user.findUnique({
        where: { id },
      });

      if (!existingUser) {
        return reply.status(404).send({ error: 'User not found' });
      }

      const updateData: any = {};
      Object.keys(data).forEach(key => {
        if (data[key] !== undefined) {
          if (key === 'lastActive' && data[key]) {
            updateData[key] = new Date(data[key]);
          } else {
            updateData[key] = data[key];
          }
        }
      });

      const user = await prisma.user.update({
        where: { id },
        data: updateData,
      });

      app.log.info({
        action: 'PATCH_USER',
        userId: id,
        data: updateData,
        timestamp: new Date().toISOString(),
      });

      return { data: user };
    } catch (error) {
      if (error.code === 'P2002') {
        return reply.status(409).send({ error: 'User with this email already exists' });
      }
      app.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete User
  app.delete('/users/:id', {
    schema: {
      params: UserParamsSchema,
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as z.infer<typeof UserParamsSchema>;

      const existingUser = await prisma.user.findUnique({
        where: { id },
      });

      if (!existingUser) {
        return reply.status(404).send({ error: 'User not found' });
      }

      await prisma.user.delete({
        where: { id },
      });

      app.log.info({
        action: 'DELETE_USER',
        userId: id,
        deletedData: existingUser,
        timestamp: new Date().toISOString(),
      });

      return reply.status(204).send();
    } catch (error) {
      if (error.code === 'P2003') {
        return reply.status(409).send({ 
          error: 'Cannot delete user with existing relations' 
        });
      }
      app.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
}
```