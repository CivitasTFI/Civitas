import {describe, expect, it} from "vitest";
import {Reclamos} from "../../src/models/reclamos.model.ts";
import {Reclamo as ReclamoData} from "../../src/types/entities/reclamo.types.ts";

const datosValidos:ReclamoData =  {
    id:1,
    titulo: "Ruidos", 
    descripcion: "El del 5B pone música fuerte en la madrugada en días de semana",
    estado: "Abierto",
    fecha_creacion: new Date("2024-11-14"),
    unidad_funcional_id: 2,
    presupuesto_id: null,
    tipo_reclamo: 'Convivencia'
}

describe ("Modelo de Reclamos", () => {
    it("crear un reclamo", () => {

        const reclamo = new Reclamos({...datosValidos})

        expect(reclamo.id).toBe(datosValidos.id);
        expect(reclamo.titulo).toBe(datosValidos.titulo);
        expect(reclamo.descripcion).toBe(datosValidos.descripcion);
        expect(reclamo.tipo_reclamo).toBe(datosValidos.tipo_reclamo);
        expect(reclamo.estado).toBe(datosValidos.estado);
        expect(reclamo.fecha_creacion).toBe(datosValidos.fecha_creacion);
        expect(reclamo.unidad_funcional_id).toBe(datosValidos.unidad_funcional_id);
        expect(reclamo.presupuesto_id).toBe(null);
        expect(reclamo.tipo_reclamo).toBe(datosValidos.tipo_reclamo);

    });
})