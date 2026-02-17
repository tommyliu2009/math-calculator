let currentExpression = '';
let currentResult = '0';
let history = JSON.parse(localStorage.getItem('calcHistory')) || [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateDisplay();
    renderHistory();
});

// Keyboard support
document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
    if (e.key === '.') appendNumber('.');
    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') appendOperator(e.key);
    if (e.key === 'Enter' || e.key === '=') calculate();
    if (e.key === 'Escape') clearAll();
    if (e.key === 'Backspace') deleteLast();
});

function appendNumber(num) {
    if (currentExpression === '0' && num !== '.') {
        currentExpression = num;
    } else {
        currentExpression += num;
    }
    updateDisplay();
}

function appendOperator(op) {
    const lastChar = currentExpression.slice(-1);
    if (['+', '-', '*', '/', '%'].includes(lastChar)) {
        currentExpression = currentExpression.slice(0, -1) + op;
    } else if (currentExpression !== '') {
        currentExpression += op;
    }
    updateDisplay();
}

function deleteLast() {
    currentExpression = currentExpression.slice(0, -1);
    if (currentExpression === '') {
        currentExpression = '0';
        currentResult = '0';
    }
    updateDisplay();
}

function clearAll() {
    currentExpression = '';
    currentResult = '0';
    updateDisplay();
}

function calculate() {
    if (currentExpression === '') return;

    try {
        // Replace display operators with JS operators
        let expression = currentExpression
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/−/g, '-');

        // Evaluate safely
        const result = Function('"use strict"; return (' + expression + ')')();

        if (!isFinite(result)) {
            currentResult = 'Error';
        } else {
            currentResult = String(Math.round(result * 100000000) / 100000000);

            // Add to history
            addToHistory(currentExpression, currentResult);

            // Set expression to result for continued calculation
            currentExpression = currentResult;
        }
    } catch (error) {
        currentResult = 'Error';
    }

    updateDisplay();
}

function updateDisplay() {
    document.getElementById('expression').textContent = currentExpression || '';
    document.getElementById('result').textContent = currentResult;
}

function addToHistory(expr, result) {
    const item = {
        expression: expr,
        result: result,
        timestamp: new Date().toLocaleString('zh-TW')
    };

    history.unshift(item);

    // Keep only last 20 items
    if (history.length > 20) {
        history = history.slice(0, 20);
    }

    localStorage.setItem('calcHistory', JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    const historyList = document.getElementById('history-list');

    if (history.length === 0) {
        historyList.innerHTML = '<div class="empty-history">尚無計算歷史</div>';
        return;
    }

    historyList.innerHTML = history.map((item, index) => `
    <div class="history-item" onclick="loadFromHistory(${index})">
      <div class="history-expression">${item.expression}</div>
      <div class="history-result">= ${item.result}</div>
    </div>
  `).join('');
}

function loadFromHistory(index) {
    const item = history[index];
    currentExpression = item.result;
    currentResult = item.result;
    updateDisplay();
}

function clearHistory() {
    if (confirm('確定要清除所有計算歷史嗎？')) {
        history = [];
        localStorage.removeItem('calcHistory');
        renderHistory();
    }
}
