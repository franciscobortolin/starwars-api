import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Film } from './entities/film.entity';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';

@Injectable()
export class FilmsService {
  constructor(
    @InjectRepository(Film)
    private filmsRepository: Repository<Film>,
  ) {}

  findAll(): Promise<Film[]> {
    return this.filmsRepository.find({ order: { episodeId: 'ASC' } });
  }

  async findOne(id: number): Promise<Film> {
    const film = await this.filmsRepository.findOne({ where: { id } });
    if (!film) throw new NotFoundException('Film not found');
    return film;
  }

  create(dto: CreateFilmDto): Promise<Film> {
    const film = this.filmsRepository.create(dto);
    return this.filmsRepository.save(film);
  }

  async update(id: number, dto: UpdateFilmDto): Promise<Film> {
    const film = await this.findOne(id);
    Object.assign(film, dto);
    return this.filmsRepository.save(film);
  }

  async remove(id: number): Promise<void> {
    const film = await this.findOne(id);
    await this.filmsRepository.remove(film);
  }

  async syncFromSwapi(): Promise<{ created: number; updated: number }> {
    const response = await fetch('https://www.swapi.tech/api/films');
    const data = (await response.json()) as {
      result: Array<{ uid: string; properties: Record<string, any> }>;
    };

    let created = 0;
    let updated = 0;

    for (const item of data.result) {
      const { uid, properties } = item;
      const existing = await this.filmsRepository.findOne({
        where: { swapiId: uid },
      });

      const filmData = {
        title: properties.title,
        episodeId: properties.episode_id,
        director: properties.director,
        producer: properties.producer,
        releaseDate: properties.release_date,
        openingCrawl: properties.opening_crawl,
      };

      if (existing) {
        Object.assign(existing, filmData);
        await this.filmsRepository.save(existing);
        updated++;
      } else {
        const film = this.filmsRepository.create({ swapiId: uid, ...filmData });
        await this.filmsRepository.save(film);
        created++;
      }
    }

    return { created, updated };
  }
}
