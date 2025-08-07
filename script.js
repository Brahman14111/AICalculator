// Global Variablesha
let currentMode = 'normal';  //iska mtlb hai konsa mode active hai (normal, scientific, ai)

let currentExpression = '';  //ab tak ka expression jo user ne type kiya hai

let currentResult = '0'; // current result jo calculation ke baad show hoga

let history = []; // calculation history

let lastResult = 0;  // last calculated result for memory functions

// DOM Elements
const expressionDisplay = document.getElementById('expression');
const resultDisplay = document.getElementById('result');
const currentModeDisplay = document.getElementById('current-mode');
const historyPanel = document.getElementById('history-panel');
const historyList = document.getElementById('history-list');
// Yeh elements web page ke HTML se liye ja rahe hain jaha output dikhega ya history show hogi.

// Welcome Screen Handler
document.addEventListener('DOMContentLoaded', function() {
    const welcomeScreen = document.getElementById('welcome-screen');
    const mainCalculator = document.getElementById('main-calculator');
    
    // Show welcome screen for 4.5 seconds
    setTimeout(() => {
        welcomeScreen.classList.add('fade-out');
        
        // Hide welcome screen and show calculator after fade out
        setTimeout(() => {
            welcomeScreen.style.display = 'none';
            mainCalculator.style.display = 'block';
            mainCalculator.classList.add('fade-in');
            
            // Initialize calculator after welcome screen
            updateDisplay();
            setupModeButtons();
            setupModals();
            loadHistory();
        }, 1000);
    }, 4500);
});

// Jaise hi page load hota hai, ek welcome screen dikhti hai 4.5 seconds ke liye.fir uske baad calculator ka main interface show hota hai.


// Mode Management
function setupModeButtons() {
    const modeButtons = document.querySelectorAll('.mode-btn');
    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.mode;
            switchMode(mode);
        });
    });
}    //setupModeButtons(): Har mode button (normal, scientific, ai) pe click event lagata hai.
function switchMode(mode) {
    currentMode = mode;
    
    // Update active button
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-mode="${mode}"]`).classList.add('active');
    
    // Show/hide button grids
    document.getElementById('normal-buttons').style.display = mode === 'normal' ? 'grid' : 'none';
    document.getElementById('scientific-buttons').style.display = mode === 'scientific' ? 'grid' : 'none';
    document.getElementById('ai-buttons').style.display = mode === 'ai' ? 'grid' : 'none';
    
    // Update mode indicator
    const modeNames = {
        'normal': 'Normal Mode',
        'scientific': 'Scientific Mode',
        'ai': 'AI Calculator Mode'
    };
    currentModeDisplay.textContent = modeNames[mode];
    
    // Clear display when switching modes
    clearAll();
}
// switchMode(mode): Jo bhi mode button pe click hota hai, us mode ko active karta hai aur display update karta hai.

// Display Management
function updateDisplay() {
    expressionDisplay.textContent = currentExpression;
    resultDisplay.textContent = currentResult;
}  // updateDisplay(): Jo bhi current expression aur result hain, unhe display pe update karta hai.

function appendToDisplay(value) {
    if (currentResult !== '0' && currentExpression === '') {
        currentExpression = currentResult;
    }
    
    if (value === '*') {
        value = '×';
        currentExpression += '*';
    } else if (value === '/') {
        currentExpression += '/';
    } else {
        currentExpression += value;
    }
    
    updateDisplay();
} // appendToDisplay(value): Jo bhi value (number ya operator) user ne press ki hai, usse current expression me add karta hai aur display update karta hai.

function appendFunction(func) {
    if (currentResult !== '0' && currentExpression === '') {
        currentExpression = func + currentResult + ')';
    } else {
        currentExpression += func;
    }
    updateDisplay();
}

function clearAll() {
    currentExpression = '';
    currentResult = '0';
    updateDisplay();
} 
function clearEntry() {
   currentResult = '0';
    updateDisplay();
} // clearEntry(): Current result ko reset karta hai lekin current expression ko nahi, taaki user ne jo type kiya hai wo waisa hi rahe.

function deleteLast() {
    if (currentExpression.length > 0) {
        currentExpression = currentExpression.slice(0, -1);
        updateDisplay();
    }
} // deleteLast(): Jo bhi last character hai current expression me, usse delete karta hai aur display update karta hai.

// Basic Calculations
function calculate() {
    if (currentExpression === '') return;
    
    try {
        let expression = currentExpression;
        
        // Replace display symbols with JavaScript operators
        expression = expression.replace(/×/g, '*');
        expression = expression.replace(/÷/g, '/');
        
        // Handle scientific functions
        expression = expression.replace(/sin\(/g, 'Math.sin(');
        expression = expression.replace(/cos\(/g, 'Math.cos(');
        expression = expression.replace(/tan\(/g, 'Math.tan(');
        expression = expression.replace(/log\(/g, 'Math.log10(');
        expression = expression.replace(/ln\(/g, 'Math.log(');
        expression = expression.replace(/sqrt\(/g, 'Math.sqrt(');
        
        // Convert degrees to radians for trig functions
        if (currentMode === 'scientific') {
            expression = expression.replace(/Math\.(sin|cos|tan)\(([^)]+)\)/g, 'Math.$1($2 * Math.PI / 180)');
        }
        
        const result = eval(expression);
        
        if (isNaN(result) || !isFinite(result)) {
            throw new Error('Invalid calculation');
        }
        
        currentResult = parseFloat(result.toFixed(10)).toString();
        lastResult = parseFloat(currentResult);
        
        // Add to history
        addToHistory(currentExpression, currentResult);
        
        currentExpression = '';
        updateDisplay();
        addResultUpdateEffect();
        
    } catch (error) {
        currentResult = 'Error';
        updateDisplay();
        addErrorShakeEffect();
        setTimeout(() => {
            clearAll();
        }, 2000);
    }
}

function calculatePercentage() {
    if (currentExpression !== '') {
        try {
            const result = eval(currentExpression.replace(/×/g, '*').replace(/÷/g, '/')) / 100;
            currentResult = result.toString();
            currentExpression = '';
            updateDisplay();
        } catch (error) {
            currentResult = 'Error';
            updateDisplay();
        }
    }
}

// AI/ML Calculations
function calculateSigmoid() {
    const input = prompt('Enter value for Sigmoid function:');
    if (input !== null && !isNaN(input)) {
        const x = parseFloat(input);
        const result = 1 / (1 + Math.exp(-x));
        currentResult = result.toFixed(6);
        currentExpression = `sigmoid(${x})`;
        addToHistory(currentExpression, currentResult);
        updateDisplay();
    }
}

function calculateSoftmax() {
    const input = prompt('Enter comma-separated values for Softmax:');
    if (input !== null) {
        try {
            const values = input.split(',').map(x => parseFloat(x.trim()));
            const maxVal = Math.max(...values);
            const expValues = values.map(x => Math.exp(x - maxVal));
            const sumExp = expValues.reduce((a, b) => a + b, 0);
            const softmax = expValues.map(x => x / sumExp);
            
            currentResult = '[' + softmax.map(x => x.toFixed(4)).join(', ') + ']';
            currentExpression = `softmax([${values.join(', ')}])`;
            addToHistory(currentExpression, currentResult);
            updateDisplay();
        } catch (error) {
            alert('Invalid input format');
        }
    }
}

function calculateReLU() {
    const input = prompt('Enter value for ReLU function:');
    if (input !== null && !isNaN(input)) {
        const x = parseFloat(input);
        const result = Math.max(0, x);
        currentResult = result.toString();
        currentExpression = `ReLU(${x})`;
        addToHistory(currentExpression, currentResult);
        updateDisplay();
    }
}

function calculateTanh() {
    const input = prompt('Enter value for Tanh function:');
    if (input !== null && !isNaN(input)) {
        const x = parseFloat(input);
        const result = Math.tanh(x);
        currentResult = result.toFixed(6);
        currentExpression = `tanh(${x})`;
        addToHistory(currentExpression, currentResult);
        updateDisplay();
    }
}

function calculateMSE() {
    const predicted = prompt('Enter predicted values (comma-separated):');
    const actual = prompt('Enter actual values (comma-separated):');
    
    if (predicted !== null && actual !== null) {
        try {
            const predValues = predicted.split(',').map(x => parseFloat(x.trim()));
            const actualValues = actual.split(',').map(x => parseFloat(x.trim()));
            
            if (predValues.length !== actualValues.length) {
                alert('Arrays must have the same length');
                return;
            }
            
            const mse = predValues.reduce((sum, pred, i) => {
                return sum + Math.pow(pred - actualValues[i], 2);
            }, 0) / predValues.length;
            
            currentResult = mse.toFixed(6);
            currentExpression = `MSE([${predValues.join(',')}], [${actualValues.join(',')}])`;
            addToHistory(currentExpression, currentResult);
            updateDisplay();
        } catch (error) {
            alert('Invalid input format');
        }
    }
}

function calculateCrossEntropy() {
    const predicted = prompt('Enter predicted probabilities (comma-separated):');
    const actual = prompt('Enter actual labels (comma-separated, 0 or 1):');
    
    if (predicted !== null && actual !== null) {
        try {
            const predValues = predicted.split(',').map(x => parseFloat(x.trim()));
            const actualValues = actual.split(',').map(x => parseFloat(x.trim()));
            
            if (predValues.length !== actualValues.length) {
                alert('Arrays must have the same length');
                return;
            }
            
            const crossEntropy = -actualValues.reduce((sum, actual, i) => {
                const pred = Math.max(1e-15, Math.min(1 - 1e-15, predValues[i])); // Clip to avoid log(0)
                return sum + actual * Math.log(pred) + (1 - actual) * Math.log(1 - pred);
            }, 0) / actualValues.length;
            
            currentResult = crossEntropy.toFixed(6);
            currentExpression = `CrossEntropy([${predValues.join(',')}], [${actualValues.join(',')}])`;
            addToHistory(currentExpression, currentResult);
            updateDisplay();
        } catch (error) {
            alert('Invalid input format');
        }
    }
}

function normalizeVector() {
    const input = prompt('Enter comma-separated values to normalize:');
    if (input !== null) {
        try {
            const values = input.split(',').map(x => parseFloat(x.trim()));
            const magnitude = Math.sqrt(values.reduce((sum, x) => sum + x * x, 0));
            const normalized = values.map(x => x / magnitude);
            
            currentResult = '[' + normalized.map(x => x.toFixed(4)).join(', ') + ']';
            currentExpression = `normalize([${values.join(', ')}])`;
            addToHistory(currentExpression, currentResult);
            updateDisplay();
        } catch (error) {
            alert('Invalid input format');
        }
    }
}

function calculateMean() {
    const input = prompt('Enter comma-separated values:');
    if (input !== null) {
        try {
            const values = input.split(',').map(x => parseFloat(x.trim()));
            const mean = values.reduce((sum, x) => sum + x, 0) / values.length;
            
            currentResult = mean.toFixed(6);
            currentExpression = `mean([${values.join(', ')}])`;
            addToHistory(currentExpression, currentResult);
            updateDisplay();
        } catch (error) {
            alert('Invalid input format');
        }
    }
}

function calculateStdDev() {
    const input = prompt('Enter comma-separated values:');
    if (input !== null) {
        try {
            const values = input.split(',').map(x => parseFloat(x.trim()));
            const mean = values.reduce((sum, x) => sum + x, 0) / values.length;
            const variance = values.reduce((sum, x) => sum + Math.pow(x - mean, 2), 0) / values.length;
            const stdDev = Math.sqrt(variance);
            
            currentResult = stdDev.toFixed(6);
            currentExpression = `stddev([${values.join(', ')}])`;
            addToHistory(currentExpression, currentResult);
            updateDisplay();
        } catch (error) {
            alert('Invalid input format');
        }
    }
} // yeh functions different mathematical operations perform karne ke liye use ho rahi hai.jase sigmoid, softmax, ReLU, tanh, MSE, cross-entropy, vector normalization, mean aur standard deviation.

// Matrix Operations
function showMatrixInput() {
    document.getElementById('matrix-modal').style.display = 'block';
}

function showVectorInput() {
    document.getElementById('vector-modal').style.display = 'block';
}

function multiplyMatrices() {
    const matrixAInput = document.getElementById('matrix-a').value;
    const matrixBInput = document.getElementById('matrix-b').value;
    
    try {
        const matrixA = parseMatrix(matrixAInput);
        const matrixB = parseMatrix(matrixBInput);
        
        if (matrixA[0].length !== matrixB.length) {
            alert('Matrix dimensions incompatible for multiplication');
            return;
        }
        
        const result = [];
        for (let i = 0; i < matrixA.length; i++) {
            result[i] = [];
            for (let j = 0; j < matrixB[0].length; j++) {
                let sum = 0;
                for (let k = 0; k < matrixB.length; k++) {
                    sum += matrixA[i][k] * matrixB[k][j];
                }
                result[i][j] = sum;
            }
        }
        
        currentResult = formatMatrix(result);
        currentExpression = 'Matrix A × Matrix B';
        addToHistory(currentExpression, currentResult);
        updateDisplay();
        document.getElementById('matrix-modal').style.display = 'none';
        
    } catch (error) {
        alert('Invalid matrix format');
    }
}

function transposeMatrix() {
    const matrixAInput = document.getElementById('matrix-a').value;
    
    try {
        const matrixA = parseMatrix(matrixAInput);
        const result = [];
        
        for (let i = 0; i < matrixA[0].length; i++) {
            result[i] = [];
            for (let j = 0; j < matrixA.length; j++) {
                result[i][j] = matrixA[j][i];
            }
        }
        
        currentResult = formatMatrix(result);
        currentExpression = 'Transpose(Matrix A)';
        addToHistory(currentExpression, currentResult);
        updateDisplay();
        document.getElementById('matrix-modal').style.display = 'none';
        
    } catch (error) {
        alert('Invalid matrix format');
    }
}

function determinantMatrix() {
    const matrixAInput = document.getElementById('matrix-a').value;
    
    try {
        const matrixA = parseMatrix(matrixAInput);
        
        if (matrixA.length !== matrixA[0].length) {
            alert('Matrix must be square for determinant calculation');
            return;
        }
        
        const det = calculateDeterminant(matrixA);
        
        currentResult = det.toFixed(6);
        currentExpression = 'det(Matrix A)';
        addToHistory(currentExpression, currentResult);
        updateDisplay();
        document.getElementById('matrix-modal').style.display = 'none';
        
    } catch (error) {
        alert('Invalid matrix format');
    }
}

function parseMatrix(input) {
    return input.split(';').map(row => 
        row.split(',').map(cell => parseFloat(cell.trim()))
    );
}

function formatMatrix(matrix) {
    return matrix.map(row => 
        '[' + row.map(cell => cell.toFixed(2)).join(', ') + ']'
    ).join('\n');
}

function calculateDeterminant(matrix) {
    const n = matrix.length;
    
    if (n === 1) return matrix[0][0];
    if (n === 2) return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
    
    let det = 0;
    for (let i = 0; i < n; i++) {
        const subMatrix = [];
        for (let j = 1; j < n; j++) {
            const row = [];
            for (let k = 0; k < n; k++) {
                if (k !== i) row.push(matrix[j][k]);
            }
            subMatrix.push(row);
        }
        det += Math.pow(-1, i) * matrix[0][i] * calculateDeterminant(subMatrix);
    }
    return det;
}

// Vector Operations
function calculateVectorMagnitude() {
    const vectorInput = document.getElementById('vector-input').value;
    
    try {
        const vector = vectorInput.split(',').map(x => parseFloat(x.trim()));
        const magnitude = Math.sqrt(vector.reduce((sum, x) => sum + x * x, 0));
        
        currentResult = magnitude.toFixed(6);
        currentExpression = `|[${vector.join(', ')}]|`;
        addToHistory(currentExpression, currentResult);
        updateDisplay();
        document.getElementById('vector-modal').style.display = 'none';
        
    } catch (error) {
        alert('Invalid vector format');
    }
}

function normalizeVectorInput() {
    const vectorInput = document.getElementById('vector-input').value;
    
    try {
        const vector = vectorInput.split(',').map(x => parseFloat(x.trim()));
        const magnitude = Math.sqrt(vector.reduce((sum, x) => sum + x * x, 0));
        const normalized = vector.map(x => x / magnitude);
        
        currentResult = '[' + normalized.map(x => x.toFixed(4)).join(', ') + ']';
        currentExpression = `normalize([${vector.join(', ')}])`;
        addToHistory(currentExpression, currentResult);
        updateDisplay();
        document.getElementById('vector-modal').style.display = 'none';
        
    } catch (error) {
        alert('Invalid vector format');
    }
}

function calculateDotProduct() {
    const vector1 = prompt('Enter first vector (comma-separated):');
    const vector2 = prompt('Enter second vector (comma-separated):');
    
    if (vector1 !== null && vector2 !== null) {
        try {
            const v1 = vector1.split(',').map(x => parseFloat(x.trim()));
            const v2 = vector2.split(',').map(x => parseFloat(x.trim()));
            
            if (v1.length !== v2.length) {
                alert('Vectors must have the same length');
                return;
            }
            
            const dotProduct = v1.reduce((sum, val, i) => sum + val * v2[i], 0);
            
            currentResult = dotProduct.toFixed(6);
            currentExpression = `[${v1.join(',')}] · [${v2.join(',')}]`;
            addToHistory(currentExpression, currentResult);
            updateDisplay();
            document.getElementById('vector-modal').style.display = 'none';
            
        } catch (error) {
            alert('Invalid vector format');
        }
    }
}

// Modal Management
function setupModals() {
    const modals = document.querySelectorAll('.modal');
    const closeButtons = document.querySelectorAll('.close');
    
    closeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });
    
    window.addEventListener('click', function(event) {
        modals.forEach(modal => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}

// History Management
function addToHistory(expression, result) {
    const historyItem = {
        expression: expression,
        result: result,
        timestamp: new Date().toLocaleTimeString()
    };
    
    history.unshift(historyItem);
    if (history.length > 50) {
        history = history.slice(0, 50);
    }
    
    updateHistoryDisplay();
    saveHistory();
}

function updateHistoryDisplay() {
    historyList.innerHTML = '';
    history.forEach(item => {
        const historyDiv = document.createElement('div');
        historyDiv.className = 'history-item';
        historyDiv.innerHTML = `
            <div class="history-expression">${item.expression}</div>
            <div class="history-result">= ${item.result}</div>
            <div class="history-time">${item.timestamp}</div>
        `;
        historyDiv.addEventListener('click', () => {
            currentResult = item.result;
            currentExpression = '';
            updateDisplay();
        });
        historyList.appendChild(historyDiv);
    });
}

function clearHistory() {
    history = [];
    updateHistoryDisplay();
    saveHistory();
}

function toggleHistory() {
    historyPanel.classList.toggle('open');
}

function saveHistory() {
    localStorage.setItem('calculatorHistory', JSON.stringify(history));
}

function loadHistory() {
    const savedHistory = localStorage.getItem('calculatorHistory');
    if (savedHistory) {
        history = JSON.parse(savedHistory);
        updateHistoryDisplay();
    }
}

// Keyboard Support
document.addEventListener('keydown', function(event) {
    const key = event.key;
    
    if (key >= '0' && key <= '9') {
        appendToDisplay(key);
    } else if (key === '.') {
        appendToDisplay('.');
    } else if (key === '+') {
        appendToDisplay('+');
    } else if (key === '-') {
        appendToDisplay('-');
    } else if (key === '*') {
        appendToDisplay('*');
    } else if (key === '/') {
        event.preventDefault();
        appendToDisplay('/');
    } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculate();
    } else if (key === 'Escape') {
        clearAll();
    } else if (key === 'Backspace') {
        deleteLast();
    }
});

// Animation Effects
function addPulseEffect(element) {
    element.classList.add('pulse');
    setTimeout(() => {
        element.classList.remove('pulse');
    }, 400);
}

function addClickEffect(element) {
    element.classList.add('btn-click');
    setTimeout(() => {
        element.classList.remove('btn-click');
    }, 150);
}

function addRippleEffect(element) {
    element.classList.add('btn-ripple');
    setTimeout(() => {
        element.classList.remove('btn-ripple');
    }, 600);
}

function addResultUpdateEffect() {
    resultDisplay.classList.add('result-update');
    setTimeout(() => {
        resultDisplay.classList.remove('result-update');
    }, 500);
}

function addErrorShakeEffect() {
    resultDisplay.classList.add('error-shake');
    setTimeout(() => {
        resultDisplay.classList.remove('error-shake');
    }, 500);
}

// Add click effects to buttons
document.addEventListener('click', function(event) {
    if (event.target.classList.contains('btn')) {
        addClickEffect(event.target);
        addRippleEffect(event.target);
        addPulseEffect(event.target);
    }
});

// Initialize theme
document.body.classList.add('fade-in');