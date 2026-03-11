import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { ClientFormComponent } from './components/client-form/client-form.component';
import { QuestionnaireComponent } from './components/questionnaire/questionnaire.component';
import { ResultsComponent } from './components/results/results.component';
import { StandSessionComponent } from './components/stand-session/stand-session.component';
import { MarketplaceComponent } from './components/marketplace/marketplace.component';
import { HomeSelectorComponent, SurveyMode } from './components/home-selector/home-selector.component';
import { SatisfactionQuestionnaireComponent } from './components/satisfaction-questionnaire/satisfaction-questionnaire.component';
import { SatisfactionResultComponent } from './components/satisfaction-result/satisfaction-result.component';
import {
  Answers, ClientData, DEFAULT_CONFIG, DEFAULT_SATISFACTION_CONFIG,
  ResultType, Scores, SatisfactionConfig, SurveyConfig, SurveyService
} from './services/survey.service';

type AppStep =
  | 'home'
  | 'client-form'
  | 'questionnaire'
  | 'results'
  | 'saving'
  | 'stand-session'
  | 'marketplace'
  | 'sat-form'
  | 'sat-confirm'
  | 'sat-questions'
  | 'sat-saving'
  | 'sat-result';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    HomeSelectorComponent,
    ClientFormComponent,
    QuestionnaireComponent,
    ResultsComponent,
    StandSessionComponent,
    MarketplaceComponent,
    SatisfactionQuestionnaireComponent,
    SatisfactionResultComponent,
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  step: AppStep = 'home';
  surveyMode: SurveyMode = 'classifier';

  clientData: ClientData | null = null;
  scores: Scores | null = null;
  result: ResultType | null = null;
  config: SurveyConfig = DEFAULT_CONFIG;
  satisfactionConfig: SatisfactionConfig = DEFAULT_SATISFACTION_CONFIG;

  constructor(private surveyService: SurveyService) {}

  async ngOnInit(): Promise<void> {
    try {
      this.config = await firstValueFrom(this.surveyService.getConfig());
    } catch {
      this.config = DEFAULT_CONFIG;
    }
    try {
      this.satisfactionConfig = await firstValueFrom(this.surveyService.getSatisfactionConfig());
    } catch {
      this.satisfactionConfig = DEFAULT_SATISFACTION_CONFIG;
    }
  }

  // ── Home ──────────────────────────────────────────────────────────────────

  onModeSelected(mode: SurveyMode) {
    this.surveyMode = mode;
    if (mode === 'satisfaction') {
      try {
        const saved = localStorage.getItem('innovattek_client');
        if (saved) {
          this.clientData = JSON.parse(saved);
          this.step = 'sat-confirm';
          return;
        }
      } catch {}
      this.step = 'sat-form';
    } else if (mode === 'marketplace') {
      this.step = 'marketplace';
    } else {
      this.step = 'client-form';
    }
  }

  // ── Classifier flow ───────────────────────────────────────────────────────

  onClientFormSubmit(data: ClientData) {
    this.clientData = data;
    this.step = 'questionnaire';
  }

  onQuestionnaireComplete(answers: Answers) {
    const scores = this.surveyService.calculateScores(answers, this.config);
    const result = this.surveyService.getResult(scores, this.config);
    const stand = this.getStandKey(result);

    this.scores = scores;
    this.result = result;
    this.step = 'saving';

    this.surveyService.submitSurvey({
      clientData: this.clientData!,
      answers,
      scores,
      result,
      stand,
    }).subscribe({
      next: () => { this.step = 'results'; },
      error: () => { this.step = 'results'; },
    });
  }

  private getStandKey(result: ResultType): string {
    const stand = this.config.stands.find(s => s.name === result);
    if (stand) return stand.standKey || stand.label.slice(-1) || 'D';
    return this.config.hybrid.standKey || 'D';
  }

  // ── Satisfaction flow ─────────────────────────────────────────────────────

  onSatConfirm() {
    this.step = 'sat-questions';
  }

  onSatNotMe() {
    try { localStorage.removeItem('innovattek_client'); } catch {}
    this.clientData = null;
    this.step = 'sat-form';
  }

  onSatClientFormSubmit(data: ClientData) {
    this.clientData = data;
    this.step = 'sat-questions';
  }

  onSatisfactionComplete(answers: Record<string, string>) {
    this.step = 'sat-saving';
    this.surveyService.submitSatisfaction({
      clientData: this.clientData!,
      answers,
    }).subscribe({
      next: () => { this.step = 'sat-result'; },
      error: () => { this.step = 'sat-result'; },
    });
  }

  // ── Shared ────────────────────────────────────────────────────────────────

  onRestart() {
    this.clientData = null;
    this.scores = null;
    this.result = null;
    this.step = 'home';
  }

  openStandSession() {
    this.step = 'stand-session';
  }

  backToFlow() {
    this.step = 'home';
  }
}
