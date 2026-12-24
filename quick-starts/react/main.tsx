import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Mariner } from "./Mariner.tsx";

const source = `server web "Web server"
database db "Orders" [right-of: web, gap: 10]
web --> db : SQL`;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Mariner source={source} label="A web server that sends SQL to the orders database" />
  </StrictMode>,
);
