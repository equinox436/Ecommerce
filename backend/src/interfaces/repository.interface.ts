/**
 * Generic repository contract.
 * Concrete repositories implement these signatures against specific models.
 */
export interface IRepository<T, CreateDto = Partial<T>, UpdateDto = Partial<T>> {
  findById(id: string): Promise<T | null>;
  create(data: CreateDto): Promise<T>;
  update(id: string, data: UpdateDto): Promise<T | null>;
}
