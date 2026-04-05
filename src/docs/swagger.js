const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Finance Dashboard API',
      version: '1.0.0',
      description: 'API documentation for the Finance Dashboard system, featuring Role-Based Access Control (RBAC) and Aggregation Pipelines.',
      contact: {
        name: 'Your Name'
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token in the format: Bearer <token>'
        }
      },
      schemas: {
        Transaction: {
          type: 'object',
          required: ['amount', 'type', 'category'],
          properties: {
            amount: { type: 'number', example: 1500 },
            type: { type: 'string', enum: ['income', 'expense'], example: 'income' },
            category: { type: 'string', example: 'Salary' },
            date: { type: 'string', format: 'date', example: '2023-10-01' },
            notes: { type: 'string', example: 'October Salary' }
          }
        }
      }
    },
    security: [{ bearerAuth: [] }],
    paths: {
      '/api/test-token/{role}': {
        get: {
          summary: 'Generate a test JWT token',
          tags: ['Authentication'],
          security: [], // No auth required for this endpoint
          parameters: [
            {
              in: 'path',
              name: 'role',
              required: true,
              schema: { type: 'string', enum: ['Admin', 'Analyst', 'Viewer'] },
              description: 'The role to generate a token for'
            }
          ],
          responses: {
            200: { description: 'Token generated successfully' }
          }
        }
      },
      '/api/transactions/summary': {
        get: {
          summary: 'Get dashboard summary analytics',
          tags: ['Dashboard'],
          responses: {
            200: { description: 'Successful retrieval of summary data' },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden (Requires Admin or Analyst role)' }
          }
        }
      },
      '/api/transactions': {
        get: {
          summary: 'Get all transactions',
          tags: ['Transactions'],
          parameters: [
            { in: 'query', name: 'type', schema: { type: 'string' }, description: 'Filter by income or expense' },
            { in: 'query', name: 'category', schema: { type: 'string' }, description: 'Filter by category' },
            { in: 'query', name: 'page', schema: { type: 'integer', default: 1 } },
            { in: 'query', name: 'limit', schema: { type: 'integer', default: 10 } }
          ],
          responses: {
            200: { description: 'Successful retrieval' }
          }
        },
        post: {
          summary: 'Create a new transaction',
          tags: ['Transactions'],
          requestBody: {
            required: true,
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Transaction' } }
            }
          },
          responses: {
            201: { description: 'Transaction created' },
            400: { description: 'Validation Error' },
            403: { description: 'Forbidden (Requires Admin role)' }
          }
        }
      }
    }
  },
  apis: [], // We defined everything inline above, so no need to scan files
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;