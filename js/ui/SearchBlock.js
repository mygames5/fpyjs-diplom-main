/**
 * Класс SearchBlock для управления блоком поиска изображений VK
 */
class SearchBlock {
  constructor(element) {
    if (!element) {
      throw new Error('Элемент не найден');
    }
    
    this.element = element;
    this.inputElement = this.element.querySelector('input');
    this.replaceButton = this.element.querySelector('.button.replace');
    this.addButton = this.element.querySelector('.button.add');
    
    this.registerEvents();
  }

  /**
   * Регистрирует обработчики событий
   */
  registerEvents() {
    // Обработчик кнопки "Заменить"
    this.replaceButton.addEventListener('click', () => {
      this.onSearchClick('replace');
    });

    // Обработчик кнопки "Добавить"
    this.addButton.addEventListener('click', () => {
      this.onSearchClick('add');
    });

    // Обработчик нажатия Enter в поле ввода
    this.inputElement.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.onSearchClick('replace');
      }
    });
  }

  /**
   * Обработчик клика по кнопке поиска
   * @param {string} action - Действие: 'replace' или 'add'
   */
  onSearchClick(action) {
    const userId = this.inputElement.value.trim();
    
    if (!userId) {
      alert('Введите ID пользователя VK');
      return;
    }

    // Показываем индикатор загрузки
    this.setLoading(true);

    // Запрашиваем фотографии у VK
    VK.get(userId, (err, response) => {
      this.setLoading(false);

      if (err) {
        alert('Ошибка при получении фотографий: ' + err.message);
        return;
      }

      if (response.error) {
        alert('Ошибка VK API: ' + response.error.error_msg);
        return;
      }

      if (!response.response || !response.response.items) {
        alert('Фотографии не найдены');
        return;
      }

      // Вызываем событие для обновления списка изображений
      this.triggerSearch(response.response.items, action);
    });
  }

  /**
   * Вызывает пользовательское событие поиска
   * @param {Array} photos - Массив фотографий
   * @param {string} action - Действие: 'replace' или 'add'
   */
  triggerSearch(photos, action) {
    const event = new CustomEvent('search', {
      detail: { photos, action }
    });
    this.element.dispatchEvent(event);
  }

  /**
   * Устанавливает состояние загрузки
   * @param {boolean} isLoading - Флаг загрузки
   */
  setLoading(isLoading) {
    if (isLoading) {
      this.replaceButton.classList.add('loading', 'disabled');
      this.addButton.classList.add('loading', 'disabled');
      this.inputElement.disabled = true;
    } else {
      this.replaceButton.classList.remove('loading', 'disabled');
      this.addButton.classList.remove('loading', 'disabled');
      this.inputElement.disabled = false;
    }
  }
}