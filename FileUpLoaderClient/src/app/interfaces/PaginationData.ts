export interface PageRequest {
  page: number;
  pageSize: number;
  selectedType: string;
  isDescendingOrder: boolean;
  filterNameSearch: string;
}

export interface PageResult<T> {
  summary: {
    totalCount: number;
    totalPages: number;
    actualPage: number;
  };
  listOfData: T[];
}
