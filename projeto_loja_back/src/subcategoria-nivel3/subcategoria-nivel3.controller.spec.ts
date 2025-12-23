import { Test, TestingModule } from '@nestjs/testing';
import { SubcategoriaNivel3Controller } from './subcategoria-nivel3.controller';

describe('SubcategoriaNivel3Controller', () => {
  let controller: SubcategoriaNivel3Controller;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubcategoriaNivel3Controller],
    }).compile();

    controller = module.get<SubcategoriaNivel3Controller>(SubcategoriaNivel3Controller);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
