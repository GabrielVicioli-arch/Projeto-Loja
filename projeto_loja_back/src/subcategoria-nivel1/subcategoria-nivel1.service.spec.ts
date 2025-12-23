import { Test, TestingModule } from '@nestjs/testing';
import { SubcategoriaNivel1Service } from './subcategoria-nivel1.service';

describe('SubcategoriaNivel1Service', () => {
  let service: SubcategoriaNivel1Service;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SubcategoriaNivel1Service],
    }).compile();

    service = module.get<SubcategoriaNivel1Service>(SubcategoriaNivel1Service);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
