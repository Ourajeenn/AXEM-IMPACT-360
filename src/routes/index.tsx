import { createFileRoute } from "@tanstack/react-router";
import Atelier from "@/atelier/Atelier";

const title = "AXEM IMPACT -360 - Bâtir aujourd'hui la croissance de demain.";
const description = "Une vision immersive pour explorer les nouvelles opportunités de développement d'AXEM IMPACT -360.";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Atelier,
});
