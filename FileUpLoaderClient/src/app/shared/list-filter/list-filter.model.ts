export interface ListFilter {
  search: string;
  type: string;
  descending: boolean;
  deletedOnly?: boolean;
  sortBy?: string;
}

export interface FilterOption {
  value: string;
  label: string;
}
