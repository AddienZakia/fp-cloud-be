export type PaginationMetaDTO = {
  current_page: number;
  per_page: number;
  total_pages: number;
  total_items: number;
  next_page: number;
  prev_page: number;
};

export type PaginatedItemsDTO<T> = {
  items: T;
  pagination: PaginationMetaDTO;
};
