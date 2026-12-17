import { PUZZLES } from '../data/puzzles.js';
import { gameState } from './GameStateManager.js';
import { audioManager } from './AudioManager.js';
import { inputManager } from './InputManager.js';

export class PuzzleSystem {
  static openSequencePuzzle(puzzleId, onSolved, onCancel) {
    const puzzle = PUZZLES[puzzleId];
    if (!puzzle) return;

    const overlay = document.getElementById('ui-overlay');
    if (!overlay) return;

    inputManager.setBlocked(true);
    let entered = [];
    const options = [...puzzle.targetOrder].sort(() => Math.random() - 0.5);
    // Ensure shuffled order isn't trivially identical if avoidable, still deterministic-friendly
    if (options.join() === puzzle.targetOrder.join() && options.length > 1) {
      [options[0], options[1]] = [options[1], options[0]];
    }

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';

    const render = (statusMsg = puzzle.hint, isError = false) => {
      modal.innerHTML = `
        <div class="beacon-panel modal-card narrow interactive" role="dialog" aria-label="${puzzle.title}" style="text-align:center;">
          <div style="font-size:11px;color:var(--cyan-memory);letter-spacing:0.14em;">MEMORY MECHANISM</div>
          <h2 class="beacon-title" style="margin:4px 0 8px;font-size:22px;">${puzzle.title}</h2>
          <p style="font-family:var(--font-body);font-size:18px;color:var(--text-main);margin:0 0 12px;">${puzzle.objective}</p>
          <div style="min-height:24px;font-size:13px;color:${isError ? 'var(--danger)' : 'var(--brass)'};margin-bottom:14px;">
            ${statusMsg}
          </div>
          <div style="display:flex;justify-content:center;gap:8px;margin-bottom:16px;">
            ${puzzle.targetOrder.map((_, idx) => `
              <div style="min-width:74px;padding:6px 8px;border:1px solid var(--brass);border-radius:4px;background:rgba(9,17,26,0.9);font-family:var(--font-display);font-size:12px;color:${entered[idx] ? 'var(--cyan-memory)' : 'var(--text-muted)'};">
                ${entered[idx] || `Slot ${idx + 1}`}
              </div>
            `).join('')}
          </div>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-bottom:16px;">
            ${options.map((token) => `
              <button class="beacon-btn primary" data-token="${token}" ${entered.includes(token) ? 'disabled' : ''}>
                ${token}
              </button>
            `).join('')}
          </div>
          <div style="display:flex;justify-content:center;gap:10px;">
            <button class="beacon-btn" data-action="reset" style="font-size:12px;padding:7px 14px;">Reset</button>
            <button class="beacon-btn" data-action="cancel" style="font-size:12px;padding:7px 14px;">Step Back</button>
          </div>
        </div>
      `;

      modal.querySelectorAll('button[data-token]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const token = btn.dataset.token;
          const nextIdx = entered.length;
          if (token === puzzle.targetOrder[nextIdx]) {
            entered.push(token);
            audioManager.playMemoryScan();
            if (entered.length === puzzle.targetOrder.length) {
              audioManager.playReconstruct();
              gameState.solvePuzzle(puzzleId);
              modal.remove();
              inputManager.setBlocked(false);
              onSolved?.();
            } else {
              render(`Resonance aligned (${entered.length}/${puzzle.targetOrder.length})`, false);
            }
          } else {
            entered = [];
            audioManager.playPuzzleFail();
            render('That sequence did not resonate. Try again from the first sign.', true);
          }
        });
      });

      modal.querySelector('[data-action="reset"]')?.addEventListener('click', () => {
        audioManager.playUiClick();
        entered = [];
        render(puzzle.hint, false);
      });

      modal.querySelector('[data-action="cancel"]')?.addEventListener('click', () => {
        audioManager.playUiClick();
        modal.remove();
        inputManager.setBlocked(false);
        onCancel?.();
      });
    };

    render();
    overlay.appendChild(modal);
  }
}
