/**
 * Класс VK
 * Управляет изображениями из VK. С помощью VK API.
 * Обновленная версия с поддержкой Promise и улучшенной обработкой ошибок
 * */
class VK {
  static ACCESS_TOKEN = '';
  static lastCallback;
  static API_VERSION = '5.131';

  /**
   * Получает токен доступа VK
   */
  static getToken() {
    if (!this.ACCESS_TOKEN) {
      const token = localStorage.getItem('vkAccessToken');
      if (!token || token === 'null') {
        const newToken = prompt('Введите VK Access Token для доступа к фотографиям:');
        if (newToken) {
          localStorage.setItem('vkAccessToken', newToken);
          this.ACCESS_TOKEN = newToken;
        }
      } else {
        this.ACCESS_TOKEN = token;
      }
    }
    return this.ACCESS_TOKEN;
  }

  /**
   * Получает изображения пользователя (обновленная версия с Promise)
   */
  static async get(userId = '', callback) {
    const token = this.getToken();
    if (!token) {
      alert('Необходим токен доступа VK для получения фотографий');
      return;
    }

    try {
      const photos = await this.getPhotosPromise(userId);
      if (callback) {
        callback(photos);
      }
      return photos;
    } catch (error) {
      console.error('Ошибка получения фотографий:', error);
      alert(`Ошибка получения фотографий: ${error.message}`);
      return [];
    }
  }

  /**
   * Promise-версия получения фотографий
   */
  static getPhotosPromise(userId) {
    return new Promise((resolve, reject) => {
      // Создаем уникальное имя callback функции
      const callbackName = `vkCallback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Создаем глобальную callback функцию
      window[callbackName] = (response) => {
        try {
          // Удаляем script элемент
          const script = document.getElementById('vk_photos_script');
          if (script) {
            script.remove();
          }
          
          // Удаляем callback функцию
          delete window[callbackName];
          
          // Обрабатываем ответ
          const processedPhotos = this.processVKResponse(response);
          resolve(processedPhotos);
        } catch (error) {
          reject(error);
        }
      };

      // Создаем script элемент для JSONP запроса
      const script = document.createElement('script');
      script.id = 'vk_photos_script';
      script.src = `https://api.vk.com/method/photos.get?owner_id=${userId}&album_id=profile&photo_sizes=1&access_token=${this.getToken()}&callback=${callbackName}&v=${this.API_VERSION}`;
      
      // Обработка ошибок загрузки скрипта
      script.onerror = () => {
        delete window[callbackName];
        script.remove();
        reject(new Error('Ошибка загрузки данных из VK API'));
      };
      
      // Таймаут для запроса
      setTimeout(() => {
        if (window[callbackName]) {
          delete window[callbackName];
          if (script.parentNode) {
            script.remove();
          }
          reject(new Error('Превышено время ожидания ответа от VK API'));
        }
      }, 10000);

      document.body.appendChild(script);
    });
  }

  /**
   * Обрабатывает ответ от VK API
   */
  static processVKResponse(response) {
    if (response.error) {
      throw new Error(`VK API Error: ${response.error.error_msg} (код: ${response.error.error_code})`);
    }

    if (!response.response || !response.response.items) {
      throw new Error('Некорректный ответ от VK API');
    }

    const photos = response.response.items;
    const photoUrls = [];

    photos.forEach(photo => {
      if (photo.sizes && photo.sizes.length > 0) {
        // Сортируем размеры по убыванию высоты и берем самый большой
        const sortedSizes = photo.sizes.sort((a, b) => b.height - a.height);
        const largestPhoto = sortedSizes[0];
        
        photoUrls.push({
          url: largestPhoto.url,
          width: largestPhoto.width,
          height: largestPhoto.height,
          id: photo.id,
          date: photo.date
        });
      }
    });

    return photoUrls;
  }

  /**
   * Устаревший метод для обратной совместимости
   * @deprecated Используйте get() вместо этого
   */
  static processData(result) {
    console.warn('VK.processData() устарел. Используйте VK.get() с Promise.');
    try {
      const objPhotos = JSON.parse(result);
      return this.processVKResponse(objPhotos);
    } catch (error) {
      console.error('Ошибка обработки данных VK:', error);
      return [];
    }
  }

  /**
   * Получает информацию о пользователе
   */
  static async getUserInfo(userId) {
    return new Promise((resolve, reject) => {
      const callbackName = `vkUserCallback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      window[callbackName] = (response) => {
        try {
          const script = document.getElementById('vk_user_script');
          if (script) script.remove();
          delete window[callbackName];
          
          if (response.error) {
            reject(new Error(`VK API Error: ${response.error.error_msg}`));
            return;
          }
          
          resolve(response.response[0]);
        } catch (error) {
          reject(error);
        }
      };

      const script = document.createElement('script');
      script.id = 'vk_user_script';
      script.src = `https://api.vk.com/method/users.get?user_ids=${userId}&fields=photo_max&access_token=${this.getToken()}&callback=${callbackName}&v=${this.API_VERSION}`;
      
      script.onerror = () => {
        delete window[callbackName];
        script.remove();
        reject(new Error('Ошибка получения информации о пользователе'));
      };

      document.body.appendChild(script);
    });
  }

  /**
   * Валидация ID пользователя
   */
  static validateUserId(userId) {
    if (!userId) {
      return { valid: false, error: 'ID пользователя не может быть пустым' };
    }
    
    // Проверяем, что это либо число, либо короткое имя
    if (!/^[a-zA-Z0-9_\.]+$/.test(userId)) {
      return { valid: false, error: 'Некорректный формат ID пользователя' };
    }
    
    return { valid: true };
  }
}