/**
 * Apollo GraphQL Server
 * Main server entry point for RCA System
 */

import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { typeDefs } from './graphql/schema.js';
import { resolvers, seedSampleData } from './graphql/resolvers.js';

const PORT = Number(process.env.PORT) || 4000;

async function startServer() {
  // Create Apollo Server instance
  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });

  // Start the server
  const { url } = await startStandaloneServer(server, {
    listen: { port: PORT },
  });

  console.log(`\n${'='.repeat(60)}`);
  console.log(`🚀 RCA Analysis System - Apollo GraphQL Server`);
  console.log(`${'='.repeat(60)}`);
  console.log(`\n📊 Server ready at: ${url}`);
  console.log(`\n💡 Try these queries in Apollo Studio:`);
  console.log(`\n1. Get all methodologies:`);
  console.log(`   { methodologies }`);
  console.log(`\n2. Get all incidents:`);
  console.log(`   { incidents { id title description severity } }`);
  console.log(`\n3. Perform RCA analysis:`);
  console.log(`   mutation {`);
  console.log(`     performRCA(incidentId: "YOUR_INCIDENT_ID", methodology: HYBRID) {`);
  console.log(`       id confidenceScore rootCause { description }`);
  console.log(`     }`);
  console.log(`   }`);
  console.log(`\n${'='.repeat(60)}\n`);

  // Seed sample data
  console.log('🌱 Seeding sample data...\n');
  seedSampleData();
  console.log('');
}

// Start the server
startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
