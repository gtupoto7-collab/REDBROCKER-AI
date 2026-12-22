(function () {
  'use strict';

  const cards = document.getElementById('vipCards');

  const photos = [
    {
      title: 'Луксозна вила с басейн',
      location: 'Примерна VIP презентация',
      image: '/assets/vip-villa.jpg'
    },
    {
      title: 'Премиум апартамент',
      location: 'Примерен интериор',
      image: '/assets/vip-apartment.jpg'
    },
    {
      title: 'Модерна бизнес сграда',
      location: 'Примерен инвестиционен имот',
      image: '/assets/vip-office.jpg'
    }
  ];

  // Снимките са демонстрационни.
  // Не заменяме реални обяви, получени от API.
  if (cards && cards.querySelectorAll('.rb-pro-card').length === 1) {
    const placeholder = cards.textContent.includes(
      'Тук ще се зареждат реалните VIP обяви'
    );

    if (placeholder) {
      cards.replaceChildren();

      for (const property of photos) {
        const article = document.createElement('article');
        article.className = 'rb-pro-card rb-pro-vip';

        const imageWrap = document.createElement('div');
        imageWrap.className = 'rb-pro-image-wrap';

        const img = document.createElement('img');
        img.className = 'rb-pro-image';
        img.src = property.image;
        img.alt = property.title;
        img.loading = 'lazy';

        const body = document.createElement('div');
        body.className = 'card-body';

        const badge = document.createElement('span');
        badge.className = 'rb-pro-vip-badge';
        badge.textContent = 'VIP DEMO';

        const title = document.createElement('h3');
        title.textContent = property.title;

        const location = document.createElement('p');
        location.className = 'muted';
        location.textContent = property.location;

        imageWrap.appendChild(img);
        body.append(badge, title, location);
        article.append(imageWrap, body);
        cards.appendChild(article);
      }
    }
  }

  const elements = document.querySelectorAll(
    '.hero, .rb-pro-glass, .rb-pro-card'
  );

  if ('IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      }
    }, {
      threshold: 0.08
    });

    elements.forEach(element => {
      element.classList.add('rb-pro-reveal');
      observer.observe(element);
    });
  }
})();
