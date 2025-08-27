import { NgFor } from '@angular/common';
import { Component, HostListener, signal, computed } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BUTTONS, STATE } from './constants';
import { ThemeOptionDirective } from './theme-option.directive';


@Component({
  selector: 'app-root',
  imports: [NgFor, ThemeOptionDirective],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  btns = BUTTONS;


  // Logic properties as signals
  firstValue = signal(0);
  operator = signal('');
  allValues = signal('');


  // Design properties as signals
  state = STATE;
  option = signal(1);
  currentOption = computed(() => this.state[this.option() - 1]);


  onDesignChange() {
    this.changeUI();
  }


  @HostListener('document:keydown', ['$event'])
  onHandleKeyboardEvent(event: KeyboardEvent) {
    let customKey = event.key;
    this.handleKeyboardEvent(customKey);
  }


  onPress(key: string) {
    this.analyzeKey(key);
  }


  changeUI() {
    this.option.update((opt) => (opt >= 3 ? 1 : opt + 1));
  }


  handleKeyboardEvent(key: string) {
    switch (key) {
      case 'Enter':
        key = '=';
        break;
      case 'Backspace':
        key = 'DEL';
        break;
      case 'Escape':
        key = 'RESET';
        break;
      case '*':
        key = 'x';
        break;
      default:
        break;
    }
    this.analyzeKey(key);
  }


  analyzeKey(key: string) {
    switch (key) {
      case '0':
      case '1':
      case '2':
      case '3':
      case '4':
      case '5':
      case '6':
      case '7':
      case '8':
      case '9':
        this.allValues.update((val) => val + key);
        break;
      case '.':
        this.allValues.update((val) => {
          if (val.length <= 0) return '0.';
          if (!val.includes('.')) return val + key;
          return val;
        });
        break;
      case '+':
      case '-':
      case 'x':
      case '/':
        if (this.operator()) {
          if (key === '-' && this.allValues()[0] !== '-') {
            this.allValues.update((val) => '-' + val);
            break;
          }
        }
        if (!this.operator()) {
          this.firstValue.set(+this.allValues());
          this.allValues.set('');
          this.operator.set(key);
        } else {
          if (this.allValues() && this.allValues() !== '-') {
            this.firstValue.set(this.compute());
            this.allValues.set('');
          }
          this.operator.set(key);
        }
        break;
      case '=':
        if (this.firstValue() && this.allValues() && this.allValues() !== '-') {
          this.allValues.set(String(this.compute()));
          this.operator.set('');
          this.firstValue.set(0);
        }
        break;
      case 'DEL':
        this.allValues.update((val) => val.slice(0, val.length - 1));
        break;
      case 'RESET':
        this.allValues.set('');
        this.operator.set('');
        this.firstValue.set(0);
        break;
      default:
        break;
    }
    this.allValues.set(this.lengthChecker(this.allValues()));
  }


  lengthChecker(value: string) {
    return value.length > 15 ? value.slice(0, 15) : value;
  }


  compute() {
    let ans = 0;
    switch (this.operator()) {
      case '+':
        ans = this.firstValue() + +this.allValues();
        break;
      case '-':
        ans = this.firstValue() - +this.allValues();
        break;
      case 'x':
        ans = this.firstValue() * +this.allValues();
        break;
      case '/':
        ans = this.firstValue() / +this.allValues();
        break;
      default:
        break;
    }
    return Math.round(ans * 1000000000000) / 1000000000000;
  }
}
