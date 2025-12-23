import { Test, TestingModule } from '@nestjs/testing';
import { SubcategoriaNivel3Service } from './subcategoria-nivel3.service';

describe('SubcategoriaNivel3Service', () => {
  let service: SubcategoriaNivel3Service;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SubcategoriaNivel3Service],
    }).compile();

    service = module.get<SubcategoriaNivel3Service>(SubcategoriaNivel3Service);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
