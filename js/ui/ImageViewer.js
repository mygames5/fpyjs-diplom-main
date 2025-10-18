/**
 * Класс ImageViewer для отображения и управления изображениями
 */
class ImageViewer {
  constructor(element) {
    if (!element) {
      throw new Error('Элемент не найден');
    }
    
    this.element = element;
    this.images = [];
    this.previewImage = document.querySelector('.preview-image');
    this.previewPlaceholder = document.querySelector('.preview-placeholder');
  }

  /**
   * Добавляет изображение в список
   * @param {Object} imageData - Данные изображения
   */
  addImage(imageData) {
    this.images.push({
      ...imageData,
      selected: false
    });
    
    this.render();
  }

  /**
   * Очищает список изображений
   */
  clear() {
    this.images = [];
    this.render();
    this.hidePreview();
  }

  /**
   * Отрисовывает изображения
   */
  render() {
    this.element.innerHTML = '';

    if (this.images.length === 0) {
      this.element.innerHTML = '<div class="ui message">Изображения не найдены. Введите ID пользователя VK и нажмите "Заменить" или "Добавить".</div>';
      return;
    }

    this.images.forEach((image, index) => {
      const imageCard = this.createImageCard(image, index);
      this.element.appendChild(imageCard);
    });

    // Обновляем кнопки после рендера
    if (typeof App !== 'undefined' && App.updateControlButtons) {
      App.updateControlButtons();
    }
  }

  /**
   * Создает карточку изображения
   * @param {Object} image - Данные изображения
   * @param {number} index - Индекс изображения
   * @returns {HTMLElement}
   */
  createImageCard(image, index) {
    const column = document.createElement('div');
    column.className = 'four wide column';

    const card = document.createElement('div');
    card.className = `ui card image-card ${image.selected ? 'selected' : ''}`;
    card.dataset.index = index;

    // Чекбокс для выбора
    const checkbox = document.createElement('div');
    checkbox.className = `ui checkbox image-checkbox ${image.selected ? 'checked' : ''}`;
    checkbox.innerHTML = `
      <input type="checkbox" ${image.selected ? 'checked' : ''}>
      <label></label>
    `;

    // Изображение
    const imageElement = document.createElement('div');
    imageElement.className = 'image';
    imageElement.innerHTML = `<img src="${image.url}" alt="VK Photo">`;

    // Контент карточки
    const content = document.createElement('div');
    content.className = 'content';
    content.innerHTML = `
      <div class="description">
        <i class="heart icon"></i> ${image.likes || 0} лайков
      </div>
    `;

    card.appendChild(checkbox);
    card.appendChild(imageElement);
    card.appendChild(content);

    // События
    checkbox.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleSelection(index);
    });

    card.addEventListener('click', (e) => {
      if (!e.target.closest('.checkbox')) {
        this.showPreview(image);
      }
    });

    column.appendChild(card);
    return column;
  }

  /**
   * Переключает выбор изображения
   * @param {number} index - Индекс изображения
   */
  toggleSelection(index) {
    this.images[index].selected = !this.images[index].selected;
    this.render();
  }

  /**
   * Выбирает все изображения
   */
  selectAll() {
    const allSelected = this.images.every(img => img.selected);
    
    this.images.forEach(img => {
      img.selected = !allSelected;
    });
    
    this.render();
  }

  /**
   * Возвращает выбранные изображения
   * @returns {Array}
   */
  getSelected() {
    return this.images.filter(img => img.selected);
  }

  /**
   * Показывает предпросмотр изображения
   * @param {Object} image - Данные изображения
   */
  showPreview(image) {
    if (this.previewImage && this.previewPlaceholder) {
      this.previewPlaceholder.style.display = 'none';
      this.previewImage.style.display = 'block';
      this.previewImage.src = image.url;
    }
  }

  /**
   * Скрывает предпросмотр
   */
  hidePreview() {
    if (this.previewImage && this.previewPlaceholder) {
      this.previewImage.style.display = 'none';
      this.previewPlaceholder.style.display = 'flex';
    }
  }
}