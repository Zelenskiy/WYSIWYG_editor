// Глобальні змінні
const editor = document.getElementById('editor');
const sourceCode = document.getElementById('sourceCode');
let isSourceMode = false;
let savedSelection;
let currentCell = null;
let currentRow = null;
let currentTable = null;

// Змінні для виділення комірок
let selectedCells = [];
let isSelecting = false;
let selectionStartCell = null;

// Змінні для зміни розміру
let isResizing = false;
let resizeType = null; // 'column' або 'row'
let resizeElement = null;
let resizeStartPos = 0;
let resizeStartSize = 0;

// Основні команди редагування
function execCmd(command, value = null) {
    editor.focus();
    document.execCommand(command, false, value);
    updateToolbar();
}

function updateToolbar() {
    const buttons = document.querySelectorAll('.toolbar-btn');
    buttons.forEach(btn => {
        const command = btn.getAttribute('onclick');
        if (command && command.includes('execCmd')) {
            const match = command.match(/'([^']+)'/);
            if (match) {
                const cmdName = match[1];
                if (document.queryCommandState(cmdName)) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            }
        }
    });
}

// Збереження та відновлення виділення
function saveSelection() {
    const sel = window.getSelection();
    if (sel.getRangeAt && sel.rangeCount) {
        savedSelection = sel.getRangeAt(0);
    }
}

function restoreSelection() {
    const sel = window.getSelection();
    if (savedSelection) {
        sel.removeAllRanges();
        sel.addRange(savedSelection);
    }
}

// Робота з посиланнями
function showLinkModal() {
    saveSelection();
    const linkModal = document.getElementById('linkModal');
    const sel = window.getSelection();
    const selectedText = sel.toString();
    
    document.getElementById('linkText').value = selectedText;
    document.getElementById('linkUrl').value = '';
    document.getElementById('linkNewWindow').checked = false;
    
    linkModal.classList.add('active');
}

function closeLinkModal() {
    document.getElementById('linkModal').classList.remove('active');
}

function insertLink() {
    const url = document.getElementById('linkUrl').value;
    const text = document.getElementById('linkText').value;
    const newWindow = document.getElementById('linkNewWindow').checked;
    
    if (!url) {
        alert('Будь ласка, введіть URL адресу');
        return;
    }
    
    restoreSelection();
    
    const link = document.createElement('a');
    link.href = url;
    link.textContent = text || url;
    if (newWindow) {
        link.target = '_blank';
    }
    
    if (savedSelection) {
        savedSelection.deleteContents();
        savedSelection.insertNode(link);
    }
    
    closeLinkModal();
}

// Робота з таблицями - створення
function showTableModal() {
    saveSelection();
    document.getElementById('tableModal').classList.add('active');
}

function closeTableModal() {
    document.getElementById('tableModal').classList.remove('active');
}

function insertTable() {
    const rows = parseInt(document.getElementById('tableRows').value);
    const cols = parseInt(document.getElementById('tableCols').value);
    const hasHeader = document.getElementById('tableHeader').checked;
    
    if (rows < 1 || cols < 1) {
        alert('Некоректні значення');
        return;
    }
    
    let tableHTML = '<table><tbody>';
    
    for (let i = 0; i < rows; i++) {
        tableHTML += '<tr>';
        for (let j = 0; j < cols; j++) {
            if (i === 0 && hasHeader) {
                tableHTML += '<th>Заголовок ' + (j + 1) + '</th>';
            } else {
                tableHTML += '<td>Комірка ' + (i + 1) + '-' + (j + 1) + '</td>';
            }
        }
        tableHTML += '</tr>';
    }
    
    tableHTML += '</tbody></table>';
    
    restoreSelection();
    execCmd('insertHTML', tableHTML);
    closeTableModal();
    
    // Додаємо resizer'и до нової таблиці
    setTimeout(() => {
        addResizersToTables();
    }, 100);
}

// Додавання resizer'ів до таблиць
function addResizersToTables() {
    const tables = editor.querySelectorAll('table');
    tables.forEach(table => {
        const cells = table.querySelectorAll('td, th');
        cells.forEach(cell => {
            // Видаляємо старі resizer'и
            const oldResizers = cell.querySelectorAll('.column-resizer, .row-resizer');
            oldResizers.forEach(r => r.remove());
            
            // Додаємо resizer для колонки
            const colResizer = document.createElement('div');
            colResizer.className = 'column-resizer';
            colResizer.addEventListener('mousedown', startColumnResize);
            cell.appendChild(colResizer);
            
            // Додаємо resizer для рядка
            const rowResizer = document.createElement('div');
            rowResizer.className = 'row-resizer';
            rowResizer.addEventListener('mousedown', startRowResize);
            cell.appendChild(rowResizer);
        });
    });
}

// Початок зміни ширини колонки
function startColumnResize(e) {
    e.preventDefault();
    e.stopPropagation();
    
    isResizing = true;
    resizeType = 'column';
    resizeElement = e.target.parentElement;
    resizeStartPos = e.pageX;
    resizeStartSize = resizeElement.offsetWidth;
    
    e.target.classList.add('resizing');
    document.body.style.cursor = 'col-resize';
}

// Початок зміни висоти рядка
function startRowResize(e) {
    e.preventDefault();
    e.stopPropagation();
    
    isResizing = true;
    resizeType = 'row';
    resizeElement = e.target.parentElement.parentElement; // tr
    resizeStartPos = e.pageY;
    resizeStartSize = resizeElement.offsetHeight;
    
    e.target.classList.add('resizing');
    document.body.style.cursor = 'row-resize';
}

// Виділення комірок
function clearCellSelection() {
    selectedCells.forEach(cell => cell.classList.remove('selected'));
    selectedCells = [];
    updateSelectionInfo();
}

function selectCell(cell, addToSelection = false) {
    if (!addToSelection) {
        clearCellSelection();
    }
    
    if (!selectedCells.includes(cell)) {
        cell.classList.add('selected');
        selectedCells.push(cell);
    }
    
    updateSelectionInfo();
}

function selectRow(row) {
    clearCellSelection();
    const cells = row.querySelectorAll('td, th');
    cells.forEach(cell => {
        cell.classList.add('selected');
        selectedCells.push(cell);
    });
    updateSelectionInfo();
}

function selectTable(table) {
    clearCellSelection();
    const cells = table.querySelectorAll('td, th');
    cells.forEach(cell => {
        cell.classList.add('selected');
        selectedCells.push(cell);
    });
    updateSelectionInfo();
}

function updateSelectionInfo() {
    const info = document.querySelector('.selection-info') || createSelectionInfo();
    
    if (selectedCells.length > 0) {
        info.textContent = `Виділено комірок: ${selectedCells.length}`;
        info.classList.add('active');
    } else {
        info.classList.remove('active');
    }
}

function createSelectionInfo() {
    const info = document.createElement('div');
    info.className = 'selection-info';
    document.body.appendChild(info);
    return info;
}

// Контекстне меню для таблиць
function showTableContextMenu(e, cell) {
    e.preventDefault();
    
    currentCell = cell;
    currentRow = cell.parentElement;
    currentTable = cell.closest('table');
    
    // Якщо комірка не виділена, виділяємо тільки її
    if (!selectedCells.includes(cell)) {
        selectCell(cell);
    }
    
    const contextMenu = document.getElementById('tableContextMenu');
    contextMenu.style.left = e.pageX + 'px';
    contextMenu.style.top = e.pageY + 'px';
    contextMenu.classList.add('active');
}

function hideTableContextMenu() {
    document.getElementById('tableContextMenu').classList.remove('active');
}

// Операції з рядками
function insertRowAbove() {
    if (!currentRow) return;
    
    const newRow = currentRow.cloneNode(true);
    Array.from(newRow.cells).forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('selected');
    });
    
    currentRow.parentNode.insertBefore(newRow, currentRow);
    hideTableContextMenu();
    addResizersToTables();
}

function insertRowBelow() {
    if (!currentRow) return;
    
    const newRow = currentRow.cloneNode(true);
    Array.from(newRow.cells).forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('selected');
    });
    
    currentRow.parentNode.insertBefore(newRow, currentRow.nextSibling);
    hideTableContextMenu();
    addResizersToTables();
}

function deleteRow() {
    if (!currentRow) return;
    
    const table = currentRow.closest('table');
    if (table.rows.length > 1) {
        currentRow.remove();
        clearCellSelection();
    } else {
        alert('Не можна видалити останній рядок таблиці');
    }
    
    hideTableContextMenu();
}

// Операції з колонками
function insertColumnLeft() {
    if (!currentCell) return;
    
    const cellIndex = currentCell.cellIndex;
    const rows = currentTable.rows;
    
    for (let i = 0; i < rows.length; i++) {
        const newCell = rows[i].cells[cellIndex].cloneNode(false);
        newCell.textContent = '';
        rows[i].insertBefore(newCell, rows[i].cells[cellIndex]);
    }
    
    hideTableContextMenu();
    addResizersToTables();
}

function insertColumnRight() {
    if (!currentCell) return;
    
    const cellIndex = currentCell.cellIndex;
    const rows = currentTable.rows;
    
    for (let i = 0; i < rows.length; i++) {
        const newCell = rows[i].cells[cellIndex].cloneNode(false);
        newCell.textContent = '';
        
        if (cellIndex + 1 < rows[i].cells.length) {
            rows[i].insertBefore(newCell, rows[i].cells[cellIndex + 1]);
        } else {
            rows[i].appendChild(newCell);
        }
    }
    
    hideTableContextMenu();
    addResizersToTables();
}

function deleteColumn() {
    if (!currentCell) return;
    
    const cellIndex = currentCell.cellIndex;
    const rows = currentTable.rows;
    
    if (rows[0].cells.length > 1) {
        for (let i = 0; i < rows.length; i++) {
            rows[i].deleteCell(cellIndex);
        }
        clearCellSelection();
    } else {
        alert('Не можна видалити останню колонку таблиці');
    }
    
    hideTableContextMenu();
}

function deleteTable() {
    if (!currentTable) return;
    
    if (confirm('Ви впевнені, що хочете видалити таблицю?')) {
        currentTable.remove();
        clearCellSelection();
    }
    
    hideTableContextMenu();
}

// Властивості комірки (застосовується до всіх виділених)
function showCellPropertiesModal() {
    if (selectedCells.length === 0) return;
    
    const firstCell = selectedCells[0];
    const computedStyle = window.getComputedStyle(firstCell);
    
    document.getElementById('cellBgColor').value = rgbToHex(computedStyle.backgroundColor) || '#ffffff';
    document.getElementById('cellBorderWidth').value = parseInt(computedStyle.borderWidth) || 1;
    document.getElementById('cellBorderColor').value = rgbToHex(computedStyle.borderColor) || '#dee2e6';
    document.getElementById('cellBorderStyle').value = computedStyle.borderStyle || 'solid';
    document.getElementById('cellPadding').value = parseInt(computedStyle.padding) || 8;
    
    document.getElementById('cellPropertiesModal').classList.add('active');
    hideTableContextMenu();
}

function closeCellPropertiesModal() {
    document.getElementById('cellPropertiesModal').classList.remove('active');
}

function applyCellProperties() {
    if (selectedCells.length === 0) return;
    
    const bgColor = document.getElementById('cellBgColor').value;
    const borderWidth = document.getElementById('cellBorderWidth').value;
    const borderColor = document.getElementById('cellBorderColor').value;
    const borderStyle = document.getElementById('cellBorderStyle').value;
    const padding = document.getElementById('cellPadding').value;
    
    selectedCells.forEach(cell => {
        cell.style.backgroundColor = bgColor;
        cell.style.border = `${borderWidth}px ${borderStyle} ${borderColor}`;
        cell.style.padding = `${padding}px`;
    });
    
    closeCellPropertiesModal();
}

// Властивості рядка
function showRowPropertiesModal() {
    if (!currentRow) return;
    
    const computedStyle = window.getComputedStyle(currentRow);
    
    document.getElementById('rowBgColor').value = rgbToHex(computedStyle.backgroundColor) || '#ffffff';
    document.getElementById('rowHeight').value = currentRow.style.height ? parseInt(currentRow.style.height) : '';
    
    document.getElementById('rowPropertiesModal').classList.add('active');
    hideTableContextMenu();
}

function closeRowPropertiesModal() {
    document.getElementById('rowPropertiesModal').classList.remove('active');
}

function applyRowProperties() {
    if (!currentRow) return;
    
    const bgColor = document.getElementById('rowBgColor').value;
    const height = document.getElementById('rowHeight').value;
    
    currentRow.style.backgroundColor = bgColor;
    
    if (height) {
        currentRow.style.height = height + 'px';
    } else {
        currentRow.style.height = '';
    }
    
    closeRowPropertiesModal();
}

// Властивості таблиці
function showTablePropertiesModal() {
    if (!currentTable) return;
    
    const computedStyle = window.getComputedStyle(currentTable);
    
    document.getElementById('tableWidth').value = currentTable.style.width ? parseInt(currentTable.style.width) : 100;
    document.getElementById('tableBgColor').value = rgbToHex(computedStyle.backgroundColor) || '#ffffff';
    
    const firstCell = currentTable.querySelector('td, th');
    if (firstCell) {
        const cellStyle = window.getComputedStyle(firstCell);
        document.getElementById('tableBorderWidth').value = parseInt(cellStyle.borderWidth) || 1;
        document.getElementById('tableBorderColor').value = rgbToHex(cellStyle.borderColor) || '#dee2e6';
        document.getElementById('tableBorderStyle').value = cellStyle.borderStyle || 'solid';
        document.getElementById('tableCellPadding').value = parseInt(cellStyle.padding) || 8;
    }
    
    document.getElementById('tablePropertiesModal').classList.add('active');
    hideTableContextMenu();
}

function closeTablePropertiesModal() {
    document.getElementById('tablePropertiesModal').classList.remove('active');
}

function applyTableProperties() {
    if (!currentTable) return;
    
    const width = document.getElementById('tableWidth').value;
    const bgColor = document.getElementById('tableBgColor').value;
    const borderWidth = document.getElementById('tableBorderWidth').value;
    const borderColor = document.getElementById('tableBorderColor').value;
    const borderStyle = document.getElementById('tableBorderStyle').value;
    const cellPadding = document.getElementById('tableCellPadding').value;
    
    currentTable.style.width = width + '%';
    currentTable.style.backgroundColor = bgColor;
    
    const cells = currentTable.querySelectorAll('td, th');
    cells.forEach(cell => {
        cell.style.border = `${borderWidth}px ${borderStyle} ${borderColor}`;
        cell.style.padding = `${cellPadding}px`;
    });
    
    closeTablePropertiesModal();
}

// Конвертація RGB в HEX
function rgbToHex(rgb) {
    if (!rgb || rgb === 'transparent' || rgb === 'rgba(0, 0, 0, 0)') return '#ffffff';
    
    const match = rgb.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!match) return '#ffffff';
    
    const r = parseInt(match[1]);
    const g = parseInt(match[2]);
    const b = parseInt(match[3]);
    
    return '#' + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

// Перемикання режиму перегляду коду
function toggleSource() {
    isSourceMode = !isSourceMode;
    
    if (isSourceMode) {
        sourceCode.value = editor.innerHTML;
        editor.style.display = 'none';
        sourceCode.classList.add('active');
    } else {
        editor.innerHTML = sourceCode.value;
        sourceCode.classList.remove('active');
        editor.style.display = 'block';
        addResizersToTables();
    }
}

// Event listeners
editor.addEventListener('mouseup', updateToolbar);
editor.addEventListener('keyup', updateToolbar);

// Обробка кліків на комірках таблиці
editor.addEventListener('click', function(e) {
    const cell = e.target.closest('td, th');
    
    if (cell) {
        // Перевіряємо чи натиснуто Ctrl/Cmd
        if (e.ctrlKey || e.metaKey) {
            // Додаємо до виділення
            if (selectedCells.includes(cell)) {
                cell.classList.remove('selected');
                selectedCells = selectedCells.filter(c => c !== cell);
            } else {
                selectCell(cell, true);
            }
        } else {
            // Звичайне виділення однієї комірки
            selectCell(cell, false);
        }
        e.preventDefault();
    } else if (!e.target.closest('.context-menu')) {
        // Клік поза таблицею - знімаємо виділення
        clearCellSelection();
    }
});

// Подвійний клік для виділення рядка
editor.addEventListener('dblclick', function(e) {
    const cell = e.target.closest('td, th');
    
    if (cell && (e.ctrlKey || e.metaKey)) {
        const row = cell.parentElement;
        selectRow(row);
        e.preventDefault();
    }
});

// Потрійний клік для виділення таблиці
let clickCount = 0;
let clickTimer = null;
editor.addEventListener('click', function(e) {
    const cell = e.target.closest('td, th');
    
    if (cell && (e.ctrlKey || e.metaKey)) {
        clickCount++;
        
        if (clickCount === 3) {
            const table = cell.closest('table');
            selectTable(table);
            clickCount = 0;
            clearTimeout(clickTimer);
            e.preventDefault();
        } else {
            clearTimeout(clickTimer);
            clickTimer = setTimeout(() => {
                clickCount = 0;
            }, 500);
        }
    }
});

// Контекстне меню
editor.addEventListener('contextmenu', function(e) {
    const cell = e.target.closest('td, th');
    if (cell) {
        showTableContextMenu(e, cell);
    }
});

// Закриття модальних вікон та контекстного меню
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        closeLinkModal();
        closeTableModal();
        closeCellPropertiesModal();
        closeRowPropertiesModal();
        closeTablePropertiesModal();
    }
    
    if (!e.target.closest('#tableContextMenu') && !e.target.closest('td') && !e.target.closest('th')) {
        hideTableContextMenu();
    }
});

// Зміна розміру - рух миші
document.addEventListener('mousemove', function(e) {
    if (!isResizing) return;
    
    if (resizeType === 'column') {
        const diff = e.pageX - resizeStartPos;
        const newWidth = Math.max(50, resizeStartSize + diff);
        resizeElement.style.width = newWidth + 'px';
    } else if (resizeType === 'row') {
        const diff = e.pageY - resizeStartPos;
        const newHeight = Math.max(20, resizeStartSize + diff);
        resizeElement.style.height = newHeight + 'px';
    }
});

// Зміна розміру - відпускання миші
document.addEventListener('mouseup', function(e) {
    if (isResizing) {
        isResizing = false;
        resizeType = null;
        resizeElement = null;
        document.body.style.cursor = '';
        
        const resizers = document.querySelectorAll('.column-resizer.resizing, .row-resizer.resizing');
        resizers.forEach(r => r.classList.remove('resizing'));
    }
});

// Вставка тексту при paste
editor.addEventListener('paste', function(e) {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
});

// Клавіатурні скорочення
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + A для виділення всієї таблиці, якщо курсор в таблиці
    if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        const sel = window.getSelection();
        if (sel.rangeCount > 0) {
            const range = sel.getRangeAt(0);
            const container = range.commonAncestorContainer;
            const cell = container.nodeType === 3 ? container.parentElement.closest('td, th') : container.closest('td, th');
            
            if (cell) {
                e.preventDefault();
                const table = cell.closest('table');
                selectTable(table);
            }
        }
    }
    
    // Escape для зняття виділення
    if (e.key === 'Escape') {
        clearCellSelection();
        hideTableContextMenu();
    }
});

// Ініціалізація при завантаженні
document.addEventListener('DOMContentLoaded', function() {
    addResizersToTables();
});

// Додаємо resizer'и після вставки контенту
const observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
        if (mutation.addedNodes.length > 0) {
            mutation.addedNodes.forEach(function(node) {
                if (node.nodeType === 1) { // Element node
                    if (node.tagName === 'TABLE') {
                        setTimeout(() => addResizersToTables(), 50);
                    } else if (node.querySelector && node.querySelector('table')) {
                        setTimeout(() => addResizersToTables(), 50);
                    }
                }
            });
        }
    });
});

observer.observe(editor, {
    childList: true,
    subtree: true
});
