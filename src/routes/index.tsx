import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pizarra — Biblioteca privada de ejercicios" },
      { name: "description", content: "Biblioteca privada de ejercicios y videos de entrenamiento para el cuerpo técnico." },
      { property: "og:title", content: "Pizarra — Biblioteca privada de ejercicios" },
      { property: "og:description", content: "Ejercicios, tácticas y videos para entrenadores invitados." },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/dashboard" });
  },
});
