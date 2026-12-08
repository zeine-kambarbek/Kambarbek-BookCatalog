import { searchBooks } from './js/api';
import { renderBooks } from './js/render';
import { filterBooks, initFilters } from './js/filters';
import { initMenu } from './js/menu';
import { initAddBookForm } from './js/form';
import { loadBooks, saveBooks } from './js/storage';
import { initTheme } from './js/theme';
import type { Book, BookFilters } from './js/types';

function getElement<T extends HTMLElement>(selector: string): T {
    const element = document.querySelector<T>(selector);
    if (!element) throw new Error(`Required element not found: ${selector}`);
    return element;
}

const booksList = getElement<HTMLElement>('#books-list');
const emptyMessage = getElement<HTMLElement>('#books-empty');
const countElement = getElement<HTMLElement>('#books-count');
const loadingMessage = getElement<HTMLElement>('#books-loading');
const errorMessage = getElement<HTMLElement>('#books-error');
const errorText = getElement<HTMLElement>('#books-error-text');
const retryButton = getElement<HTMLButtonElement>('#retry-search');

let apiBooks: Book[] = [];
let customBooks: Book[] = loadBooks([]);
let getFilters: () => BookFilters;
let currentController: AbortController | null = null;
let requestNumber = 0;
let lastQuery = '';

function update(): void {
    const allBooks = [...customBooks, ...apiBooks];
    const visibleBooks = filterBooks(allBooks, getFilters());
    renderBooks(visibleBooks, booksList);
    emptyMessage.hidden = visibleBooks.length > 0;
    countElement.textContent = `Showing ${visibleBooks.length} of ${allBooks.length} books`;
}

function setLoading(isLoading: boolean): void {
    loadingMessage.hidden = !isLoading;
    retryButton.disabled = isLoading;
}

async function loadApiBooks(query: string): Promise<void> {
    lastQuery = query;
    const currentRequest = ++requestNumber;
    currentController?.abort();
    currentController = new AbortController();

    setLoading(true);
    errorMessage.hidden = true;
    emptyMessage.hidden = true;

    try {
        apiBooks = await searchBooks(query, currentController.signal);
        if (currentRequest !== requestNumber) return;
        update();
    } catch (error: unknown) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        if (currentRequest !== requestNumber) return;

        const message = error instanceof Error
            ? error.message
            : 'Something went wrong. Please try again.';
        errorText.textContent = message;
        errorMessage.hidden = false;
        booksList.replaceChildren();
        countElement.textContent = '';
        emptyMessage.hidden = true;
    } finally {
        if (currentRequest === requestNumber) setLoading(false);
    }
}

function addBook(book: Book): void {
    customBooks = [book, ...customBooks];
    saveBooks(customBooks);
    update();
}

initMenu();
initTheme();
initAddBookForm(addBook);
getFilters = initFilters(
    (query) => { void loadApiBooks(query); },
    update
);

retryButton.addEventListener('click', (): void => {
    void loadApiBooks(lastQuery);
});

void loadApiBooks('');
