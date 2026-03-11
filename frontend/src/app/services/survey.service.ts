import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export const COUNTRIES = ['Colombia', 'Perú', 'Argentina'];

export interface ClientData {
  nombre: string;
  empresa: string;
  cargo: string;
  email: string;
  country: string;
}

export type Answers = Record<string, string>;
export type Scores = Record<string, number>;
export type ResultType = string;

export interface SurveyPayload {
  clientData: ClientData;
  answers: Answers;
  scores: Scores;
  result: ResultType;
  stand?: string;
}

export interface SurveyRecord extends SurveyPayload {
  id: string;
  stand?: string;
  attended?: boolean;
  attendedBy?: string;
  comments?: string;
  industria?: string;
  nivelInteres?: string;
  createdAt?: unknown;
  attendedAt?: unknown;
  deleted?: boolean;
  deletedBy?: string;
  deletedAt?: unknown;
  inAttention?: boolean;
  inAttentionBy?: string;
  inAttentionByName?: string;
  inAttentionAt?: unknown;
}

export interface CreateUserPayload {
  email: string;
  password: string;
  displayName: string;
  role: StaffRole;
  stand: string;
  country: string;
}

export interface AttentionUpdate {
  attended: boolean;
  attendedBy: string;
  comments: string;
  industria?: string;
  nivelInteres?: string;
}

export interface PasswordResetRequest {
  id: string;
  email: string;
  requestedAt: unknown;
  status: 'pending' | 'resolved';
  resolvedAt?: unknown;
  resolvedBy?: string;
}

export type StaffRole = 'root' | 'admin' | 'country-admin' | 'advisor';

export interface StaffUser {
  uid: string;
  email: string;
  displayName: string;
  role: StaffRole;
  stand: string;
  country: string;
  active?: boolean;
}

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  role: StaffRole;
  stand: string;
  country: string;
  mustChangePassword?: boolean;
}

export interface FirebaseAuthUser {
  uid: string;
  email: string;
  displayName: string;
  disabled: boolean;
}

// ── Survey Config ────────────────────────────────────────────────────────────

export interface StandConfig {
  id: string;
  label: string;
  name: string;
  standKey: string;
  icon: string;
  color: string;
  gradient: string;
  order: number;
}

export interface QuestionOption {
  key: string;
  text: string;
  scores: Record<string, number>;
}

export interface QuestionConfig {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  options: QuestionOption[];
}

export interface HybridConfig {
  name: string;
  label: string;
  standKey?: string;
  icon: string;
  color: string;
  gradient: string;
}

export interface SurveyConfig {
  stands: StandConfig[];
  questions: QuestionConfig[];
  hybrid: HybridConfig;
}

// ── Satisfaction Config ───────────────────────────────────────────────────────

export type SatisfactionQuestionType = 'scale' | 'single' | 'text';

export interface SatisfactionQuestion {
  id: string;
  order: number;
  type: SatisfactionQuestionType;
  title: string;
  subtitle?: string;
  // scale
  scaleMin?: number;
  scaleMax?: number;
  scaleMinLabel?: string;
  scaleMaxLabel?: string;
  // single
  options?: { key: string; text: string }[];
}

export interface SatisfactionConfig {
  questions: SatisfactionQuestion[];
}

export interface SatisfactionPayload {
  clientData: ClientData;
  answers: Record<string, string>;
}

export interface SatisfactionRecord extends SatisfactionPayload {
  id: string;
  submittedAt?: unknown;
}

// ── Default configs ──────────────────────────────────────────────────────────

export const DEFAULT_CONFIG: SurveyConfig = {
  stands: [
    { id: 's1', label: 'Stand A', name: 'Modernización', standKey: 'A', icon: '🏗️', color: '#F97316', gradient: 'linear-gradient(135deg, #F97316, #FBBF24)', order: 0 },
    { id: 's2', label: 'Stand B', name: 'Aceleración',   standKey: 'B', icon: '⚡',  color: '#3B82F6', gradient: 'linear-gradient(135deg, #3B82F6, #6366F1)', order: 1 },
    { id: 's3', label: 'Stand C', name: 'Escala IA',     standKey: 'C', icon: '🤖', color: '#8B5CF6', gradient: 'linear-gradient(135deg, #8B5CF6, #A855F7)', order: 2 },
  ],
  questions: [
    {
      id: 'q1', order: 0,
      title: 'Estado del Core Aplicativo',
      subtitle: '¿Cómo describirías hoy las aplicaciones más críticas de tu negocio?',
      options: [
        { key: 'A', text: 'Mayormente legacy / monolíticas, difíciles de cambiar', scores: { s1: 3 } },
        { key: 'B', text: 'Mixto: algunas modernas, otras legacy', scores: { s2: 3 } },
        { key: 'C', text: 'Mayormente modernas, modulares o cloud', scores: { s3: 3 } },
        { key: 'D', text: 'No lo tengo claro', scores: {} },
      ],
    },
    {
      id: 'q2', order: 1,
      title: 'Velocidad de Cambio',
      subtitle: 'Cuando el negocio pide un cambio importante, normalmente…',
      options: [
        { key: 'A', text: 'Es lento y riesgoso tocar los sistemas', scores: { s1: 3 } },
        { key: 'B', text: 'Se puede hacer, pero cuesta coordinar equipos y sistemas', scores: { s2: 3 } },
        { key: 'C', text: 'Se implementa rápido y de forma controlada', scores: { s3: 3 } },
        { key: 'D', text: 'No lo tengo claro', scores: {} },
      ],
    },
    {
      id: 'q3', order: 2,
      title: 'Forma de Operar IT',
      subtitle: '¿Cómo describirías hoy la forma en que operan IT y desarrollo?',
      options: [
        { key: 'A', text: 'Mucho trabajo manual, foco en mantener lo existente', scores: { s1: 2 } },
        { key: 'B', text: 'Algunas automatizaciones, depende del equipo', scores: { s2: 3 } },
        { key: 'C', text: 'Procesos mayormente automatizados y estandarizados', scores: { s3: 3 } },
        { key: 'D', text: 'No lo tengo claro', scores: {} },
      ],
    },
    {
      id: 'q4', order: 3,
      title: 'Uso de IA',
      subtitle: 'Hoy, la IA en tu organización es…',
      options: [
        { key: 'A', text: 'Prácticamente inexistente o solo exploratoria', scores: { s1: 2 } },
        { key: 'B', text: 'Se usa en algunos casos puntuales o pilotos', scores: { s2: 2 } },
        { key: 'C', text: 'Ya se usa en producción o de forma transversal', scores: { s3: 3 } },
        { key: 'D', text: 'No lo tengo claro', scores: {} },
      ],
    },
    {
      id: 'q5', order: 4,
      title: 'Prioridad Estratégica',
      subtitle: 'Hoy, la principal prioridad tecnológica es…',
      options: [
        { key: 'A', text: 'Reducir riesgo y estabilizar el core', scores: { s1: 3 } },
        { key: 'B', text: 'Entregar más rápido y ser más eficientes', scores: { s2: 3 } },
        { key: 'C', text: 'Escalar IA y productividad a nivel empresa', scores: { s3: 3 } },
        { key: 'D', text: 'No lo tengo claro', scores: {} },
      ],
    },
  ],
  hybrid: { name: 'Híbrido', label: 'Stand D', standKey: 'D', icon: '🔀', color: '#10B981', gradient: 'linear-gradient(135deg, #10B981, #3B82F6)' },
};

export const DEFAULT_SATISFACTION_CONFIG: SatisfactionConfig = {
  questions: [
    {
      id: 'sq1', order: 0, type: 'scale',
      title: '¿Cómo calificás tu experiencia general en INNOVATTEK?',
      subtitle: '',
      scaleMin: 1, scaleMax: 5,
      scaleMinLabel: 'Muy malo', scaleMaxLabel: 'Excelente',
    },
    {
      id: 'sq2', order: 1, type: 'single',
      title: '¿La información presentada fue relevante para tu empresa?',
      subtitle: '',
      options: [
        { key: 'A', text: 'Muy relevante' },
        { key: 'B', text: 'Algo relevante' },
        { key: 'C', text: 'Poco relevante' },
        { key: 'D', text: 'No fue relevante' },
      ],
    },
    {
      id: 'sq3', order: 2, type: 'scale',
      title: '¿Qué tan probable es que recomiendes INNOVATTEK a un colega?',
      subtitle: '',
      scaleMin: 1, scaleMax: 10,
      scaleMinLabel: 'Nada probable', scaleMaxLabel: 'Muy probable',
    },
    {
      id: 'sq4', order: 3, type: 'text',
      title: '¿Qué mejorarías del evento?',
      subtitle: 'Tu opinión nos ayuda a crecer.',
    },
  ],
};

@Injectable({ providedIn: 'root' })
export class SurveyService {
  private apiUrl = window.location.hostname === 'localhost'
    ? 'http://localhost:3000/api'
    : '/api';

  constructor(private http: HttpClient) {}

  // ── Scoring ──────────────────────────────────────────────────────────────

  calculateScores(answers: Answers, config: SurveyConfig): Scores {
    const scores: Scores = {};
    for (const stand of config.stands) scores[stand.id] = 0;
    const sorted = [...config.questions].sort((a, b) => a.order - b.order);
    sorted.forEach((q, idx) => {
      const key = answers[`q${idx + 1}`] || answers[q.id];
      if (!key) return;
      const opt = q.options.find(o => o.key === key);
      if (!opt) return;
      for (const [sid, pts] of Object.entries(opt.scores)) {
        if (scores[sid] !== undefined) scores[sid] += pts;
      }
    });
    return scores;
  }

  getResult(scores: Scores, config: SurveyConfig): ResultType {
    const max = Math.max(...config.stands.map(s => scores[s.id] ?? 0));
    if (max === 0) return config.hybrid.name;
    const winners = config.stands.filter(s => (scores[s.id] ?? 0) === max);
    return winners.length === 1 ? winners[0].name : config.hybrid.name;
  }

  // ── Config ────────────────────────────────────────────────────────────────

  getConfig(): Observable<SurveyConfig> {
    return this.http.get<SurveyConfig>(`${this.apiUrl}/config`);
  }

  updateConfig(config: SurveyConfig, token: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/config`, config, { headers: this.auth(token) });
  }

  getSatisfactionConfig(): Observable<SatisfactionConfig> {
    return this.http.get<SatisfactionConfig>(`${this.apiUrl}/satisfaction-config`);
  }

  updateSatisfactionConfig(config: SatisfactionConfig, token: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/satisfaction-config`, config, { headers: this.auth(token) });
  }

  // ── Surveys ───────────────────────────────────────────────────────────────

  submitSurvey(payload: SurveyPayload): Observable<{ id: string; message: string }> {
    return this.http.post<{ id: string; message: string }>(`${this.apiUrl}/survey`, payload);
  }

  getSurveys(token: string, includeDeleted = false): Observable<SurveyRecord[]> {
    const url = includeDeleted ? `${this.apiUrl}/surveys?includeDeleted=true` : `${this.apiUrl}/surveys`;
    return this.http.get<SurveyRecord[]>(url, { headers: this.auth(token) });
  }

  updateAttention(id: string, payload: AttentionUpdate, token: string): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.apiUrl}/surveys/${id}/attention`, payload, { headers: this.auth(token) });
  }

  deleteSurvey(id: string, token: string, hard = false): Observable<{ message: string }> {
    const url = hard ? `${this.apiUrl}/surveys/${id}?hard=true` : `${this.apiUrl}/surveys/${id}`;
    return this.http.delete<{ message: string }>(url, { headers: this.auth(token) });
  }

  deleteSurveysBulk(payload: { ids?: string[]; all?: boolean; hard?: boolean }, token: string): Observable<{ message: string }> {
    return this.http.request<{ message: string }>('DELETE', `${this.apiUrl}/surveys/bulk`, { body: payload, headers: this.auth(token) });
  }

  claimSurvey(id: string, claim: boolean, token: string): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.apiUrl}/surveys/${id}/claim`, { claim }, { headers: this.auth(token) });
  }

  // ── Satisfaction ──────────────────────────────────────────────────────────

  submitSatisfaction(payload: SatisfactionPayload): Observable<{ id: string; message: string }> {
    return this.http.post<{ id: string; message: string }>(`${this.apiUrl}/satisfaction-survey`, payload);
  }

  getSatisfactionSurveys(token: string): Observable<SatisfactionRecord[]> {
    return this.http.get<SatisfactionRecord[]>(`${this.apiUrl}/satisfaction-surveys`, { headers: this.auth(token) });
  }

  // ── Auth / Staff ──────────────────────────────────────────────────────────

  getMe(token: string): Observable<{ user: AuthUser }> {
    return this.http.get<{ user: AuthUser }>(`${this.apiUrl}/auth/me`, { headers: this.auth(token) });
  }

  clearMustChangePassword(token: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/auth/clear-must-change-password`, {}, { headers: this.auth(token) });
  }

  getStaffUsers(token: string): Observable<StaffUser[]> {
    return this.http.get<StaffUser[]>(`${this.apiUrl}/staff-users`, { headers: this.auth(token) });
  }

  upsertStaffUser(uid: string, payload: Partial<StaffUser>, token: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/staff-users/${uid}`, payload, { headers: this.auth(token) });
  }

  getAuthUsers(token: string): Observable<FirebaseAuthUser[]> {
    return this.http.get<FirebaseAuthUser[]>(`${this.apiUrl}/auth-users`, { headers: this.auth(token) });
  }

  createUser(payload: CreateUserPayload, token: string): Observable<{ uid: string; message: string }> {
    return this.http.post<{ uid: string; message: string }>(`${this.apiUrl}/auth-users`, payload, { headers: this.auth(token) });
  }

  requestPasswordReset(email: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/password-reset-requests`, { email });
  }

  getPasswordResetRequests(token: string): Observable<PasswordResetRequest[]> {
    return this.http.get<PasswordResetRequest[]>(`${this.apiUrl}/password-reset-requests`, { headers: this.auth(token) });
  }

  resolvePasswordResetRequest(id: string, token: string): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.apiUrl}/password-reset-requests/${id}/resolve`, {}, { headers: this.auth(token) });
  }

  private auth(token: string): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }
}
