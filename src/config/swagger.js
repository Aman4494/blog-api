const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Blog API',
      version: '1.0.0',
      description:
        'A RESTful API for a blogging platform with JWT authentication, CRUD operations for posts and comments, validation, and centralized error handling.',
    },
    servers: [
      {
        url: '/api',
        description: 'Base API path',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665f1a2b3c4d5e6f7g8h9i0j' },
            name: { type: 'string', example: 'Jane Doe' },
            email: { type: 'string', example: 'jane@example.com' },
            role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
          },
        },
        Post: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            title: { type: 'string', example: 'My First Post' },
            content: { type: 'string', example: 'Hello world, this is my first blog post!' },
            author: { type: 'string', description: 'User id of the author' },
            tags: { type: 'array', items: { type: 'string' }, example: ['intro', 'node'] },
            published: { type: 'boolean', example: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Comment: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            text: { type: 'string', example: 'Great post, thanks for sharing!' },
            post: { type: 'string', description: 'Id of the post this comment belongs to' },
            author: { type: 'string', description: 'User id of the comment author' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'error' },
            message: { type: 'string', example: 'No post found with that id' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  // Files containing JSDoc @openapi annotations
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
