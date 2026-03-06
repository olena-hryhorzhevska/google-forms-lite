import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { json } from "express";

import { typeDefs } from "./schema/typeDefs";
import { resolvers } from "./resolvers/resolvers";
import { store } from "./store/store";

const PORT = 4000;

async function startServer(): Promise<void> {
  const app = express();

  app.use(
    cors({
      origin: ["http://localhost:5173"],
    })
  );

  app.use(json());

  const apolloServer = new ApolloServer({
    typeDefs,
    resolvers,
  });

  await apolloServer.start();

  app.use("/graphql", expressMiddleware(apolloServer));

  seed();

  app.listen(PORT, () => {
    console.log(`Server ready at http://localhost:${PORT}/graphql`);
  });
}

function seed(): void {
  if (store.getForms().length > 0) return;

  store.createForm({
    title: "Client Intake Form",
    description: "Quick questions before your visit",
    questions: [
      { title: "Your name", type: "TEXT" },
      {
        title: "Preferred contact",
        type: "MULTIPLE_CHOICE",
        options: [{ label: "Email" }, { label: "Phone" }],
      },
      {
        title: "Services you are interested in",
        type: "CHECKBOX",
        options: [
          { label: "Consultation" },
          { label: "Treatment" },
          { label: "Follow up" },
        ],
      },
      { title: "Preferred date", type: "DATE" },
    ],
  });
}

startServer();
