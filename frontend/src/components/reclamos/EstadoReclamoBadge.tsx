import type { EstadoReclamo } from "../../types/reclamo.types";

const tonos: Record<EstadoReclamo, "info" | "warning" | "success" | "neutral"> = {
  Abierto: "info",
  "En Licitacion": "warning",
  Adjudicado: "info",
  "En Tramite Admin": "warning",
  Resuelto: "success",
  Cancelado: "neutral",
};

export default function EstadoReclamoBadge({ estado }: { estado: EstadoReclamo }) {
  return <span className="civitas-badge" data-tone={tonos[estado]}>{estado}</span>;
}
