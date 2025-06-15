/**
 * Основная функция для совершения запросов по Yandex API.
 * Обновленная версия с улучшенной обработкой ошибок и Promise
 * */
const createRequest = (options = {}) => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    let url = new URL(options.url);
    
    // Настройка параметров в зависимости от метода
    if (options.method === 'POST') {
      url.searchParams.set('path', options.data.path);
      url.searchParams.set('url', options.data.url);
    } else if (options.method === 'DELETE') {
      url.searchParams.set('path', options.params.path);
    } else if (options.method === 'GET' && options.params) {
      // Добавляем поддержку GET параметров
      Object.keys(options.params).forEach(key => {
        url.searchParams.set(key, options.params[key]);
      });
    }

    try {
      xhr.open(options.method, url);
      
      // Устанавливаем заголовки
      if (options.headers) {
        Object.keys(options.headers).forEach(key => {
          xhr.setRequestHeader(key, options.headers[key]);
        });
      }
      
      xhr.responseType = 'json';
      xhr.send();
    } catch (err) {
      console.error('Ошибка при отправке запроса:', err);
      reject(err);
      return;
    }
    
    xhr.onload = function() {
      if (xhr.status >= 200 && xhr.status < 300) {
        // Успешный ответ
        if (options.method === 'GET' || xhr.status === 204) {
          resolve(xhr.response);
          if (options.callback) options.callback(xhr.response);
        } else {
          // Для POST/PUT запросов проверяем статус операции
          checkOperationStatus(xhr.response, options.headers.Authorization)
            .then(result => {
              resolve(result);
              if (options.callback) options.callback(result);
            })
            .catch(error => {
              reject(error);
              console.error('Ошибка операции:', error);
              alert('Ошибка загрузки файла: ' + error.message);
            });
        }
      } else {
        // Ошибка HTTP
        const error = new Error(`HTTP ${xhr.status}: ${xhr.response?.message || 'Неизвестная ошибка'}`);
        reject(error);
        alert('Ошибка: ' + xhr.status + '\n' + (xhr.response?.message || 'Неизвестная ошибка'));
      }
    };

    xhr.onerror = function() {
      const error = new Error('Ошибка сети');
      reject(error);
      alert('Ошибка сети при выполнении запроса');
    };

    xhr.ontimeout = function() {
      const error = new Error('Превышено время ожидания');
      reject(error);
      alert('Превышено время ожидания запроса');
    };
  });
};

/**
 * Проверяет статус асинхронной операции
 */
function checkOperationStatus(response, authToken) {
  return new Promise((resolve, reject) => {
    if (!response.href) {
      resolve(response);
      return;
    }

    const checkStatus = () => {
      const statusXhr = new XMLHttpRequest();
      statusXhr.open('GET', response.href);
      statusXhr.setRequestHeader('Authorization', authToken);
      statusXhr.responseType = 'json';
      
      statusXhr.onload = () => {
        if (statusXhr.status >= 200 && statusXhr.status < 300) {
          const statusResponse = statusXhr.response;
          
          if (statusResponse.status === 'in-progress') {
            // Продолжаем проверку через 1 секунду
            setTimeout(checkStatus, 1000);
          } else if (statusResponse.status === 'success') {
            resolve(response);
          } else if (statusResponse.status === 'failed') {
            reject(new Error(`Операция завершилась с ошибкой: ${statusResponse.error || 'Неизвестная ошибка'}`));
          } else {
            resolve(response);
          }
        } else {
          reject(new Error(`Ошибка проверки статуса: ${statusXhr.status}`));
        }
      };
      
      statusXhr.onerror = () => {
        reject(new Error('Ошибка сети при проверке статуса операции'));
      };
      
      statusXhr.send();
    };
    
    // Начинаем проверку через 1 секунду
    setTimeout(checkStatus, 1000);
  });
}