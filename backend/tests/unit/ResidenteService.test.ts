import { ResidenteService } from '../../src/services/ResidenteService';
import { ResidenteMockRepository } from '../../src/repositories/ResidenteMockRepository';
import { CreateResidenteDTO } from '../../src/dtos/residente.dto';

describe('ResidenteService Unit Tests', () => {
  let service: ResidenteService;
  let repository: ResidenteMockRepository;

  beforeEach(() => {
    repository = new ResidenteMockRepository();
    service = new ResidenteService(repository);
  });

  test('Debería retornar todos los residentes', async () => {
    const residentes = await service.obtenerTodos();
    expect(residentes.length).toBeGreaterThan(0);
    expect(residentes[0]).toHaveProperty('id');
  });

  test('Debería obtener un residente por ID existente', async () => {
    const residente = await service.obtenerPorId(1);
    expect(residente).not.toBeNull();
    expect(residente?.Id).toBe(1);
  });

  test('Debería lanzar error si el ID es menor o igual a 0', async () => {
    await expect(service.obtenerPorId(0)).rejects.toThrow('El ID provisto no es válido.');
  });

  test('Debería crear un nuevo residente correctamente', async () => {
    const nuevoDTO: CreateResidenteDTO = {
      nombre: 'Lucas',
      apellido: 'Pérez',
      dni: '38999000',
      email: 'lucas@civitas.com',
      telefono: '2914112233',
    };

    const creado = await service.crear(nuevoDTO);
    expect(creado).toHaveProperty('Id');
    expect(creado.Id).toBeGreaterThan(0);
  });
});