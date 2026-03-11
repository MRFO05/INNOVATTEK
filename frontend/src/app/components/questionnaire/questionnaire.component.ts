import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Answers, DEFAULT_CONFIG, QuestionConfig, SurveyConfig } from '../../services/survey.service';

@Component({
  selector: 'app-questionnaire',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './questionnaire.component.html',
  styleUrls: ['./questionnaire.component.css']
})
export class QuestionnaireComponent implements OnChanges {
  @Input() config: SurveyConfig = DEFAULT_CONFIG;
  @Output() completed = new EventEmitter<Answers>();
  @Output() back = new EventEmitter<void>();

  questions: QuestionConfig[] = [];
  currentIndex = 0;
  answers: Record<string, string> = {};

  ngOnChanges(): void {
    this.questions = [...this.config.questions].sort((a, b) => a.order - b.order);
    this.currentIndex = 0;
    this.answers = {};
  }

  get total(): number {
    return this.questions.length;
  }

  get current(): QuestionConfig {
    return this.questions[this.currentIndex];
  }

  get progressPercent(): number {
    return this.total > 0 ? ((this.currentIndex + 1) / this.total) * 100 : 0;
  }

  get isCurrentAnswered(): boolean {
    return !!this.current && !!this.answers[`q${this.currentIndex + 1}`];
  }

  selectAnswer(key: string): void {
    this.answers[`q${this.currentIndex + 1}`] = key;
  }

  goBack(): void {
    if (this.currentIndex === 0) {
      this.back.emit();
    } else {
      this.currentIndex--;
    }
  }

  goNext(): void {
    if (!this.isCurrentAnswered) return;
    if (this.currentIndex === this.total - 1) {
      this.completed.emit({ ...this.answers });
    } else {
      this.currentIndex++;
    }
  }
}
