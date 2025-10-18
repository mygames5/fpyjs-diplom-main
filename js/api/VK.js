/**
 * Класс VK для работы с API VKontakte
 */
class VK {
  /**
   * Сервисный токен для доступа к VK API
   */
  static ACCESS_TOKEN = 'f774733af774733af774733a9af44f422cff774f774733a9f97ff7956e577ae989c6b91';
  
  /**
   * Базовый URL для запросов к VK API
   */
  static API_URL = 'https://api.vk.com/method';
  
  /**
   * Версия API VK
   */
  static API_VERSION = '5.131';

  /**
   * Получает фотографии профиля пользователя
   * @param {string|number} userId - ID пользователя VK
   * @param {function} callback - Функция обратного вызова (err, response)
   */
  static get(userId, callback) {
    // Проверяем наличие userId
    if (!userId) {
      callback(new Error('User ID не указан'), null);
      return;
    }

    const url = `${VK.API_URL}/photos.get`;
    
    createRequest({
      url: url,
      method: 'GET',
      data: {
        owner_id: userId,
        album_id: 'profile',
        extended: 1,
        photo_sizes: 1,
        access_token: VK.ACCESS_TOKEN,
        v: VK.API_VERSION
      },
      callback: (err, response) => {
        if (err) {
          console.error('Ошибка при получении фотографий:', err);
          callback(err, null);
          return;
        }
        
        // Проверяем на ошибки API
        if (response && response.error) {
          console.error('Ошибка VK API:', response.error);
          callback(response.error, null);
          return;
        }

        // Проверяем наличие данных
        if (!response || !response.response) {
          callback(new Error('Некорректный ответ от сервера'), null);
          return;
        }
        
        callback(null, response);
      }
    });
  }
}