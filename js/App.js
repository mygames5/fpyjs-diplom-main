/**
 * Главный класс приложения App
 */
class App {
  /**
   * Инициализация приложения
   */
  static init() {
    // Ждем полной загрузки DOM
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        App.initComponents();
      });
    } else {
      App.initComponents();
    }
  }

  /**
   * Инициализация компонентов
   */
  static initComponents() {
    try {
      // Инициализация блока поиска
      const searchBlockElement = document.querySelector('.search-block');
      if (searchBlockElement) {
        App.searchBlock = new SearchBlock(searchBlockElement);
        
        // Подписываемся на событие поиска
        searchBlockElement.addEventListener('search', (e) => {
          const { photos, action } = e.detail;
          App.handleSearchResults(photos, action);
        });
      }

      // Инициализация ImageViewer
      const imagesGridElement = document.querySelector('.images-grid');
      if (imagesGridElement) {
        App.imageViewer = new ImageViewer(imagesGridElement);
      }

      // Инициализация модальных окон
      App.initModals();

      // Инициализация кнопок управления
      App.initControlButtons();

      console.log('Приложение успешно инициализировано');
    } catch (error) {
      console.error('Ошибка инициализации приложения:', error);
    }
  }

  /**
   * Инициализация модальных окон
   */
  static initModals() {
    // Модальное окно загрузки файлов
    const uploaderModal = document.querySelector('.file-uploader-modal');
    if (uploaderModal) {
      App.fileUploaderModal = new FileUploaderModal(uploaderModal);
    }

    // Модальное окно просмотра загруженных файлов
    const previewerModal = document.querySelector('.uploaded-previewer-modal');
    if (previewerModal) {
      App.previewModal = new PreviewModal(previewerModal);
    }
  }

  /**
   * Инициализация кнопок управления
   */
  static initControlButtons() {
    // Кнопка "Выбрать всё"
    const selectAllBtn = document.querySelector('.select-all');
    if (selectAllBtn) {
      selectAllBtn.addEventListener('click', () => {
        App.imageViewer.selectAll();
      });
    }

    // Кнопка "Отправить на диск"
    const sendBtn = document.querySelector('.send');
    if (sendBtn) {
      sendBtn.addEventListener('click', () => {
        App.handleSendToDisk();
      });
    }

    // Кнопка "Загруженные файлы"
    const showUploadedBtn = document.querySelector('.show-uploaded-files');
    if (showUploadedBtn) {
      showUploadedBtn.addEventListener('click', () => {
        App.showUploadedFiles();
      });
    }
  }

  /**
   * Обработка результатов поиска
   * @param {Array} photos - Массив фотографий
   * @param {string} action - Действие: 'replace' или 'add'
   */
  static handleSearchResults(photos, action) {
    if (!App.imageViewer) {
      console.error('ImageViewer не инициализирован');
      return;
    }

    if (action === 'replace') {
      App.imageViewer.clear();
    }

    // Добавляем фотографии в ImageViewer
    photos.forEach(photo => {
      // Находим самое большое изображение
      const sizes = photo.sizes || [];
      const largestSize = sizes.reduce((prev, current) => {
        return (current.width * current.height > prev.width * prev.height) ? current : prev;
      });

      App.imageViewer.addImage({
        id: photo.id,
        url: largestSize.url,
        likes: photo.likes ? photo.likes.count : 0,
        date: photo.date
      });
    });

    // Обновляем состояние кнопок
    App.updateControlButtons();
  }

  /**
   * Обработка отправки изображений на диск
   */
  static handleSendToDisk() {
    const selectedImages = App.imageViewer.getSelected();
    
    if (selectedImages.length === 0) {
      alert('Выберите изображения для загрузки');
      return;
    }

    // Проверяем наличие токена Яндекс.Диска
    if (!Yandex.ACCESS_TOKEN) {
      const token = prompt('Введите токен Яндекс.Диска для загрузки файлов.\n\nПолучить токен можно на:\nhttps://yandex.ru/dev/disk/poligon/');
      
      if (!token) {
        return;
      }
      
      Yandex.ACCESS_TOKEN = token;
    }

    // Открываем модальное окно загрузки
    if (App.fileUploaderModal) {
      App.fileUploaderModal.open(selectedImages);
    }
  }

  /**
   * Показать загруженные файлы
   */
  static showUploadedFiles() {
    // Проверяем наличие токена Яндекс.Диска
    if (!Yandex.ACCESS_TOKEN) {
      const token = prompt('Введите токен Яндекс.Диска для просмотра файлов.\n\nПолучить токен можно на:\nhttps://yandex.ru/dev/disk/poligon/');
      
      if (!token) {
        return;
      }
      
      Yandex.ACCESS_TOKEN = token;
    }

    // Открываем модальное окно просмотра
    if (App.previewModal) {
      App.previewModal.open();
    }
  }

  /**
   * Обновляет состояние кнопок управления
   */
  static updateControlButtons() {
    const selectAllBtn = document.querySelector('.select-all');
    const sendBtn = document.querySelector('.send');
    
    const hasImages = App.imageViewer && App.imageViewer.images.length > 0;
    const hasSelected = App.imageViewer && App.imageViewer.getSelected().length > 0;

    // Активируем/деактивируем кнопки
    if (selectAllBtn) {
      if (hasImages) {
        selectAllBtn.classList.remove('disabled');
      } else {
        selectAllBtn.classList.add('disabled');
      }
    }

    if (sendBtn) {
      if (hasSelected) {
        sendBtn.classList.remove('disabled');
      } else {
        sendBtn.classList.add('disabled');
      }
    }
  }
}