import {describe, expect, it} from "vitest";
import {Reclamos} from "../../../src/models/reclamo.model.ts";
import {Reclamo as ReclamoData} from "../../../src/types/entities/reclamo.types.ts";

const datosValidos:ReclamoData =  {
    id:1,
    titulo: "Ruidos", 
    descripcion: "El del 5B pone música fuerte en la madrugada en días de semana",
    estado: "Abierto",
    fecha_creacion: new Date("2024-11-14"),
    consorcio_id: 1,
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

    it("rechaza un id menor o igual a 0", () => {
        expect(() =>
            new Reclamos({
                ...datosValidos,
                id: 0,
            })
        ).toThrow("El ID del reclamo debe ser un entero positivo");
    });

    it("rechaza un título vacío", () => {
        expect(() =>
            new Reclamos({
                ...datosValidos,
                titulo: "",
            })
        ).toThrow("El titulo debe ser un string y no debe estar vacío");
    });

    it("rechaza una descripción vacía", () => {
        expect(() =>
            new Reclamos({
                ...datosValidos,
                descripcion: "",
            })
        ).toThrow("La descripción debe ser un string y no debe estar vacía");
    });

    it("rechaza un estado inválido", () => {
        expect(() =>
            new Reclamos({
                ...datosValidos,
                estado: "Cerrado" as unknown as ReclamoData["estado"],
            })
        ).toThrow();
    });

    it("rechaza una fecha inválida", () => {
        expect(() =>
            new Reclamos({
                ...datosValidos,
                fecha_creacion: new Date("fecha invalida"),
            })
        ).toThrow(
            "La fecha de creación debe ser Date y la fecha debe ser válida"
        );
    });

    it("rechaza una unidad funcional inválida", () => {
        expect(() =>
            new Reclamos({
                ...datosValidos,
                unidad_funcional_id: 0,
            })
        ).toThrow(
            "El ID de la unidad funcional debe ser un entero positivo"
        );
    });

    it("rechaza un presupuesto_id negativo", () => {
        expect(() =>
            new Reclamos({
                ...datosValidos,
                presupuesto_id: -1,
            })
        ).toThrow(
            "El ID del presupuesto debe ser un entero positivo"
        );
    });

    it("acepta presupuesto_id null", () => {
        expect(() =>
            new Reclamos({
                ...datosValidos,
                presupuesto_id: null,
            })
        ).not.toThrow();
    });

    it("acepta presupuesto_id undefined", () => {
        expect(() =>
            new Reclamos({
                ...datosValidos,
                presupuesto_id: undefined,
            })
        ).not.toThrow();
    });

    it("rechaza un tipo de reclamo inválido", () => {
        expect(() =>
            new Reclamos({
                ...datosValidos,
                tipo_reclamo: "Seguridad" as unknown as ReclamoData["tipo_reclamo"],
            })
        ).toThrow();
    });
})
