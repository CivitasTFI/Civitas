import { Consorcio } from "../models/consorcio.model";
import consorciosData from "../mocks/consorcio.json";
import { paginateMock } from "../utils/mock-pagination";
import type {
  ConsorcioQuery,
  ConsorcioRepository,
  CrearConsorcioData,
} from "./consorcio.repository";

// Guarda datos en memoria para el prototipo navegable sin tocar bases de datos
export class MockConsorcioRepository implements ConsorcioRepository {
  private consorcios: Consorcio[] = [];
  private siguienteId = 1;

  constructor() {
    this.reset();
  }

  reset(): void {
    this.consorcios = consorciosData.map((data) => new Consorcio(data));
    this.siguienteId = Math.max(0, ...this.consorcios.map((consorcio) => consorcio.id)) + 1;
  }

  async findById(id: number): Promise<Consorcio | null> {
    return this.consorcios.find((c) => c.id === id) || null;
  }

  async findAll({
    page = 1,
    limit = 10,
    sortBy = "id",
    order = "asc",
    nombre = "",
    calle = "",
    ciudad = "",
  }: ConsorcioQuery = {}) {
    const nombreBuscado = nombre.trim().toLowerCase();
    const calleBuscada = calle.trim().toLowerCase();
    const ciudadBuscada = ciudad.trim().toLowerCase();
    const filtrados = this.consorcios.filter(
      (consorcio) =>
        consorcio.nombre.toLowerCase().includes(nombreBuscado) &&
        consorcio.calle.toLowerCase().includes(calleBuscada) &&
        consorcio.ciudad.toLowerCase().includes(ciudadBuscada),
    );

    return paginateMock(filtrados, sortBy, page, limit, order);
  }

  async save(data: CrearConsorcioData): Promise<Consorcio> {
    const nuevo = new Consorcio({
      id: this.siguienteId,
      nombre: data.nombre,
      calle: data.calle,
      numero: data.numero,
      ciudad: data.ciudad,
    });
    this.consorcios.push(nuevo);
    this.siguienteId += 1;
    return nuevo;
  }
}
