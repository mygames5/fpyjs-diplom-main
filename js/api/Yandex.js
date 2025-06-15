/**
 * Класс Yandex
 * Используется для управления Яндекс.Диском.
 * Обновленная версия с Promise и улучшенной обработкой ошибок
 * */
class Yandex {
  static HOST = 'https://cloud-api.yandex.net/v1/disk';
  static FOLDER_NAME = 'VK_Photos_Backup';

  /**
   * Получает и сохраняет токен для Yandex API
   */
  static getToken() {
    let token = localStorage.getItem('yaDiskOAuthToken');
    
    if (!token || token === 'null') {
      token = prompt('Введите OAuth-токен Яндекс.Диска для загрузки файлов:');
      if (token) {
        localStorage.setItem('yaDiskOAuthToken', token);
      }
    }
    
    return token;
  }

  /**
   * Проверяет валидность токена
   */
  static async validateToken() {
    const token = this.getToken();
    if (!token) {
      throw new Error('Токен не установлен');
    }

    try {
      const response = await createRequest({
        method: 'GET',
        url: this.HOST,
        headers: {
          'Authorization': `OAuth ${token}`,
        }
      });
      return true;
    } catch (error) {
      localStorage.removeItem('yaDiskOAuthToken');
      throw new Error('Недействительный токен. Пожалуйста, введите новый токен.');
    }
  }

  /**
   * Создает папку для резервных копий (если не существует)
   */
  static async ensureBackupFolder() {
    try {
      await createRequest({
        method: 'PUT',
        url: `${this.HOST}/resources`,
        headers: {
          'Authorization': `OAuth ${this.getToken()}`,
        },
        params: {
          path: `/${this.FOLDER_NAME}`
        }
      });
    } catch (error) {
      // Папка уже существует или другая ошибка
      if (!error.message.includes('409')) {
        console.warn('Ошибка создания папки:', error.message);
      }
    }
  }

  /**
   * Метод загрузки файла в облако (обновленный)
   */
  static async uploadFile(fileName, url, callback) {
    try {
      await this.validateToken();
      await this.ensureBackupFolder();
      
      const fullPath = `/${this.FOLDER_NAME}/${fileName}`;
      
      const result = await createRequest({
        method: 'POST',
        url: this.HOST + '/resources/upload',
        headers: {
          'Authorization': `OAuth ${this.getToken()}`,
        },
        data: {
          path: fullPath,
          url: url,
        },
        callback: callback,
      });
      
      return result;
    } catch (error) {
      console.error('Ошибка загрузки файла:', error);
      throw error;
    }
  }

  /**
   * Пакетная загрузка файлов
   */
  static async uploadFiles(files, progressCallback) {
    const results = [];
    const errors = [];
    
    for (let i = 0; i < files.length; i++) {
      try {
        const file = files[i];
        const fileName = this.generateFileName(file.url, file.id, file.date);
        
        if (progressCallback) {
          progressCallback({
            current: i + 1,
            total: files.length,
            fileName: fileName,
            status: 'uploading'
          });
        }
        
        const result = await this.uploadFile(fileName, file.url);
        results.push({ file, result, status: 'success' });
        
        if (progressCallback) {
          progressCallback({
            current: i + 1,
            total: files.length,
            fileName: fileName,
            status: 'completed'
          });
        }
        
        // Небольшая задержка между загрузками
        await new Promise(resolve => setTimeout(resolve, 500));
        
      } catch (error) {
        errors.push({ file: files[i], error });
        
        if (progressCallback) {
          progressCallback({
            current: i + 1,
            total: files.length,
            fileName: files[i].url,
            status: 'error',
            error: error.message
          });
        }
      }
    }
    
    return { results, errors };
  }

  /**
   * Генерирует имя файла на основе URL и метаданных
   */
  static generateFileName(url, id, date) {
    const urlObj = new URL(url);
    const extension = this.getFileExtension(url) || 'jpg';
    const timestamp = date ? new Date(date * 1000).toISOString().slice(0, 10) : 'unknown';
    return `vk_photo_${id || 'unknown'}_${timestamp}.${extension}`;
  }

  /**
   * Извлекает расширение файла из URL
   */
  static getFileExtension(url) {
    try {
      const pathname = new URL(url).pathname;
      const extension = pathname.split('.').pop().toLowerCase();
      return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension) ? extension : 'jpg';
    } catch {
      return 'jpg';
    }
  }

  /**
   * Удаление файла из облака (обновленный)
   */
  static async removeFile(path, callback) {
    try {
      await this.validateToken();
      
      const result = await createRequest({
        method: 'DELETE',
        url: this.HOST + '/resources',
        headers: {
          'Authorization': `OAuth ${this.getToken()}`,
        },
        params: {
          path: path,
        },
        callback: callback,
      });
      
      return result;
    } catch (error) {
      console.error('Ошибка удаления файла:', error);
      throw error;
    }
  }

  /**
   * Получение списка загруженных файлов (обновленный)
   */
  static async getUploadedFiles(callback) {
    try {
      await this.validateToken();
      
      const result = await createRequest({
        method: 'GET',
        url: this.HOST + '/resources/files',
        headers: {
          'Authorization': `OAuth ${this.getToken()}`,
        },
        params: {
          media_type: 'image',
          limit: 1000
        },
        callback: callback,
      });
      
      return result;
    } catch (error) {
      console.error('Ошибка получения списка файлов:', error);
      throw error;
    }
  }

  /**
   * Получение файлов из папки резервных копий
   */
  static async getBackupFiles() {
    try {
      await this.validateToken();
      
      const result = await createRequest({
        method: 'GET',
        url: `${this.HOST}/resources`,
        headers: {
          'Authorization': `OAuth ${this.getToken()}`,
        },
        params: {
          path: `/${this.FOLDER_NAME}`,
          limit: 1000
        }
      });
      
      return result.items || [];
    } catch (error) {
      if (error.message.includes('404')) {
        return []; // Папка не существует
      }
      throw error;
    }
  }

  /**
   * Получение ссылки для скачивания файла
   */
  static async getDownloadLink(path) {
    try {
      await this.validateToken();
      
      const result = await createRequest({
        method: 'GET',
        url: `${this.HOST}/resources/download`,
        headers: {
          'Authorization': `OAuth ${this.getToken()}`,
        },
        params: {
          path: path
        }
      });
      
      return result.href;
    } catch (error) {
      console.error('Ошибка получения ссылки для скачивания:', error);
      throw error;
    }
  }

  /**
   * Метод скачивания файлов (обновленный)
   */
  static async downloadFileByUrl(url, fileName) {
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName || 'download';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Ошибка скачивания файла:', error);
      // Fallback - открыть в новой вкладке
      window.open(url, '_blank');
    }
  }

  /**
   * Получение информации о диске
   */
  static async getDiskInfo() {
    try {
      await this.validateToken();
      
      const result = await createRequest({
        method: 'GET',
        url: this.HOST,
        headers: {
          'Authorization': `OAuth ${this.getToken()}`,
        }
      });
      
      return result;
    } catch (error) {
      console.error('Ошибка получения информации о диске:', error);
      throw error;
    }
  }

  /**
   * Очистка токена (для выхода из аккаунта)
   */
  static clearToken() {
    localStorage.removeItem('yaDiskOAuthToken');
  }
}