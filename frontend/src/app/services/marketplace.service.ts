import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface MarketplaceApp {
  id: string;
  nombre: string;
  descripcion: string;
  videoUrl: string; // URL de YouTube
  demoUrl?: string; // URL del demo en vivo (opcional)
  categoria?: string;
  tags?: string[];
  orden: number;
  activa: boolean;
  fechaCreacion?: unknown; // Compatible con Firebase timestamps
  fechaActualizacion?: unknown;
}

export interface MarketplaceConfig {
  aplicaciones: MarketplaceApp[];
  categorias: string[];
}

@Injectable({ providedIn: 'root' })
export class MarketplaceService {
  private apiUrl = window.location.hostname === 'localhost'
    ? 'http://localhost:3000/api'
    : '/api';

  constructor(private http: HttpClient) {}

  // Obtener todas las aplicaciones
  getApps(): Observable<MarketplaceApp[]> {
    return this.http.get<MarketplaceApp[]>(`${this.apiUrl}/marketplace/apps`);
  }

  // Obtener configuración del marketplace
  getConfig(): Observable<MarketplaceConfig> {
    return this.http.get<MarketplaceConfig>(`${this.apiUrl}/marketplace/config`);
  }

  // Para administradores
  updateApp(id: string, app: Partial<MarketplaceApp>, token: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/marketplace/apps/${id}`, app, { headers: this.auth(token) });
  }

  createApp(app: Omit<MarketplaceApp, 'id'>, token: string): Observable<{ id: string; message: string }> {
    return this.http.post<{ id: string; message: string }>(`${this.apiUrl}/marketplace/apps`, app, { headers: this.auth(token) });
  }

  deleteApp(id: string, token: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/marketplace/apps/${id}`, { headers: this.auth(token) });
  }

  // Helpers para YouTube
  getYouTubeEmbedUrl(videoUrl: string): string {
    const videoId = this.extractYouTubeVideoId(videoUrl);
    return videoId ? `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1` : '';
  }

  getYouTubeThumbnail(videoUrl: string): string {
    const videoId = this.extractYouTubeVideoId(videoUrl);
    return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : '';
  }

  private extractYouTubeVideoId(url: string): string {
    if (!url) return '';
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(regex);
    return match ? match[1] : '';
  }

  private auth(token: string): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }
}