import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { FilmsService } from './films.service';
import { Film } from './entities/film.entity';

describe('FilmsService', () => {
  let service: FilmsService;
  const mockRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FilmsService,
        {
          provide: getRepositoryToken(Film),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<FilmsService>(FilmsService);
  });

  afterEach(() => jest.clearAllMocks());

  const mockFilm: Film = {
    id: 1,
    swapiId: '1',
    title: 'A New Hope',
    episodeId: 4,
    director: 'George Lucas',
    producer: 'Gary Kurtz',
    releaseDate: '1977-05-25',
    openingCrawl: 'It is a period...',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  describe('findAll', () => {
    it('should return an array of films', async () => {
      mockRepository.find.mockResolvedValue([mockFilm]);
      const result = await service.findAll();
      expect(result).toHaveLength(1);
      expect(mockRepository.find).toHaveBeenCalledWith({
        order: { episodeId: 'ASC' },
      });
    });
  });

  describe('findOne', () => {
    it('should return a film by id', async () => {
      mockRepository.findOne.mockResolvedValue(mockFilm);
      const result = await service.findOne(1);
      expect(result.title).toBe('A New Hope');
    });

    it('should throw NotFoundException if film not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return a film', async () => {
      const dto = {
        title: 'Test Film',
        episodeId: 7,
        director: 'Director',
        producer: 'Producer',
        releaseDate: '2024-01-01',
        openingCrawl: 'A long time ago...',
      };
      mockRepository.create.mockReturnValue({ ...dto });
      mockRepository.save.mockResolvedValue({ id: 2, ...dto });

      const result = await service.create(dto);
      expect(result.title).toBe('Test Film');
      expect(mockRepository.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('update', () => {
    it('should update and return the film', async () => {
      mockRepository.findOne.mockResolvedValue(mockFilm);
      mockRepository.save.mockResolvedValue({ ...mockFilm, title: 'Updated' });

      const result = await service.update(1, { title: 'Updated' });
      expect(result.title).toBe('Updated');
    });

    it('should throw if film not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      await expect(service.update(999, { title: 'x' })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should delete a film', async () => {
      mockRepository.findOne.mockResolvedValue(mockFilm);
      await service.remove(1);
      expect(mockRepository.remove).toHaveBeenCalledWith(mockFilm);
    });

    it('should throw if film not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('syncFromSwapi', () => {
    it('should sync films from SWAPI', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        json: () =>
          Promise.resolve({
            result: [
              {
                uid: '1',
                properties: {
                  title: 'A New Hope',
                  episode_id: 4,
                  director: 'George Lucas',
                  producer: 'Gary Kurtz',
                  release_date: '1977-05-25',
                  opening_crawl: 'It is a period...',
                },
              },
            ],
          }),
      });

      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockFilm);
      mockRepository.save.mockResolvedValue(mockFilm);

      const result = await service.syncFromSwapi();
      expect(result.created).toBe(1);
      expect(result.updated).toBe(0);
    });
  });
});
