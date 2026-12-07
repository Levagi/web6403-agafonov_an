const BOOKS_URL = 'http://localhost:8000/books';
const UPDATE_INTERVAL = 5 * 60 * 1000;
const tableBody = document.getElementById('books-body');
const statusText = document.getElementById('books-status');
const refreshButton = document.getElementById('refresh-books');
let loading = false;

async function loadBooks() {
    if (loading) return;
    loading = true;
    refreshButton.disabled = true;
    statusText.className = '';
    statusText.textContent = 'Загрузка книг…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
        const response = await fetch(BOOKS_URL, {
            cache: 'no-store',
            signal: controller.signal
        });
        if (!response.ok) {
            throw new Error(`Ошибка сервера: HTTP ${response.status}`);
        }
        const result = await response.json();
        if (!Array.isArray(result.data) || !result.data.every(book =>
            book && typeof book.title === 'string' && typeof book.author === 'string' &&
            Number.isInteger(book.year) && Number.isInteger(book.copies) && book.copies >= 0
        )) {
            throw new Error('Сервер вернул неверный формат списка книг.');
        }

        tableBody.replaceChildren();
        for (const book of result.data) {
            const row = document.createElement('tr');
            const values = [book.title, book.author, book.year, book.copies];
            const alignments = ['left', 'left', 'center', 'right'];
            values.forEach((value, index) => {
                const cell = document.createElement('td');
                cell.textContent = value;
                cell.className = alignments[index];
                row.append(cell);
            });
            tableBody.append(row);
        }
        statusText.textContent = result.data.length === 0
            ? 'В каталоге пока нет книг.'
            : `Обновлено: ${new Date().toLocaleTimeString('ru-RU')}`;
    } catch (error) {
        statusText.className = 'error';
        const reason = error.name === 'AbortError' ? 'Превышено время ожидания.' : error.message;
        statusText.textContent = `Не удалось загрузить книги. Проверьте запуск сервера. ${reason}`;
    } finally {
        clearTimeout(timeout);
        loading = false;
        refreshButton.disabled = false;
    }
}

refreshButton.addEventListener('click', loadBooks);
loadBooks();
setInterval(loadBooks, UPDATE_INTERVAL);
