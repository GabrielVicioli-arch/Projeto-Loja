import { Test, TestingModule } from '@nestjs/testing';
import { SubcategoriaNivel1Controller } from './subcategoria-nivel1.controller';

describe('SubcategoriaNivel1Controller', () => {
  let controller: SubcategoriaNivel1Controller;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubcategoriaNivel1Controller],
    }).compile();

    controller = module.get<SubcategoriaNivel1Controller>(SubcategoriaNivel1Controller);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
