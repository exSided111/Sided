const AUTH_KEY = "imperial_motors_user"; // Ключ localStorage, где хранится логин пользователя

function getUser() { // Получить объект пользователя (если он сохранён)
  const raw = localStorage.getItem(AUTH_KEY); // Берём строку из localStorage по ключу
  if (!raw) return null; // Если там пусто — никто не вошёл
  return JSON.parse(raw); // Превращаем JSON-строку обратно в объект
} // Конец getUser()

function setUser(userObj) { // Сохранить пользователя
  localStorage.setItem(AUTH_KEY, JSON.stringify(userObj)); // Записываем объект в localStorage как JSON
} // Конец setUser()

function logout() { // Выход из аккаунта
  localStorage.removeItem(AUTH_KEY); // Удаляем пользователя из localStorage
  updateAuthUI(); // Обновляем элементы шапки (Гость/Имя)
} // Конец logout()

function login(username, password) { // Вход (учебная логика)
  if (!username || !password) { // Проверяем, что оба поля заполнены
    return { ok: false, message: "Введите логин и пароль." }; // Возвращаем ошибку
  } // Конец проверки

  const role = username.toLowerCase() === "admin" ? "admin" : "user"; // Если admin — роль admin, иначе user
  const userObj = { username, role }; // Создаём объект пользователя

  setUser(userObj); // Сохраняем пользователя
  updateAuthUI(); // Обновляем шапку

  return { ok: true, message: "Успешный вход." }; // Возвращаем успех
} // Конец login()

function updateAuthUI() { // Обновление UI авторизации в шапке
  const user = getUser(); // Получаем текущего пользователя

  const loginLink = document.getElementById("loginLink"); // Ссылка “Войти”
  const logoutBtn = document.getElementById("logoutBtn"); // Кнопка “Выйти”
  const userName = document.getElementById("userName"); // Текст “Гость/Имя”

  if (!loginLink || !logoutBtn || !userName) return; // Если элементов нет на странице — ничего не делаем

  if (user) { // Если пользователь есть
    userName.textContent = `${user.username} (${user.role})`; // Пишем имя и роль
    loginLink.classList.add("hidden"); // Скрываем “Войти”
    logoutBtn.classList.remove("hidden"); // Показываем “Выйти”
  } else { // Если пользователь не вошёл
    userName.textContent = "Гость"; // Пишем “Гость”
    loginLink.classList.remove("hidden"); // Показываем “Войти”
    logoutBtn.classList.add("hidden"); // Скрываем “Выйти”
  } // Конец if(user)
} // Конец updateAuthUI()
