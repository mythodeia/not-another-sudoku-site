const descriptions = {
  classic: 'Classic Sudoku with a dark 9 by 9 grid and purple number keys',
  fog: 'Fog mode with a pool of revealed squares surrounded by hidden cells',
  coop: 'A co-op board with moves from both players highlighted in different colors'
};

const switcher = document.querySelector('.switcher');
const preview = document.querySelector('#preview');
switcher.hidden = false;
for (const button of switcher.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    const mode = button.dataset.mode;
    preview.src = 'assets/' + mode + '.webp';
    preview.alt = descriptions[mode];
    for (const option of switcher.querySelectorAll('button')) {
      option.setAttribute('aria-pressed', String(option === button));
    }
  });
}

const givens = [
  1, 0, 0, 4,
  0, 4, 0, 2,
  2, 0, 4, 0,
  4, 0, 0, 1
];
const board = document.querySelector('#board');
const feedback = document.querySelector('#feedback');

function boxAt(index) {
  return Math.floor(index / 8) * 2 + Math.floor(index % 4 / 2);
}

function checkBoard() {
  const values = Array.from(board.children, (cell, i) => givens[i] || Number(cell.value));
  let hasConflict = false;
  for (const [i, cell] of Array.from(board.children).entries()) {
    if (givens[i]) continue;
    const duplicate = values[i] !== 0 && values.some((value, j) =>
      i !== j && value === values[i] && (
        Math.floor(i / 4) === Math.floor(j / 4) ||
        i % 4 === j % 4 || boxAt(i) === boxAt(j)
      )
    );
    cell.setAttribute('aria-invalid', String(duplicate));
    hasConflict ||= duplicate;
  }
  const remaining = values.filter(value => !value).length;
  if (hasConflict) feedback.textContent = 'Check the repeated numbers.';
  else if (remaining === 0) feedback.textContent = 'Mini solved. Nicely played!';
  else feedback.textContent = remaining === 1 ? '1 square left' : remaining + ' squares left';
}

for (const [i, given] of givens.entries()) {
  const cell = document.createElement(given ? 'span' : 'input');
  const position = 'Row ' + (Math.floor(i / 4) + 1) + ', column ' + (i % 4 + 1);
  cell.className = 'cell';
  if (given) {
    cell.textContent = given;
    cell.setAttribute('role', 'img');
    cell.setAttribute('aria-label', position + ', given ' + given);
  } else {
    cell.type = 'text';
    cell.inputMode = 'numeric';
    cell.autocomplete = 'off';
    cell.setAttribute('aria-label', position + ', enter 1 to 4');
    cell.addEventListener('focus', () => cell.select());
    cell.addEventListener('input', () => {
      cell.value = cell.value.replace(/[^1-4]/g, '').slice(-1);
      checkBoard();
    });
  }
  board.append(cell);
}
document.querySelector('#game').hidden = false;

document.querySelector('#reset').addEventListener('click', () => {
  for (const cell of board.querySelectorAll('input')) {
    cell.value = '';
    cell.removeAttribute('aria-invalid');
  }
  feedback.textContent = 'Puzzle reset. Ready to play.';
  board.querySelector('input').focus();
});
