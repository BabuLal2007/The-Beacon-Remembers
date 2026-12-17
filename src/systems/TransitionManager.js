export class TransitionManager {
  static get curtain() {
    return typeof document !== 'undefined' ? document.getElementById('transition-curtain') : null;
  }

  static async fadeOut(durationMs = 380) {
    const el = this.curtain;
    if (!el) return;
    el.style.transitionDuration = `${durationMs}ms`;
    el.classList.add('active');
    await new Promise((r) => setTimeout(r, durationMs));
  }

  static async fadeIn(durationMs = 380) {
    const el = this.curtain;
    if (!el) return;
    el.style.transitionDuration = `${durationMs}ms`;
    el.classList.remove('active');
    await new Promise((r) => setTimeout(r, durationMs));
  }

  static async transitionScene(scenePlugin, targetKey, data = {}, durationMs = 360) {
    await this.fadeOut(durationMs);
    scenePlugin.start(targetKey, data);
    await this.fadeIn(durationMs);
  }

  static showChapterTitleCard(subtitle, title, durationMs = 2800) {
    const overlay = this.curtain?.parentElement;
    if (!overlay) return null;
    overlay.querySelector('.chapter-title-card')?.remove();
    const card = document.createElement('div');
    card.className = 'chapter-title-card';
    card.setAttribute('aria-hidden', 'true');
    card.innerHTML = `
      <div class="chapter-card-subtitle">${subtitle}</div>
      <div class="chapter-card-title">${title}</div>
    `;
    overlay.appendChild(card);
    setTimeout(() => card.remove(), durationMs);
    return card;
  }
}
