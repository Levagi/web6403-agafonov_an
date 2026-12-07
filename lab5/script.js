const API_URL = 'http://localhost:8000';

class Reader {
    constructor(name, email, agreement) {
        this.name = name;
        this.email = email;
        this.agreement = agreement;
    }

    printInfo() {
        console.log(`Читатель библиотеки
Имя: ${this.name}
Почта: ${this.email}
Согласие: ${this.agreement ? 'Да' : 'Нет'}`);
    }
}

const form = document.getElementById('reader-form');
const nameInput = document.getElementById('reader-name');
const emailInput = document.getElementById('reader-email');
const agreementInput = document.getElementById('reader-agreement');
const message = document.getElementById('form-message');
const submitButton = form.querySelector('button');

function showHint(input, hintId, error) {
    const hint = document.getElementById(hintId);
    hint.textContent = error || 'Всё верно.';
    hint.className = error ? 'field-hint error' : 'field-hint success';
    input.setAttribute('aria-invalid', String(Boolean(error)));
    return error === '';
}

function validateName() {
    const name = nameInput.value.trim();
    let error = '';
    if (name.length < 2 || name.length > 80) {
        error = 'Введите имя длиной от 2 до 80 символов.';
    }
    return showHint(nameInput, 'name-hint', error);
}

function validateEmail() {
    let error = '';
    if (emailInput.value.trim() === '' || !emailInput.validity.valid) {
        error = 'Введите корректную почту, например reader@example.com.';
    }
    return showHint(emailInput, 'email-hint', error);
}

function validateAgreement() {
    const error = agreementInput.checked ? '' : 'Необходимо согласие на обработку данных.';
    return showHint(agreementInput, 'agreement-hint', error);
}

nameInput.addEventListener('input', validateName);
emailInput.addEventListener('input', validateEmail);
agreementInput.addEventListener('change', validateAgreement);

form.addEventListener('submit', async function (event) {
    event.preventDefault();
    const nameValid = validateName();
    const emailValid = validateEmail();
    const agreementValid = validateAgreement();
    if (!nameValid || !emailValid || !agreementValid) {
        message.className = 'error';
        message.textContent = 'Исправьте ошибки в форме.';
        form.querySelector('[aria-invalid="true"]').focus();
        return;
    }
    if (submitButton.disabled) return;

    const reader = new Reader(nameInput.value.trim(), emailInput.value.trim(), agreementInput.checked);
    reader.printInfo();
    submitButton.disabled = true;
    message.className = '';
    message.textContent = 'Отправка данных…';

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
        const response = await fetch(`${API_URL}/readers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reader),
            signal: controller.signal
        });
        if (!response.ok) {
            throw new Error(`Ошибка сервера: HTTP ${response.status}`);
        }
        const result = await response.json();
        if (typeof result.message !== 'string') {
            throw new Error('Сервер вернул некорректный ответ.');
        }
        message.className = 'success';
        message.textContent = result.message;
    } catch (error) {
        message.className = 'error';
        message.textContent = error.name === 'AbortError'
            ? 'Сервер не ответил за 10 секунд. Попробуйте ещё раз.'
            : `Не удалось отправить данные. Проверьте запуск сервера. ${error.message}`;
    } finally {
        clearTimeout(timeout);
        submitButton.disabled = false;
    }
});
