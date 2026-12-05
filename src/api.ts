import {Book} from "./task1-types";

const API_URL = 'https://6b0303aa4a8cad87bd9035e6.mockapi.io/api/books';

interface BookDTO {
  id: string;
  title: string;
  author: string;
  year?: number;
  rating?: number;
}

function mapFromServer(dto: BookDTO): Book {
  return {
    id: dto.id,
    title: dto.title,
    authors: dto.author ? [dto.author] : [],
    year: dto.year,
    rating: dto.rating,
  };
}

function mapToServer(book: Book): BookDTO {
  return {
    id: book.id,
    title: book.title,
    author: book.authors [0] ?? '',
    year: book.year,
    rating: book.rating,
  };
}

export function parseBookList(raw: unknown): Book[] {
  if (!Array.isArray(raw)) {
    throw new Error('books: ожидался массив');
  }

  return raw.map((item: unknown, index: number) => {
    const path = `books[${index}]`;

    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new Error(`${path}: ожидался объект`);
    }

    const book = item as Record<string, unknown>;

    if (typeof book.id !== 'string') {
      throw new Error(`${path}.id: ожидалась строка`);
    }

    if (typeof book.title !== 'string') {
      throw new Error(`${path}.title: ожидалась строка`);
    }

    if (typeof book.author !== 'string') {
      throw new Error(`${path}.author: ожидалась строка`);
    }

    const dto: BookDTO = {
      id: book.id,
      title: book.title,
      author: book.author,
  };

  if ('year' in book) {
    if (typeof book.year !== 'number') {
      throw new Error(`${path}.year: ожидалось число`);
    }
    dto.year = book.year;
  }

  if ('rating' in book) {
    if (typeof book.rating !== 'number') {
      throw new Error(`${path}.rating: ожидалось число`);
    }
    dto.rating = book.rating;
  }

  return mapFromServer(dto);
  });
}

export async function fetchBooks(): Promise<Book[]> {
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const raw: unknown = await response.json();
  return parseBookList(raw);
}

export async function saveBook(book: Book): Promise<Book> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(mapToServer(book)),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const dto: BookDTO = await response.json();
  return mapFromServer(dto);
}

export async function deleteBook(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
}