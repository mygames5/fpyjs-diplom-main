/**
 * Класс App управляет всем приложением
 * Обновленная версия с улучшенной архитектурой и обработкой ошибок
 * */
class App {
  static instance = null;
  static isInitialized = false;

  /**
   * Инициализация приложения (Singleton pattern)
   */
  static init() {
    if (this.isInitialized) {
      console.warn('Приложение уже инициализировано');
      return this.instance;
    }

    try {
      console.log('Инициализация приложения WebCloud...');
      
      // Инициализируем основные компоненты
      this.initializeComponents();
      
      // Инициализируем модальные окна
      this.initModals();
      
      // Устанавливаем обработчики событий
      this.setupEventListeners();
      
      // Проверяем сохраненные токены
      this.checkSavedTokens();
      
      this.isInitialized = true;
      this.instance = this;
      
      console.log('Приложение успешно инициализировано');
      return this.instance;
      
    } catch (error) {
      console.error('Ошибка инициализации приложения:', error);
      alert('Ошибка инициализации приложения. Пожалуйста, перезагрузите страницу.');
    }
  }

  /**
   * Инициализирует основные компоненты UI
   */
  static initializeComponents() {
    // Инициализируем блок поиска
    const searchBlockElement = document.querySelector('.search-block');
    if (searchBlockElement) {
      this.searchBlock = new SearchBlock(searchBlockElement);
    } else {
      console.error('Элемент блока поиска не найден');
    }

    // Инициализируем просмотрщик изображений
    const imageViewerElement = document.querySelector('.images-panel');
    if (imageViewerElement) {
      this.imageViewer = new ImageViewer(imageViewerElement);
    } else {
      console.error('Элемент просмотрщика изображений не найден');
    }
  }

  /**
   * Инициализирует модальные окна
   */
  static initModals() {
    this.modals = {};
    
    try {
      // Модальное окно загрузки файлов
      const fileUploaderModal = $('.ui.modal.file-uploader-modal');
      if (fileUploaderModal.length) {
        this.modals.fileUploader = new FileUploaderModal(
          fileUploaderModal.modal({ 
            closable: false,
            onShow: () => console.log('Открыто модальное окно загрузки'),
            onHide: () => console.log('Закрыто модальное окно загрузки')
          })
        );
      }

      // Модальное окно предпросмотра файлов
      const filePreviewerModal = $('.ui.modal.uploaded-previewer-modal');
      if (filePreviewerModal.length) {
        this.modals.filePreviewer = new PreviewModal(
          filePreviewerModal.modal({ 
            closable: false,
            onShow: () => console.log('Открыто модальное окно предпросмотра'),
            onHide: () => console.log('Закрыто модальное окно предпросмотра')
          })
        );
      }

      console.log('Модальные окна инициализированы:', Object.keys(this.modals));
      
    } catch (error) {
      console.error('Ошибка инициализации модальных окон:', error);
    }
  }

  /**
   * Устанавливает глобальные обработчики событий
   */
  static setupEventListeners() {
    // Обработчик ошибок JavaScript
    window.addEventListener('error', (event) => {
      console.error('Глобальная ошибка:', event.error);
      this.handleGlobalError(event.error);
    });

    // Обработчик необработанных Promise
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Необработанное отклонение Promise:', event.reason);
      this.handleGlobalError(event.reason);
    });

    // Обработчик закрытия страницы
    window.addEventListener('beforeunload', (event) => {
      // Можно добавить логику сохранения состояния
      console.log('Приложение закрывается');
    });

    console.log('Глобальные обработчики событий установлены');
  }

  /**
   * Проверяет сохраненные токены при загрузке
   */
  static checkSavedTokens() {
    const vkToken = localStorage.getItem('vkAccessToken');
    const yandexToken = localStorage.getItem('yaDiskOAuthToken');
    
    const tokenStatus = {
      vk: vkToken && vkToken !== 'null',
      yandex: yandexToken && yandexToken !== 'null'
    };
    
    console.log('Статус токенов:', tokenStatus);
    
    // Показываем статус в UI
    this.updateTokenStatus(tokenStatus);
  }

  /**
   * Обновляет отображение статуса токенов в UI
   */
  static updateTokenStatus(status) {
    // Здесь можно добавить индикаторы статуса токенов в интерфейсе
    console.log('Обновление статуса токенов в UI:', status);
  }

  /**
   * Возвращает модальное окно по имени
   */
  static getModal(name) {
    if (!this.modals || !this.modals[name]) {
      console.error(`Модальное окно "${name}" не найдено`);
      return null;
    }
    return this.modals[name];
  }

  /**
   * Получает экземпляр компонента
   */
  static getComponent(name) {
    switch (name) {
      case 'searchBlock':
        return this.searchBlock;
      case 'imageViewer':
        return this.imageViewer;
      default:
        console.error(`Компонент "${name}" не найден`);
        return null;
    }
  }

  /**
   * Обработчик глобальных ошибок
   */
  static handleGlobalError(error) {
    console.error('Обработка глобальной ошибки:', error);
    
    // Определяем тип ошибки и показываем соответствующее сообщение
    let message = 'Произошла неожиданная ошибка';
    
    if (error.message) {
      if (error.message.includes('VK API')) {
        message = 'Ошибка при работе с VK API. Проверьте токен доступа.';
      } else if (error.message.includes('OAuth')) {
        message = 'Ошибка авторизации Яндекс.Диска. Проверьте токен.';
      } else if (error.message.includes('Network')) {
        message = 'Ошибка сети. Проверьте подключение к интернету.';
      } else {
        message = `Ошибка: ${error.message}`;
      }
    }
    
    // Показываем уведомление пользователю (не блокирующее)
    this.showNotification(message, 'error');
  }

  /**
   * Показывает уведомление пользователю
   */
  static showNotification(message, type = 'info', duration = 5000) {
    // Создаем элемент уведомления
    const notification = document.createElement('div');
    notification.className = `ui message ${type === 'error' ? 'negative' : type === 'success' ? 'positive' : 'info'}`;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      max-width: 400px;
      animation: slideInRight 0.3s ease-out;
    `;
    
    notification.innerHTML = `
      <i class="close icon"></i>
      <div class="header">${type === 'error' ? 'Ошибка' : type === 'success' ? 'Успешно' : 'Информация'}</div>
      <p>${message}</p>
    `;
    
    // Добавляем CSS анимацию, если её нет
    if (!document.getElementById('notification-styles')) {
      const style = document.createElement('style');
      style.id = 'notification-styles';
      style.textContent = `
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
    
    // Добавляем уведомление на страницу
    document.body.appendChild(notification);
    
    // Обработчик закрытия
    const closeBtn = notification.querySelector('.close.icon');
    const closeNotification = () => {
      notification.style.animation = 'slideOutRight 0.3s ease-in';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    };
    
    closeBtn.addEventListener('click', closeNotification);
    
    // Автоматическое закрытие
    if (duration > 0) {
      setTimeout(closeNotification, duration);
    }
  }

  /**
   * Загружает фотографии пользователя VK
   */
  static async loadUserPhotos(userId) {
    try {
      this.showNotification('Загрузка фотографий...', 'info');
      
      const validation = VK.validateUserId(userId);
      if (!validation.valid) {
        throw new Error(validation.error);
      }
      
      const photos = await VK.get(userId);
      
      if (photos.length === 0) {
        this.showNotification('У пользователя нет доступных фотографий', 'info');
        return [];
      }
      
      this.showNotification(`Загружено ${photos.length} фотографий`, 'success');
      return photos;
      
    } catch (error) {
      console.error('Ошибка загрузки фотографий:', error);
      this.showNotification(`Ошибка загрузки фотографий: ${error.message}`, 'error');
      return [];
    }
  }

  /**
   * Загружает выбранные фотографии на Яндекс.Диск
   */
  static async uploadPhotosToYandex(photos, onProgress) {
    try {
      if (!photos || photos.length === 0) {
        throw new Error('Нет фотографий для загрузки');
      }
      
      this.showNotification('Начинается загрузка на Яндекс.Диск...', 'info');
      
      const result = await Yandex.uploadFiles(photos, onProgress);
      
      const successCount = result.results.length;
      const errorCount = result.errors.length;
      
      if (successCount > 0) {
        this.showNotification(
          `Успешно загружено: ${successCount} файлов${errorCount > 0 ? `, ошибок: ${errorCount}` : ''}`, 
          errorCount > 0 ? 'info' : 'success'
        );
      }
      
      if (errorCount > 0) {
        console.error('Ошибки загрузки:', result.errors);
      }
      
      return result;
      
    } catch (error) {
      console.error('Ошибка загрузки на Яндекс.Диск:', error);
      this.showNotification(`Ошибка загрузки: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Получает список загруженных файлов с Яндекс.Диска
   */
  static async getUploadedFiles() {
    try {
      this.showNotification('Загрузка списка файлов...', 'info');
      
      const files = await Yandex.getUploadedFiles();
      
      this.showNotification(`Найдено ${files.items ? files.items.length : 0} файлов`, 'success');
      return files;
      
    } catch (error) {
      console.error('Ошибка получения списка файлов:', error);
      this.showNotification(`Ошибка получения файлов: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Очищает все сохраненные токены
   */
  static clearAllTokens() {
    VK.ACCESS_TOKEN = '';
    localStorage.removeItem('vkAccessToken');
    Yandex.clearToken();
    
    this.showNotification('Все токены очищены', 'info');
    this.checkSavedTokens();
  }

  /**
   * Получает информацию о состоянии приложения
   */
  static getAppState() {
    return {
      isInitialized: this.isInitialized,
      hasVKToken: !!localStorage.getItem('vkAccessToken'),
      hasYandexToken: !!localStorage.getItem('yaDiskOAuthToken'),
      components: {
        searchBlock: !!this.searchBlock,
        imageViewer: !!this.imageViewer
      },
      modals: Object.keys(this.modals || {}),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Методы для отладки
   */
  static debug = {
    getState: () => this.getAppState(),
    clearTokens: () => this.clearAllTokens(),
    testNotification: (message, type) => this.showNotification(message || 'Тестовое уведомление', type || 'info'),
    getComponents: () => ({
      searchBlock: this.searchBlock,
      imageViewer: this.imageViewer,
      modals: this.modals
    })
  };
}