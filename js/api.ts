import { BookCategory } from './types';
import type { Book, BookCategory as BookCategoryType, OpenLibraryBook, OpenLibrarySearchResponse } from './types';

const API_BASE_URL = import.meta.env.VITE_OPEN_LIBRARY_API_URL || 'https://openlibrary.org';
const SEARCH_FIELDS = 'key,title,author_name,cover_i,first_publish_year,subject';
const RESULTS_LIMIT = 24;

function getCategory(subjects: string[] = []): BookCategoryType {
    const normalizedSubjects = subjects.map((subject) => subject.toLowerCase());

    if (normalizedSubjects.some((subject) => subject.includes('mythology') || subject.includes('greek gods'))) {
        return BookCategory.Mythology;
    }
    if (normalizedSubjects.some((subject) => subject.includes('dystopia') || subject.includes('dystopian'))) {
        return BookCategory.Dystopian;
    }
    if (normalizedSubjects.some((subject) => subject.includes('romance') || subject.includes('love stories'))) {
        return BookCategory.Romance;
    }
    if (normalizedSubjects.some((subject) => subject.includes('mystery') || subject.includes('detective'))) {
        return BookCategory.Mystery;
    }
    return BookCategory.Fantasy;
}

function mapApiBook(apiBook: OpenLibraryBook, index: number): Book {
    const title = apiBook.title?.trim() || 'Untitled';
    const authors = apiBook.author_name?.filter(Boolean) ?? [];
    const subjects = apiBook.subject?.filter(Boolean) ?? [];
    const yearText = apiBook.first_publish_year ? ` First published in ${apiBook.first_publish_year}.` : '';
    const subjectText = subjects.length > 0
        ? `Subjects: ${subjects.slice(0, 3).join(', ')}.`
        : 'Discover more about this book in the Open Library catalog.';

    return {
        id: Math.abs(hashString(apiBook.key || `${title}-${index}`)),
        title,
        author: authors[0] || 'Unknown author',
        price: 0,
        category: getCategory(subjects),
        description: `${subjectText}${yearText}`,
        image: apiBook.cover_i
            ? `https://covers.openlibrary.org/b/id/${apiBook.cover_i}-M.jpg`
            : ''
    };
}

function hashString(value: string): number {
    let hash = 0;
    for (let index = 0; index < value.length; index += 1) {
        hash = (hash * 31 + value.charCodeAt(index)) | 0;
    }
    return hash;
}

export async function searchBooks(query: string, signal?: AbortSignal): Promise<Book[]> {
    const searchQuery = query.trim() || 'subject:fiction';
    const url = new URL('/search.json', API_BASE_URL);
    url.searchParams.set('q', searchQuery);
    url.searchParams.set('fields', SEARCH_FIELDS);
    url.searchParams.set('limit', String(RESULTS_LIMIT));

    const response = await fetch(url.toString(), { signal });
    if (!response.ok) {
        throw new Error(`Open Library request failed (${response.status}). Please try again.`);
    }

    const data: OpenLibrarySearchResponse = await response.json();
    if (!Array.isArray(data.docs)) {
        throw new Error('The server returned an unexpected response. Please try again.');
    }

    return data.docs.map(mapApiBook);
}
