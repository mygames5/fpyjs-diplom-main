/**
 * Класс Yandex для работы с API Яндекс.Диска
 */
class Yandex {
  /**
   * OAuth токен для доступа к Яндекс.Диску
   * Получите токен на https://yandex.ru/dev/disk/poligon/
   */
  static ACCESS_TOKEN = ''; // Укажите ваш токен Яндекс.Диска
  
  /**
   * Базовый URL для запросов к Yandex Disk API
   */
  static API_URL = 'https://cloud-api.yandex.net/v1/disk';

  /**
   * Получает список файлов из папки на Яндекс.Диске
   * @param {string} path - Путь к папке (по умолчанию '/')
   * @param {function} callback - Функция обратного вызова (err, response)
   */
  static getFiles(path = '/', callback) {
    if (!Yandex.ACCESS_TOKEN) {
      callback(new Error('Токен Яндекс.Диска не указан'), null);
      return;
    }

    $.ajax({
      url: `${Yandex.API_URL}/resources`,
      method: 'GET',
      headers: {
        'Authorization': `OAuth ${Yandex.ACCESS_TOKEN}`
      },
      data: {
        path: path,
        limit: 1000
      },
      success: function(response) {
        callback(null, response);
      },
      error: function(xhr, status, error) {
        console.error('Ошибка получения файлов:', error);
        callback(new Error(error || 'Ошибка получения файлов'), null);
      }
    });
  }

  /**
   * Загружает файл на Яндекс.Диск по URL
   * @param {string} path - Путь для сохранения файла на диске
   * @param {string} url - URL файла для загрузки
   * @param {function} callback - Функция обратного вызова (err, response)
   */
  static uploadFile(path, url, callback) {
    if (!Yandex.ACCESS_TOKEN) {
      callback(new Error('Токен Яндекс.Диска не указан'), null);
      return;
    }

    $.ajax({
      url: `${Yandex.API_URL}/resources/upload`,
      method: 'POST',
      headers: {
        'Authorization': `OAuth ${Yandex.ACCESS_TOKEN}`
      },
      data: {
        path: path,
        url: url
      },
      success: function(response) {
        callback(null, response);
      },
      error: function(xhr, status, error) {
        console.error('Ошибка загрузки файла:', error);
        callback(new Error(error || 'Ошибка загрузки файла'), null);
      }
    });
  }

  /**
   * Удаляет файл с Яндекс.Диска
   * @param {string} path - Путь к файлу для удаления
   * @param {function} callback - Функция обратного вызова (err, response)
   */
  static removeFile(path, callback) {
    if (!Yandex.ACCESS_TOKEN) {
      callback(new Error('Токен Яндекс.Диска не указан'), null);
      return;
    }

    $.ajax({
      url: `${Yandex.API_URL}/resources`,
      method: 'DELETE',
      headers: {
        'Authorization': `OAuth ${Yandex.ACCESS_TOKEN}`
      },
      data: {
        path: path,
        permanently: true
      },
      success: function(response) {
        callback(null, response);
      },
      error: function(xhr, status, error) {
        console.error('Ошибка удаления файла:', error);
        callback(new Error(error || 'Ошибка удаления файла'), null);
      }
    });
  }

  /**
   * Создает папку на Яндекс.Диске
   * @param {string} path - Путь к создаваемой папке
   * @param {function} callback - Функция обратного вызова (err, response)
   */
  static createFolder(path, callback) {
    if (!Yandex.ACCESS_TOKEN) {
      callback(new Error('Токен Яндекс.Диска не указан'), null);
      return;
    }

    $.ajax({
      url: `${Yandex.API_URL}/resources`,
      method: 'PUT',
      headers: {
        'Authorization': `OAuth ${Yandex.ACCESS_TOKEN}`
      },
      data: {
        path: path
      },
      success: function(response) {
        callback(null, response);
      },
      error: function(xhr, status, error) {
        // Если папка уже существует, это не ошибка
        if (xhr.status === 409) {
          callback(null, { message: 'Папка уже существует' });
        } else {
          console.error('Ошибка создания папки:', error);
          callback(new Error(error || 'Ошибка создания папки'), null);
        }
      }
    });
  }
}