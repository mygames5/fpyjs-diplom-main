/**
 * Функция для выполнения HTTP запросов
 * @param {Object} options - Параметры запроса
 * @param {string} options.url - URL для запроса
 * @param {string} options.method - HTTP метод (GET, POST и т.д.)
 * @param {Object} options.data - Данные для отправки
 * @param {function} options.callback - Функция обратного вызова (err, response)
 */
function createRequest(options = {}) {
  const { url, method = 'GET', data = {}, callback } = options;

  if (!url) {
    console.error('URL не указан');
    if (callback) callback(new Error('URL не указан'), null);
    return;
  }

  // Формируем URL с параметрами для GET запроса
  let fullUrl = url;
  if (method === 'GET' && Object.keys(data).length > 0) {
    const params = new URLSearchParams(data).toString();
    fullUrl = `${url}?${params}`;
  }

  // Используем jQuery AJAX
  $.ajax({
    url: fullUrl,
    method: method,
    data: method !== 'GET' ? data : undefined,
    dataType: 'jsonp',
    success: function(response) {
      if (callback) {
        callback(null, response);
      }
    },
    error: function(xhr, status, error) {
      console.error('Ошибка запроса:', error);
      if (callback) {
        callback(new Error(error || 'Ошибка запроса'), null);
      }
    }
  });
}