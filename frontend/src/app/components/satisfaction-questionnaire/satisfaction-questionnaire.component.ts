import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DEFAULT_SATISFACTION_CONFIG, SatisfactionConfig, SatisfactionQuestion } from '../../services/survey.service';

@Component({
  selector: 'app-satisfaction-questionnaire',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './satisfaction-questionnaire.component.html',
  styleUrls: ['./satisfaction-questionnaire.component.css']
})
export class SatisfactionQuestionnaireComponent implements OnChanges {
  @Input() config: SatisfactionConfig = DEFAULT_SATISFACTION_CONFIG;
  @Output() completed = new EventEmitter<Record<string, string>>();
  @Output() back = new EventEmitter<void>();

  questions: SatisfactionQuestion[] = [];
  currentIndex = 0;
  answers: Record<string, string> = {};
  textDraft = '';

  ngOnChanges(): void {
    this.questions = [...this.config.questions].sort((a, b) => a.order - b.order);
  }

  get current(): SatisfactionQuestion {
    return this.questions[this.currentIndex];
  }

  get progress(): number {
    return this.questions.length ? ((this.currentIndex) / this.questions.length) * 100 : 0;
  }

  get scaleValues(): number[] {
    const q = this.current;
    if (q.type !== 'scale') return [];
    const arr: number[] = [];
    for (let i = q.scaleMin!; i <= q.scaleMax!; i++) arr.push(i);
    return arr;
  }

  selectScale(val: number): void {
    this.answers[this.current.id] = String(val);
    setTimeout(() => this.advance(), 300);
  }

  selectOption(key: string): void {
    this.answers[this.current.id] = key;
    setTimeout(() => this.advance(), 300);
  }

  submitText(): void {
    this.answers[this.current.id] = this.textDraft.trim();
    this.textDraft = '';
    this.advance();
  }

  private advance(): void {
    if (this.currentIndex < this.questions.length - 1) {
      this.currentIndex++;
      this.textDraft = this.answers[this.current.id] ?? '';
    } else {
      this.completed.emit({ ...this.answers });
    }
  }

  skipText(): void {
    this.answers[this.current.id] = '';
    this.textDraft = '';
    this.advance();
  }

  goBack(): void {
    if (this.currentIndex === 0) {
      this.back.emit();
    } else {
      this.currentIndex--;
      this.textDraft = this.answers[this.current.id] ?? '';
    }
  }
}
