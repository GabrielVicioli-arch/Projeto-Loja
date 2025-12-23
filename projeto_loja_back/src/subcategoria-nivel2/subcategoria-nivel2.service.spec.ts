import { Test, TestingModule } from '@nestjs/testing';
import { SubcategoriaNivel2Service } from './subcategoria-nivel2.service';

describe('SubcategoriaNivel2Service', () => {
  let service: SubcategoriaNivel2Service;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SubcategoriaNivel2Service],
    }).compile();

    service = module.get<SubcategoriaNivel2Service>(SubcategoriaNivel2Service);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
