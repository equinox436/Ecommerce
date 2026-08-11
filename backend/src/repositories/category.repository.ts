import { Category, CategoryDocument } from '../models/Category';

export const categoryRepository = {
  async findAll() {
    return Category.find({});
  },

  async findById(id: string): Promise<CategoryDocument | null> {
    return Category.findById(id);
  },

  async findBySlug(slug: string): Promise<CategoryDocument | null> {
    return Category.findOne({ slug });
  },

  async findParentCategories() {
    return Category.find({ parent: null, isActive: true }).sort({ sortOrder: 1 });
  },

  async findChildren(parentId: string) {
    return Category.find({ parent: parentId, isActive: true }).sort({ sortOrder: 1 });
  },

  async findFeatured() {
    return Category.find({ isFeatured: true, isActive: true }).sort({ sortOrder: 1 });
  },
};