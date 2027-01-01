/**
 * @file Web app entry point: loads the deployment's settings, then renders the app.
 */

import React from "react";
import ReactDOM from "react-dom/client";
import { ApolloProvider } from "@apollo/client";
import { RouterProvider } from "react-router-dom";
import "./theme.css";
import { apolloClient } from "./apollo";
import { router } from "./router";
import { Toaster } from "./components/ui/Toaster";
import { loadConfig } from "./lib/config";

const element = document.getElementById("root");
if (!element) throw new Error("Root element #root not found in index.html");
const root = ReactDOM.createRoot(element);

loadConfig().then(
  () =>
    root.render(
      <React.StrictMode>
        <ApolloProvider client={apolloClient}>
          <RouterProvider router={router} />
          <Toaster />
        </ApolloProvider>
      </React.StrictMode>
    ),
  (err) => {
    console.error(err);
    root.render(<p role="alert">Hamadryad couldn't start. Check your connection and reload the page.</p>);
  }
);
