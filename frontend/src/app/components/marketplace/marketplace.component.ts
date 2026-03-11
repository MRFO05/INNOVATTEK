import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, firstValueFrom } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MarketplaceService, MarketplaceApp } from '../../services/marketplace.service';
import { SurveyService, SurveyConfig, StandConfig, DEFAULT_CONFIG } from '../../services/survey.service';
import { AppCardComponent } from '../app-card/app-card.component';

@Component({
  selector: 'app-marketplace',
  standalone: true,
  imports: [CommonModule, AppCardComponent],
  templateUrl: './marketplace.component.html',
  styleUrls: ['./marketplace.component.css']
})
export class MarketplaceComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  apps: MarketplaceApp[] = [];
  filteredApps: MarketplaceApp[] = [];
  categories: string[] = [];
  selectedCategory = 'all';
  loading = false;
  error = '';
  config: SurveyConfig = DEFAULT_CONFIG;

  constructor(
    private marketplaceService: MarketplaceService,
    private surveyService: SurveyService
  ) {}

  async ngOnInit(): Promise<void> {
    await this.loadConfig();
    this.loadApps();
  }

  async loadConfig(): Promise<void> {
    try {
      this.config = await firstValueFrom(this.surveyService.getConfig());
    } catch {
      this.config = DEFAULT_CONFIG;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadApps(): void {
    this.loading = true;
    this.error = '';

    // Por ahora usamos datos mock hasta implementar el backend
    this.loadMockData();
  }

  private loadMockData(): void {
    // Datos de ejemplo hasta que implementemos el backend
    setTimeout(() => {
      this.apps = [
        {
          id: '1',
          nombre: 'Figma2Code',
          descripcion: 'Convierte tus diseños de Figma directamente en código React, Angular o Vue con inteligencia artificial.',
          videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', // Video ejemplo
          demoUrl: 'https://figma2code.demo.com',
          categoria: 'Modernización',
          tags: ['AI', 'Frontend', 'Figma'],
          orden: 1,
          activa: true
        },
        {
          id: '2',
          nombre: 'CodeCopilot',
          descripcion: 'Asistente de IA para desarrollo que te ayuda a escribir código más eficiente y detectar problemas.',
          videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          categoria: 'Aceleración',
          tags: ['AI', 'Coding', 'Assistant'],
          orden: 2,
          activa: true
        },
        {
          id: '3',
          nombre: 'DataInsight AI',
          descripcion: 'Plataforma de análisis de datos con inteligencia artificial para generar insights automáticos.',
          videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          demoUrl: 'https://datainsight.demo.com',
          categoria: 'Escala IA',
          tags: ['AI', 'Data', 'Analytics'],
          orden: 3,
          activa: true
        },
        {
          id: '4',
          nombre: 'ChatBot Builder',
          descripcion: 'Constructor de chatbots inteligentes sin código para atención al cliente.',
          videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          categoria: 'Aceleración',
          tags: ['AI', 'ChatBot', 'NoCode'],
          orden: 4,
          activa: true
        }
      ];

      this.categories = ['all', ...Array.from(new Set(this.apps.map(app => app.categoria).filter(Boolean)))] as string[];
      this.filteredApps = this.apps;
      this.loading = false;
    }, 1000); // Simular loading
  }

  filterByCategory(category: string): void {
    this.selectedCategory = category;
    this.filteredApps = category === 'all'
      ? this.apps
      : this.apps.filter(app => app.categoria === category);
  }

  trackByAppId(index: number, app: MarketplaceApp): string {
    return app.id;
  }

  getCategoryIcon(category: string): string {
    const stand = this.config.stands.find(s => s.name === category);
    return stand ? stand.icon : '📱';
  }

  getCategoryColor(category: string): string {
    const stand = this.config.stands.find(s => s.name === category);
    return stand ? stand.color : '#667eea';
  }

  getCategoryGradient(category: string): string {
    const stand = this.config.stands.find(s => s.name === category);
    return stand ? stand.gradient : 'linear-gradient(135deg, #667eea, #764ba2)';
  }

  hexToRgb(hex: string): string {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
      : '102, 126, 234';
  }
}