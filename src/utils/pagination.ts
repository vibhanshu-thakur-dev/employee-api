export interface PaginationOptions {
  page: number;
  limit: number;
  sort?: string;
  projection?: string;
}

export interface PaginationResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    totalPages: number;
    totalItems: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export const parsePaginationOptions = (query: any): PaginationOptions => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20));
  const sort = query.sort || '-createdAt';
  const projection = query.projection;

  return { page, limit, sort, projection };
};

export const buildPaginationMeta = (
  page: number,
  limit: number,
  totalItems: number
): PaginationResult<any>['meta'] => {
  const totalPages = Math.ceil(totalItems / limit);
  
  return {
    page,
    limit,
    totalPages,
    totalItems,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

export const buildSortObject = (sortString: string): Record<string, 1 | -1> => {
  const sortObj: Record<string, 1 | -1> = {};
  
  if (!sortString) return { createdAt: -1 };
  
  const fields = sortString.split(',');
  
  for (const field of fields) {
    const trimmed = field.trim();
    if (trimmed.startsWith('-')) {
      sortObj[trimmed.substring(1)] = -1;
    } else {
      sortObj[trimmed] = 1;
    }
  }
  
  return sortObj;
};

export const buildProjectionObject = (projectionString?: string): Record<string, 1> | undefined => {
  if (!projectionString) return undefined;
  
  const projection: Record<string, 1> = {};
  const fields = projectionString.split(',');
  
  for (const field of fields) {
    const trimmed = field.trim();
    if (trimmed) {
      projection[trimmed] = 1;
    }
  }
  
  return Object.keys(projection).length > 0 ? projection : undefined;
};
