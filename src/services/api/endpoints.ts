export const API_BASE_URL = 'https://dogapi.dog/api/v2';

export const PAGE_SIZE = 48;

export const endpoints = {
  breeds: (page: number, size: number = PAGE_SIZE) =>
    `${API_BASE_URL}/breeds?page[number]=${page}&page[size]=${size}`,
  breedDetail: (id: string) => `${API_BASE_URL}/breeds/${encodeURIComponent(id)}`,
  groups: () => `${API_BASE_URL}/groups?page[size]=50`,
} as const;
