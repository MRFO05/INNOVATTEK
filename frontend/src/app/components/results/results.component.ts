import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClientData, DEFAULT_CONFIG, ResultType, Scores, SurveyConfig } from '../../services/survey.service';

interface ResolvedStand {
  label: string;
  name: string;
  icon: string;
  color: string;
  gradient: string;
}

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './results.component.html',
  styleUrls: ['./results.component.css']
})
export class ResultsComponent {
  @Input() clientData!: ClientData;
  @Input() scores!: Scores;
  @Input() result!: ResultType;
  @Input() config: SurveyConfig = DEFAULT_CONFIG;
  @Output() restart = new EventEmitter<void>();

  get resolvedStand(): ResolvedStand {
    const stand = this.config.stands.find(s => s.name === this.result);
    if (stand) return stand;
    // Hybrid or fallback
    return {
      label: this.config.hybrid.label,
      name: this.config.hybrid.name,
      icon: this.config.hybrid.icon,
      color: this.config.hybrid.color,
      gradient: this.config.hybrid.gradient,
    };
  }
}
