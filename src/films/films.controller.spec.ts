import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';

describe('FilmsController', () => {
  const mockFilmsService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    syncFromSwapi: jest.fn(),
  };

  const controller = new FilmsController(
    mockFilmsService as unknown as FilmsService,
  );

  afterEach(() => jest.clearAllMocks());

  it('GET /films calls findAll', () => {
    mockFilmsService.findAll.mockResolvedValue([]);
    void controller.findAll();
    expect(mockFilmsService.findAll).toHaveBeenCalled();
  });

  it('GET /films/:id calls findOne with correct id', () => {
    mockFilmsService.findOne.mockResolvedValue({
      id: 1,
      title: 'A New Hope',
    });
    void controller.findOne(1);
    expect(mockFilmsService.findOne).toHaveBeenCalledWith(1);
  });

  it('POST /films calls create with dto', () => {
    const dto = {
      title: 'Test',
      episodeId: 5,
      director: 'Dir',
      producer: 'Prod',
      releaseDate: '2024-01-01',
      openingCrawl: 'Crawl',
    };
    mockFilmsService.create.mockResolvedValue({ id: 2, ...dto });
    void controller.create(dto);
    expect(mockFilmsService.create).toHaveBeenCalledWith(dto);
  });

  it('PATCH /films/:id calls update with id and dto', () => {
    const dto = { title: 'Updated' };
    mockFilmsService.update.mockResolvedValue({ id: 1, ...dto });
    void controller.update(1, dto);
    expect(mockFilmsService.update).toHaveBeenCalledWith(1, dto);
  });

  it('DELETE /films/:id calls remove with id', () => {
    mockFilmsService.remove.mockResolvedValue(undefined);
    void controller.remove(1);
    expect(mockFilmsService.remove).toHaveBeenCalledWith(1);
  });

  it('POST /films/sync calls syncFromSwapi', () => {
    mockFilmsService.syncFromSwapi.mockResolvedValue({
      created: 6,
      updated: 0,
    });
    void controller.sync();
    expect(mockFilmsService.syncFromSwapi).toHaveBeenCalled();
  });
});
