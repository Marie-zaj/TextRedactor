
const toolbar = document.getElementById('toolbar');
const editor = document.getElementById('editor');

const textColor = document.getElementById('textColor');
const fontSize = document.getElementById('fontSize');
const fontFamily = document.getElementById('fontFamily');

let savedRange = null;

// Сохраняем выделение текста
function saveSelection() {
    const selection = window.getSelection();

    if (
        selection.rangeCount > 0 &&
        editor.contains(selection.anchorNode)
    ) {
        savedRange = selection.getRangeAt(0).cloneRange();
    }
}

// Восстанавливаем выделение
function restoreSelection() {
    editor.focus();

    if (savedRange) {
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(savedRange);
    }
}

// Следим за выделением
document.addEventListener('selectionchange', saveSelection);

// Не даём кнопкам сбрасывать выделение
toolbar.addEventListener('mousedown', function(event) {
    if (event.target.closest('button')) {
        event.preventDefault();
    }
});

// Делегирование событий для кнопок
toolbar.addEventListener('click', function(event) {
    const button = event.target.closest('button[data-command]');

    if (!button) return;

    const command = button.dataset.command;

    restoreSelection();

    if (command === 'case') {
        changeCase();
        return;
    }

    document.execCommand(command, false, null);

    button.classList.toggle(
        'active',
        document.queryCommandState(command)
    );

    saveSelection();
});

// Изменение регистра
function changeCase() {
    restoreSelection();

    const selection = window.getSelection();

    let range;

    if (selection.rangeCount && !selection.isCollapsed) {
        range = selection.getRangeAt(0);
    } else {
        range = document.createRange();
        range.selectNodeContents(editor);
    }

    const fragment = range.extractContents();

    const walker = document.createTreeWalker(
        fragment,
        NodeFilter.SHOW_TEXT
    );

    const textNodes = [];

    while (walker.nextNode()) {
        textNodes.push(walker.currentNode);
    }

    textNodes.forEach(function(node) {
        const text = node.textContent;

        const upper = text.toUpperCase();
        const lower = text.toLowerCase();

        node.textContent = text === upper
            ? lower
            : upper;
    });

    range.insertNode(fragment);

    selection.removeAllRanges();

    const newRange = document.createRange();
    newRange.selectNodeContents(editor);
    newRange.collapse(false);

    selection.addRange(newRange);

    savedRange = newRange.cloneRange();
}

// Универсальная функция форматирования
function applyStyle(property, value) {
    restoreSelection();

    const selection = window.getSelection();

    if (!selection.rangeCount || selection.isCollapsed) {
        editor.style[property] = value;
        return;
    }

    const range = selection.getRangeAt(0);
    const span = document.createElement('span');

    span.style[property] = value;

    const fragment = range.extractContents();

    span.appendChild(fragment);
    range.insertNode(span);

    // Снова выделяем изменённый текст
    selection.removeAllRanges();

    const newRange = document.createRange();
    newRange.selectNodeContents(span);

    selection.addRange(newRange);

    savedRange = newRange.cloneRange();
}

// Изменение цвета
textColor.addEventListener('input', function() {
    applyStyle('color', textColor.value);
});

// Изменение размера
fontSize.addEventListener('change', function() {
    applyStyle('fontSize', fontSize.value + 'px');
});

// Изменение шрифта
fontFamily.addEventListener('change', function() {
    applyStyle('fontFamily', fontFamily.value);
});
