import { Test, TestingModule } from '@nestjs/testing';
import { SubcategoriaNivel2Controller } from './subcategoria-nivel2.controller';

describe('SubcategoriaNivel2Controller', () => {
  let controller: SubcategoriaNivel2Controller;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubcategoriaNivel2Controller],
    }).compile();

    controller = module.get<SubcategoriaNivel2Controller>(SubcategoriaNivel2Controller);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
