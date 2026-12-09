import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Note } from './note.entity.js';

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(Note)
    private notesRepo: Repository<Note>,
  ) {}

  // CREATE
  create(data: { title: string; content: string }) {
    const note = this.notesRepo.create(data);
    return this.notesRepo.save(note);
  }

  // READ ALL
  findAll() {
    return this.notesRepo.find();
  }

  // READ ONE
  findOne(id: number) {
    return this.notesRepo.findOneBy({ id });
  }

  // UPDATE
  async update(id: number, data: any) {
    await this.notesRepo.update(id, data);
    return this.findOne(id);
  }

  // DELETE
  remove(id: number) {
    return this.notesRepo.delete(id);
  }
}