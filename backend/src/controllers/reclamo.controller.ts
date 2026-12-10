import type { NextFunction, Request, Response } from "express";
import type { ReclamosQuery } from "../repositories/reclamo.repository";
import type { ReclamoService } from "../services/reclamo.service";
import { AppError } from "../utils/app.error";
import { successResponse } from "../utils/http-response";

export class ReclamosController {
    
    constructor(private service: ReclamoService){}

    crear = async(req: Request, res: Response, next:NextFunction): Promise<void> => {
      try{
        const resultado = await this.service.crear(req.body);
        res.status(201).json(successResponse(resultado));
      }catch(error){
        next(error);
      }
    }

    actualizar = async(req:Request, res:Response, next:NextFunction): Promise<void> => {
      try{
        const resultado = await this.service.actualizar(this.leerId(req.params.id), req.body);
        res.status(200).json(successResponse(resultado));
      }catch(error){
        next(error);
      }
    }

    eliminar = async(req:Request, res:Response, next:NextFunction): Promise<void> => {
      try{
        const resultado = await this.service.eliminar(this.leerId(req.params.id))
        res.status(200).json(successResponse(resultado));
      }catch(error){
        next(error);
      }
    }

    listar = async( req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const query = req.query;
            const sortBy = this.leerParametro(query, "sortBy");
            const order = this.leerParametro(query, "order");

            if (sortBy !== undefined && sortBy !== "id" && sortBy !== "unidad_funcional_id" && sortBy !== undefined) {
                throw new AppError(400, "INVALID_QUERY", "sortBy debe ser id o numero");
            }

            if (order !== undefined && order !== "asc" && order !== "desc") {
                throw new AppError(400, "INVALID_QUERY", "order debe ser asc o desc");
            }

            const lista = await this.service.obtenerTodos({
                page: this.leerEntero(query, "page"),
                limit: this.leerEntero(query, "limit"),
                sortBy,
                order,
                titulo: this.leerParametro(query, "titulo"),
                estado: this.leerEstado(query),
                fecha_desde: this.leerFecha(query, "fecha_desde"),
                fecha_hasta: this.leerFecha(query, "fecha_hasta"),
                unidad_funcional_id: this.leerEntero(query, "unidad_funcional_id"), 
                consorcio_id: this.leerEntero(query, "consorcio_id"),
                tipo_reclamo: this.leerTipoReclamo(query)
            });

            res.status(200).json(successResponse(lista));
        }catch(error){
          next(error);
        }

        
    }

    obtenerPorId = async(req: Request, res: Response, next: NextFunction): Promise<void> => {
      try{
        const id =  this.leerId(req.params.id);

        const resultado = await this.service.obtenerPorId(id);

        res.status(200).json(successResponse(resultado));

      }catch(error){
        next(error);
      }
    }

    
    private leerId(rawId: Request["params"]["id"]): number {
      const id = Number(rawId);

      if (typeof rawId !== "string" || !/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id <= 0) {
          
        throw new AppError(400, "INVALID_ID", "El ID debe ser un entero seguro positivo");
      }

      return id;
    }

    private leerParametro(
        query: Request["query"],
        nombre: keyof ReclamosQuery
      ): string | undefined {
        const valor = query[nombre];
    
        if (
          Object.keys(query).some((clave) => clave.startsWith(`${nombre}[`)) ||
          (valor !== undefined && typeof valor !== "string")
        ) {
          throw new AppError(
            400,
            "INVALID_QUERY",
            `El parámetro ${nombre} debe tener un único valor de texto`
          );
        }
    
        return valor;
    }

    private leerEntero(
      query: Request["query"],
      nombre: "page" | "limit" | "unidad_funcional_id" | "consorcio_id"
    ): number |  undefined {
      const valor = this.leerParametro(query, nombre);

      if (valor === undefined) return undefined;

      const numero = Number(valor);

      if (!/^\d+$/.test(valor) || !Number.isSafeInteger(numero) || numero <= 0) {
        throw new AppError(
          400,
          "INVALID_QUERY",
          `El parámetro ${nombre} debe ser un entero seguro positivo`,
        );
      }

      return numero;
    }

    private leerEstado(query:Request["query"]): ReclamosQuery["estado"]{
      const valor = this.leerParametro(query, "estado");

      const estados = [
        "Abierto",
        "En Licitacion",
        "Adjudicado",
        "En Tramite Admin",
        "Resuelto",
        "Cancelado"
      ];

      if (valor === undefined) {
        return undefined;
      }

      if(!estados.includes(valor)){
        throw new AppError(400, "INVALID_QUERY", "El estado ingresado no es válido")
      }

      return valor as ReclamosQuery["estado"];
    }

    private leerTipoReclamo(query:Request["query"]): ReclamosQuery["tipo_reclamo"]{
      const tipoReclamo = this.leerParametro(query, "tipo_reclamo");

      const reclamosValidos = ["Mantenimiento", "Convivencia"];

      if(tipoReclamo === undefined){
        return undefined
      }

      if(!reclamosValidos.includes(tipoReclamo)){
        throw new AppError(400, "INVALID_QUERY", "El tipo de reclamo es invalido");
      }

      return tipoReclamo as ReclamosQuery["tipo_reclamo"]
    }

    private leerFecha (query:Request["query"], nombre: "fecha_desde" | "fecha_hasta"): Date | undefined {
      const valor = this.leerParametro(query, nombre);

      if(valor === undefined){
        return undefined;
      }

      const fecha = new Date(valor);
      
      if(isNaN(fecha.getTime())){
        throw new AppError(400, "INVALID_QUERY", `El parámetro ${nombre} debe ser una fecha válida`);
      }

      return fecha;
    }
}
