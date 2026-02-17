class Calculator {
    constructor(prevDisplayElement, currentDisplayElement) {
        this.prevDisplayElement = prevDisplayElement;
        this.currentDisplayElement = currentDisplayElement;
        
        // --- 核心配置 ---
        this.THE_FINAL = 114514; // 预设结果
        this.step = 1;           // 1:真输入, 3:假输入
        this.firstNumber = 0;    
        this.fakeNumberStr = ""; 
        
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.step = 1;
        this.fakeNumberStr = "";
        this.updateDisplay();
    }
    
    delete() {
        if (this.currentOperand === '0') return;
        if (this.step === 3 && this.fakeNumberStr.length > 0) {
            this.fakeNumberStr = this.fakeNumberStr.slice(0, -1);
            this.currentOperand = this.fakeNumberStr === "" ? "0" : this.fakeNumberStr;
        } else {
            this.currentOperand = this.currentOperand.toString().slice(0, -1);
            if (this.currentOperand === '') this.currentOperand = '0';
        }
        
        this.updateDisplay();
    }

    appendNumber(number) {
        if (this.step === 1) {
            // 正常输入逻辑
            if (number === '.' && this.currentOperand.includes('.')) return;
            if (this.currentOperand === '0' && number !== '.') {
                this.currentOperand = number.toString();
            } else {
                this.currentOperand += number.toString();
            }
        } 
        else if (this.step === 3) {
            // 核心修改：保护负数情况
            let targetDiff = this.THE_FINAL - this.firstNumber;
            
            // 如果用户输入的第一个数太大，我们强制让结果变为正数（或者你可以设置一个错误提示）
            if (targetDiff < 0) targetDiff = Math.abs(targetDiff);
            
            const targetStr = targetDiff.toString();

            if (this.fakeNumberStr.length < targetStr.length) {
                const nextChar = targetStr[this.fakeNumberStr.length];
                this.fakeNumberStr += nextChar;
                this.currentOperand = this.fakeNumberStr;
            }
        }
        this.updateDisplay();
    }

    chooseOperation(op) {
        if (this.currentOperand === '' || this.step !== 1) return;

        this.operation = op;
        this.firstNumber = parseFloat(this.currentOperand); 
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
        this.step = 3; 
        this.updateDisplay();
    }

    compute() {
        // 只有在假输入阶段按等号才触发
        if (this.step !== 3) return;

        this.currentOperand = this.THE_FINAL.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.step = 1; // 重置阶段
        this.fakeNumberStr = ""; 
        this.updateDisplay();
    }

    updateDisplay() {
        this.currentDisplayElement.innerText = this.currentOperand;
        if (this.operation != null) {
            this.prevDisplayElement.innerText = `${this.previousOperand} ${this.operation}`;
        } else {
            this.prevDisplayElement.innerText = '';
        }
    }
}

// 初始化
const prevDisplay = document.getElementById('prev-op');
const currentDisplay = document.getElementById('current-op');
const calculator = new Calculator(prevDisplay, currentDisplay);

// 绑定按钮事件
document.querySelector('.buttons').addEventListener('click', e => {
    const btn = e.target;
    if (btn.tagName !== 'BUTTON') return;

    const type = btn.dataset.type;
    const value = btn.innerText;

    switch (type) {
        case 'number':
            calculator.appendNumber(value);
            break;
        case 'operator':
            // 仅在加号时触发，其他符号可设为无效或正常逻辑
            if (value === '+') {
                calculator.chooseOperation('+');
            }
            break;
        case 'clear':
            calculator.clear();
            break;
        case 'delete':
            calculator.delete();
            break;
        case 'equals':
            calculator.compute();
            break;
    }
});