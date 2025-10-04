import { Document, Model, Types } from 'mongoose';

export interface BaseRepository<T extends Document> {
  findById(id: string): Promise<T | null>;
  findByIds(ids: string[]): Promise<T[]>;
  findOne(filter: any): Promise<T | null>;
  findMany(filter: any, options?: QueryOptions): Promise<T[]>;
  create(data: Partial<T>): Promise<T>;
  createMany(data: Partial<T>[]): Promise<T[]>;
  updateById(id: string, data: Partial<T>): Promise<T | null>;
  updateMany(filter: any, data: Partial<T>): Promise<number>;
  deleteById(id: string): Promise<boolean>;
  deleteMany(filter: any): Promise<number>;
  count(filter: any): Promise<number>;
  exists(filter: any): Promise<boolean>;
}

export interface QueryOptions {
  sort?: Record<string, 1 | -1>;
  limit?: number;
  skip?: number;
  projection?: Record<string, 1>;
  populate?: string | string[];
}

export abstract class BaseRepositoryImpl<T extends Document> implements BaseRepository<T> {
  constructor(protected model: Model<T>) {}

  async findById(id: string): Promise<T | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.model.findById(id).lean<T>();
  }

  async findByIds(ids: string[]): Promise<T[]> {
    const validIds = ids.filter(id => Types.ObjectId.isValid(id));
    if (validIds.length === 0) return [];
    
    return this.model.find({ _id: { $in: validIds } }).lean<T[]>();
  }

  async findOne(filter: any): Promise<T | null> {
    return this.model.findOne(filter).lean<T>();
  }

  async findMany(filter: any, options: QueryOptions = {}): Promise<T[]> {
    let query = this.model.find(filter);
    
    if (options.sort) {
      query = query.sort(options.sort);
    }
    
    if (options.limit) {
      query = query.limit(options.limit);
    }
    
    if (options.skip) {
      query = query.skip(options.skip);
    }
    
    if (options.projection) {
      query = query.select(options.projection);
    }
    
    if (options.populate) {
      // @ts-ignore
      query = query.populate(options.populate);
    }
    
    // @ts-ignore
    const result = await query.lean();
    return result as any;
  }

  async create(data: Partial<T>): Promise<T> {
    const document = new this.model(data);
    return document.save();
  }

  async createMany(data: Partial<T>[]): Promise<T[]> {
    return this.model.insertMany(data) as any;
  }

  async updateById(id: string, data: Partial<T>): Promise<T | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.model.findByIdAndUpdate(id, data, { new: true }).lean<T>();
  }

  async updateMany(filter: any, data: Partial<T>): Promise<number> {
    const result = await this.model.updateMany(filter, data);
    return result.modifiedCount;
  }

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      return false;
    }
    const result = await this.model.findByIdAndDelete(id);
    return result !== null;
  }

  async deleteMany(filter: any): Promise<number> {
    const result = await this.model.deleteMany(filter);
    return result.deletedCount;
  }

  async count(filter: any): Promise<number> {
    return this.model.countDocuments(filter);
  }

  async exists(filter: any): Promise<boolean> {
    const count = await this.model.countDocuments(filter);
    return count > 0;
  }
}
