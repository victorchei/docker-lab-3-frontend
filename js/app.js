import { API_BASE_URL, MESSAGE_TIMEOUT } from './constants.js';
import { escapeHtml } from './utils.js';

const elements = {
  userForm: document.querySelector('#userForm'),
  usersList: document.querySelector('#usersList'),
  refreshBtn: document.querySelector('#refreshBtn'),
  addUserSection: document.querySelector('.add-user-section'),
};

const showLoading = () => {
  elements.usersList.innerHTML = '<div class="loading">Завантаження...</div>';
};

const showError = (message) => {
  elements.usersList.innerHTML = `
    <div class="error">
      Не вдалося завантажити користувачів: ${message}
      <br><small>Переконайтеся, що API сервер запущений на ${API_BASE_URL}</small>
    </div>
  `;
};

const showMessage = (message, type) => {
  document.querySelectorAll('.success, .error').forEach((msg) => msg.remove());

  const messageDiv = document.createElement('div');
  messageDiv.className = type;
  messageDiv.textContent = message;

  const h2 = elements.addUserSection.querySelector('h2');
  h2.insertAdjacentElement('afterend', messageDiv);

  setTimeout(() => messageDiv.remove(), MESSAGE_TIMEOUT);
};

const displayUsers = (users) => {
  if (!users || users.length === 0) {
    elements.usersList.innerHTML = '<div class="loading">Користувачів поки немає. Додайте першого користувача!</div>';
    return;
  }

  const html = users
    .map(
      (user) => `
    <div class="user-card">
      <h3>${escapeHtml(user.firstName)} ${escapeHtml(user.lastName)}</h3>
      <p><strong>Email:</strong> ${escapeHtml(user.email)}</p>
      <p><strong>ID:</strong> <span class="user-id">${escapeHtml(user._id)}</span></p>
    </div>
  `
    )
    .join('');

  elements.usersList.innerHTML = html;
};

const fetchUsers = async () => {
  const response = await fetch(`${API_BASE_URL}/users`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

const createUser = async (userData) => {
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

const loadUsers = async () => {
  try {
    showLoading();
    const users = await fetchUsers();
    displayUsers(users);
  } catch (error) {
    showError(error.message);
  }
};

const handleFormSubmit = async (e) => {
  e.preventDefault();

  const formData = new FormData(elements.userForm);
  const userData = {
    firstName: formData.get('firstName')?.trim(),
    lastName: formData.get('lastName')?.trim(),
    email: formData.get('email')?.trim(),
  };

  if (!userData.firstName || !userData.lastName || !userData.email) {
    showMessage("Всі поля обов'язкові", 'error');
    return;
  }

  try {
    await createUser(userData);
    elements.userForm.reset();
    showMessage('Користувача успішно додано!', 'success');
    loadUsers();
  } catch (error) {
    showMessage(`Помилка при додаванні: ${error.message}`, 'error');
  }
};

elements.userForm.addEventListener('submit', handleFormSubmit);
elements.refreshBtn.addEventListener('click', loadUsers);
loadUsers();
