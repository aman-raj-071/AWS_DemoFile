import { defineBackend, defineFunction, defineHttpApi } from '@aws-amplify/backend';
import { AttributeType, BillingMode, Table } from 'aws-cdk-lib/aws-dynamodb';
import { PolicyStatement, Effect } from 'aws-cdk-lib/aws-iam';

/**
 * Amplify Gen2 backend for the portfolio site.
 *
 * It creates:
 *   - a "contact" Lambda function (amplify/functions/contact/handler.ts)
 *   - a DynamoDB table to store contact-form messages
 *   - a public HTTP API exposing POST /contact to that function
 *
 * Deploy it with the Amplify CLI (see README "Backend" section):
 *     npx amplify deploy      # or: amplify deploy
 *
 * The API base URL is printed by that command and is exposed as the output
 * `contactApiUrl`. Set it as the frontend environment variable
 * CONTACT_API_URL in the Amplify hosting app (it becomes js/config.js at build).
 */
const backend = defineBackend({
  contact: defineFunction({ entry: './functions/contact/handler.ts' }),
});

// DynamoDB table that stores contact messages.
const messageTable = new Table(backend.stack, 'ContactMessageTable', {
  partitionKey: { name: 'id', type: AttributeType.STRING },
  billingMode: BillingMode.PAY_PER_REQUEST,
});

backend.contact.resources.lambda.addToRolePolicy(
  new PolicyStatement({
    effect: Effect.ALLOW,
    actions: ['dynamodb:PutItem'],
    resources: [messageTable.tableArn],
  })
);
backend.contact.resources.lambda.addEnvironment('MESSAGES_TABLE', messageTable.tableName);

// Public HTTP API -> Lambda integration.
const httpApi = defineHttpApi({ name: 'contactApi' });
httpApi.addRoutes({
  path: '/contact',
  methods: ['POST'],
  integration: backend.contact,
});

backend.addOutput({ contactApiUrl: httpApi.url });
