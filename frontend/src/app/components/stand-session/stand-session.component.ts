import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';
import {
  AuthUser,
  COUNTRIES,
  CreateUserPayload,
  DEFAULT_CONFIG,
  DEFAULT_SATISFACTION_CONFIG,
  FirebaseAuthUser,
  PasswordResetRequest,
  QuestionConfig,
  QuestionOption,
  SatisfactionConfig,
  SatisfactionQuestion,
  SatisfactionRecord,
  StaffRole,
  StaffUser,
  StandConfig,
  SurveyConfig,
  SurveyRecord,
  SurveyService
} from '../../services/survey.service';

type FilterMode = 'pending' | 'attended' | 'all';
type ActiveTab = 'clientes' | 'usuarios' | 'solicitudes' | 'configuracion' | 'satisfaccion';
type ConfigSubTab = 'classifier' | 'satisfaction';

export const INDUSTRIAS = ['Fintech', 'Retail', 'Manufactura', 'Salud', 'Educación', 'Gobierno', 'Tecnología', 'Otro'];
export const NIVELES_INTERES = ['Bajo', 'Medio', 'Alto', 'Muy alto'];

@Component({
  selector: 'app-stand-session',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './stand-session.component.html',
  styleUrls: ['./stand-session.component.css']
})
export class StandSessionComponent implements OnInit, OnDestroy {
  // RxJS
  private destroy$ = new Subject<void>();

  // Auth / login
  email = '';
  password = '';
  authError = '';
  loading = false;
  checkingAuth = true;

  // Olvidé contraseña
  forgotMode = false;
  forgotEmail = '';
  forgotSent = false;
  forgotError = '';
  sendingForgot = false;

  // Sesión activa
  sessionUser: AuthUser | null = null;
  token = '';

  // Cambio de contraseña obligatorio
  mustChangePassword = false;
  newPassword = '';
  confirmPassword = '';
  changePasswordError = '';
  changingPassword = false;

  // Pestañas
  activeTab: ActiveTab = 'clientes';

  // Tab Clientes
  filter: FilterMode = 'pending';
  standFilter = 'all';
  countryFilter = 'all';
  industriaFilter = 'all';
  interesFilter = 'all';
  showDeleted = false;
  surveys: SurveyRecord[] = [];
  commentsDraft: Record<string, string> = {};
  industriaDraft: Record<string, string> = {};
  nivelInteresDraft: Record<string, string> = {};
  savingId = '';
  selectedSurveyIds = new Set<string>();
  selectAll = false;
  deletingIds = new Set<string>();

  // Claim
  claimingId = '';

  // Tab Usuarios
  staffUsers: StaffUser[] = [];
  authUsers: FirebaseAuthUser[] = [];
  selectedUid = '';
  selectedRole: StaffRole = 'advisor';
  selectedStand = 'A';
  selectedCountry = '';
  selectedActive = true;
  editingStaffUid = '';
  editingStaffEmail = '';
  newUserEmail = '';
  newUserPassword = '';
  newUserDisplayName = '';
  newUserRole: StaffRole = 'advisor';
  newUserStand = 'A';
  newUserCountry = '';
  createUserError = '';
  createUserSuccess = '';
  creatingUser = false;

  // Tab Solicitudes
  resetRequests: PasswordResetRequest[] = [];
  resolvingId = '';

  // Tab Satisfacción
  satisfactionSurveys: SatisfactionRecord[] = [];
  loadingSatisfaction = false;

  // Tab Configuración
  configSubTab: ConfigSubTab = 'classifier';
  surveyConfig: SurveyConfig = DEFAULT_CONFIG;
  configDraft: SurveyConfig = DEFAULT_CONFIG;
  savingConfig = false;
  configError = '';
  configSuccess = '';
  expandedQuestionIdx: number | null = null;
  satisfactionConfig: SatisfactionConfig = DEFAULT_SATISFACTION_CONFIG;
  satisfactionConfigDraft: SatisfactionConfig = DEFAULT_SATISFACTION_CONFIG;
  savingSatisfactionConfig = false;
  satisfactionConfigError = '';
  satisfactionConfigSuccess = '';
  expandedSatQuestionIdx: number | null = null;

  // Auto-refresh
  private autoRefreshTimer: ReturnType<typeof setInterval> | null = null;

  // General
  error = '';

  readonly industrias = INDUSTRIAS;
  readonly nivelesInteres = NIVELES_INTERES;
  readonly countries = COUNTRIES;

  constructor(
    private surveyService: SurveyService,
    private authService: AuthService,
  ) {}

  async ngOnInit(): Promise<void> {
    const user = await this.authService.ready;
    this.checkingAuth = false;
    if (user) {
      await this.bootstrapSession();
    }
  }

  ngOnDestroy(): void {
    // Completar Subject para cancelar todas las suscripciones
    this.destroy$.next();
    this.destroy$.complete();

    if (this.autoRefreshTimer !== null) {
      clearInterval(this.autoRefreshTimer);
      this.autoRefreshTimer = null;
    }
  }

  // ── LOGIN ──────────────────────────────────────────────────────────────

  async signIn(): Promise<void> {
    this.authError = '';
    if (!this.email.trim() || !this.password.trim()) {
      this.authError = 'Ingresa email y password.';
      return;
    }
    this.loading = true;
    try {
      await this.authService.signIn(this.email, this.password);
      await this.bootstrapSession();
    } catch {
      this.authError = 'No se pudo iniciar sesion. Verifica credenciales o acceso.';
      this.loading = false;
    }
  }

  async signOut(): Promise<void> {
    await this.authService.signOut();
    this.sessionUser = null;
    this.token = '';
    this.email = '';
    this.password = '';
    this.mustChangePassword = false;
    this.surveys = [];
    this.staffUsers = [];
    this.authUsers = [];
    this.resetRequests = [];
    this.satisfactionSurveys = [];
    this.commentsDraft = {};
    this.industriaDraft = {};
    this.nivelInteresDraft = {};
    this.selectedSurveyIds.clear();
    this.selectAll = false;
    this.error = '';
    this.authError = '';
    this.forgotMode = false;
    this.forgotSent = false;
  }

  // ── OLVIDÉ CONTRASEÑA ─────────────────────────────────────────────────

  toggleForgot(): void {
    this.forgotMode = !this.forgotMode;
    this.forgotEmail = '';
    this.forgotSent = false;
    this.forgotError = '';
  }

  submitForgotPassword(): void {
    if (!this.forgotEmail.trim()) {
      this.forgotError = 'Ingresa tu email.';
      return;
    }
    this.sendingForgot = true;
    this.forgotError = '';
    this.surveyService.requestPasswordReset(this.forgotEmail.trim())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.forgotSent = true;
          this.sendingForgot = false;
        },
        error: () => {
          this.forgotError = 'No se pudo enviar la solicitud. Intenta de nuevo.';
          this.sendingForgot = false;
        }
      });
  }

  // ── CAMBIO DE CONTRASEÑA OBLIGATORIO ──────────────────────────────────

  async doChangePassword(): Promise<void> {
    this.changePasswordError = '';
    if (this.newPassword.length < 6) {
      this.changePasswordError = 'La contraseña debe tener al menos 6 caracteres.';
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.changePasswordError = 'Las contraseñas no coinciden.';
      return;
    }
    this.changingPassword = true;
    try {
      await this.authService.changePassword(this.newPassword);
      await firstValueFrom(this.surveyService.clearMustChangePassword(this.token));
      this.mustChangePassword = false;
      this.newPassword = '';
      this.confirmPassword = '';
      this.loadSurveys();
      if (this.canManageStaff) await this.loadStaffData();
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      this.changePasswordError = msg?.includes('requires-recent-login')
        ? 'Sesion expirada. Cerrá sesion e iniciá de nuevo.'
        : 'No se pudo cambiar la contraseña.';
    } finally {
      this.changingPassword = false;
    }
  }

  // ── TAB CLIENTES ──────────────────────────────────────────────────────

  loadSurveys(): void {
    this.loading = true;
    this.error = '';
    this.selectedSurveyIds.clear();
    this.selectAll = false;
    if (!this.token) return;
    const isRoot = this.sessionUser?.role === 'root';
    this.surveyService.getSurveys(this.token, isRoot && this.showDeleted)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.surveys = data;
          for (const row of data) {
            // Solo actualizar drafts si no hay valores previos (preservar ediciones en progreso)
            if (this.commentsDraft[row.id] === undefined) {
              this.commentsDraft[row.id] = row.comments || '';
            }
            if (this.industriaDraft[row.id] === undefined) {
              this.industriaDraft[row.id] = row.industria || '';
            }
            if (this.nivelInteresDraft[row.id] === undefined) {
              this.nivelInteresDraft[row.id] = row.nivelInteres || '';
            }
          }
          this.loading = false;
        },
        error: () => {
          this.error = 'No se pudo cargar la lista de personas.';
          this.loading = false;
        }
      });
  }

  toggleShowDeleted(): void {
    this.showDeleted = !this.showDeleted;
    this.loadSurveys();
  }

  markAttended(row: SurveyRecord, attended: boolean): void {
    if (!this.sessionUser || this.savingId || !this.token) return;
    this.savingId = row.id;
    this.error = '';
    this.surveyService.updateAttention(row.id, {
      attended,
      attendedBy: this.sessionUser.displayName || this.sessionUser.email,
      comments: this.commentsDraft[row.id] || '',
      industria: this.industriaDraft[row.id] || '',
      nivelInteres: this.nivelInteresDraft[row.id] || '',
    }, this.token).subscribe({
      next: () => { this.savingId = ''; this.loadSurveys(); },
      error: () => { this.error = 'No se pudo actualizar el estado de atencion.'; this.savingId = ''; }
    });
  }

  get filteredSurveys(): SurveyRecord[] {
    let rows = this.surveys;

    // Filtros automáticos por rol (seguridad)
    if (this.sessionUser) {
      const userRole = this.sessionUser.role;

      // Advisors: solo su país y stand asignado
      if (userRole === 'advisor') {
        if (this.sessionUser.country) {
          rows = rows.filter(s => s.clientData?.country === this.sessionUser!.country);
        }
        if (this.sessionUser.stand) {
          rows = rows.filter(s => (s.stand || this.getStand(s.result)) === this.sessionUser!.stand);
        }
      }

      // Country-admins: solo su país asignado
      if (userRole === 'country-admin') {
        if (this.sessionUser.country) {
          rows = rows.filter(s => s.clientData?.country === this.sessionUser!.country);
        }
      }

      // Admin y root: acceso completo (sin filtros automáticos)
    }

    // Filtros básicos
    if (!this.showDeleted) rows = rows.filter(s => !s.deleted);
    if (this.filter === 'attended') rows = rows.filter(s => !!s.attended && !s.deleted);
    if (this.filter === 'pending') rows = rows.filter(s => !s.attended && !s.deleted);

    // Filtros manuales (solo aplican si el usuario tiene permisos para verlos)
    if (this.standFilter !== 'all' && !this.isAdvisor) {
      rows = rows.filter(s => (s.stand || this.getStand(s.result)) === this.standFilter);
    }
    if (this.countryFilter !== 'all' && !this.isAdvisor) {
      rows = rows.filter(s => s.clientData?.country === this.countryFilter);
    }
    if (this.industriaFilter !== 'all') {
      rows = rows.filter(s => s.industria === this.industriaFilter);
    }
    if (this.interesFilter !== 'all') {
      rows = rows.filter(s => s.nivelInteres === this.interesFilter);
    }

    return rows.slice().sort((a, b) => {
      const aMe = a.inAttentionBy === this.sessionUser?.uid ? 1 : 0;
      const bMe = b.inAttentionBy === this.sessionUser?.uid ? 1 : 0;
      return bMe - aMe;
    });
  }

  get canDeleteSurveys(): boolean {
    const r = this.sessionUser?.role;
    return r === 'root' || r === 'admin' || r === 'country-admin';
  }

  toggleSurveySelection(id: string): void {
    if (this.selectedSurveyIds.has(id)) {
      this.selectedSurveyIds.delete(id);
    } else {
      this.selectedSurveyIds.add(id);
    }
    this.selectAll = this.selectedSurveyIds.size === this.filteredSurveys.filter(s => !s.deleted).length;
  }

  toggleSelectAll(): void {
    this.selectAll = !this.selectAll;
    const deletable = this.filteredSurveys.filter(s => !s.deleted);
    if (this.selectAll) {
      deletable.forEach(s => this.selectedSurveyIds.add(s.id));
    } else {
      this.selectedSurveyIds.clear();
    }
  }

  isSurveySelected(id: string): boolean {
    return this.selectedSurveyIds.has(id);
  }

  deleteSelected(hard = false): void {
    if (!this.canDeleteSurveys || this.selectedSurveyIds.size === 0 || !this.token) return;
    const label = hard ? 'eliminar PERMANENTEMENTE' : 'marcar como eliminadas';
    if (!confirm(`¿Confirmas ${label} las ${this.selectedSurveyIds.size} encuesta(s) seleccionadas?`)) return;
    const ids = Array.from(this.selectedSurveyIds);
    ids.forEach(id => this.deletingIds.add(id));
    this.surveyService.deleteSurveysBulk({ ids, hard }, this.token).subscribe({
      next: () => { ids.forEach(id => this.deletingIds.delete(id)); this.loadSurveys(); },
      error: () => { this.error = 'No se pudo borrar las encuestas seleccionadas.'; ids.forEach(id => this.deletingIds.delete(id)); }
    });
  }

  deleteAll(hard = false): void {
    if (!this.canDeleteSurveys || !this.token) return;
    const label = hard ? 'ELIMINAR PERMANENTEMENTE TODAS' : 'marcar como eliminadas TODAS';
    if (!confirm(`¿Confirmas ${label} las encuestas?`)) return;
    this.loading = true;
    this.surveyService.deleteSurveysBulk({ all: true, hard }, this.token).subscribe({
      next: () => { this.loading = false; this.loadSurveys(); },
      error: () => { this.error = 'No se pudo borrar todas las encuestas.'; this.loading = false; }
    });
  }

  deleteSingle(row: SurveyRecord, hard = false): void {
    if (!this.canDeleteSurveys || !this.token) return;
    const label = hard ? 'eliminar PERMANENTEMENTE' : 'marcar como eliminada';
    if (!confirm(`¿Confirmas ${label} la encuesta de ${row.clientData?.nombre}?`)) return;
    this.deletingIds.add(row.id);
    this.surveyService.deleteSurvey(row.id, this.token, hard).subscribe({
      next: () => { this.deletingIds.delete(row.id); this.loadSurveys(); },
      error: () => { this.error = 'No se pudo borrar la encuesta.'; this.deletingIds.delete(row.id); }
    });
  }

  // ── CLAIM ─────────────────────────────────────────────────────────────

  isClaimedByOther(row: SurveyRecord): boolean {
    return !!row.inAttention && row.inAttentionBy !== this.sessionUser?.uid;
  }

  isClaimedByMe(row: SurveyRecord): boolean {
    return !!row.inAttention && row.inAttentionBy === this.sessionUser?.uid;
  }

  canInteract(row: SurveyRecord): boolean {
    if (!this.sessionUser) return false;

    const userRole = this.sessionUser.role;

    // Root y admin: acceso total
    if (userRole === 'root' || userRole === 'admin') return true;

    // Country-admin: solo su país
    if (userRole === 'country-admin') {
      if (this.sessionUser.country && row.clientData?.country !== this.sessionUser.country) {
        return false;
      }
      return !row.inAttention || row.inAttentionBy === this.sessionUser.uid;
    }

    // Advisor: solo su país y stand
    if (userRole === 'advisor') {
      if (this.sessionUser.country && row.clientData?.country !== this.sessionUser.country) {
        return false;
      }
      const rowStand = row.stand || this.getStand(row.result);
      if (this.sessionUser.stand && rowStand !== this.sessionUser.stand) {
        return false;
      }
      return !row.inAttention || row.inAttentionBy === this.sessionUser.uid;
    }

    return false;
  }

  claimSurvey(row: SurveyRecord, claim: boolean): void {
    if (!this.token) return;
    this.claimingId = row.id;
    this.error = '';
    this.surveyService.claimSurvey(row.id, claim, this.token).subscribe({
      next: () => { this.claimingId = ''; this.loadSurveys(); },
      error: (err) => {
        const msg = err?.error?.error;
        this.error = msg || (claim ? 'No se pudo reclamar el cliente.' : 'No se pudo liberar el cliente.');
        this.claimingId = '';
      }
    });
  }

  // ── TAB USUARIOS ──────────────────────────────────────────────────────

  get canCreateUsers(): boolean {
    const r = this.sessionUser?.role;
    return r === 'root' || r === 'admin' || r === 'country-admin';
  }

  get availableRolesForCreate(): StaffRole[] {
    const r = this.sessionUser?.role;
    if (r === 'root') return ['admin', 'country-admin', 'advisor'];
    if (r === 'admin') return ['country-admin', 'advisor'];
    return ['advisor'];
  }

  get needsCountryField(): boolean {
    return this.newUserRole === 'advisor' || this.newUserRole === 'country-admin';
  }

  get editNeedsCountryField(): boolean {
    return this.selectedRole === 'advisor' || this.selectedRole === 'country-admin';
  }

  async createUser(): Promise<void> {
    if (!this.canCreateUsers || !this.token) return;
    this.createUserError = '';
    this.createUserSuccess = '';
    if (!this.newUserEmail.trim()) { this.createUserError = 'El email es requerido.'; return; }
    if (this.newUserPassword.length < 6) { this.createUserError = 'La contraseña debe tener al menos 6 caracteres.'; return; }
    this.creatingUser = true;
    const payload: CreateUserPayload = {
      email: this.newUserEmail.trim(),
      password: this.newUserPassword,
      displayName: this.newUserDisplayName.trim(),
      role: this.newUserRole,
      stand: this.newUserRole === 'advisor' ? this.newUserStand : '',
      country: this.newUserCountry,
    };
    try {
      await firstValueFrom(this.surveyService.createUser(payload, this.token));
      this.createUserSuccess = `Usuario ${payload.email} creado. Deberá cambiar su contraseña al primer login.`;
      this.newUserEmail = '';
      this.newUserPassword = '';
      this.newUserDisplayName = '';
      this.newUserRole = 'advisor';
      this.newUserStand = 'A';
      this.newUserCountry = '';
      await this.loadStaffData();
    } catch (err: unknown) {
      const msg = (err as { error?: { error?: string } })?.error?.error;
      this.createUserError = msg || 'No se pudo crear el usuario.';
    } finally {
      this.creatingUser = false;
    }
  }

  editStaff(staff: StaffUser): void {
    this.selectedUid = staff.uid;
    this.selectedRole = staff.role;
    this.selectedStand = staff.stand || 'A';
    this.selectedCountry = staff.country || '';
    this.selectedActive = staff.active !== false;
    this.editingStaffUid = staff.uid;
    this.editingStaffEmail = staff.email;
  }

  cancelEditStaff(): void {
    this.editingStaffUid = '';
    this.editingStaffEmail = '';
    this.selectedUid = '';
  }

  async saveStaffAssignment(): Promise<void> {
    if (!this.canManageStaff || !this.selectedUid || !this.token) return;
    this.error = '';
    this.loading = true;
    const authUser = this.authUsers.find(u => u.uid === this.selectedUid);
    if (!authUser) { this.error = 'Selecciona un usuario valido.'; this.loading = false; return; }
    try {
      await firstValueFrom(this.surveyService.upsertStaffUser(this.selectedUid, {
        uid: this.selectedUid,
        email: authUser.email || '',
        displayName: authUser.displayName || authUser.email || this.selectedUid,
        role: this.selectedRole,
        stand: this.selectedRole === 'advisor' ? this.selectedStand : '',
        country: this.selectedCountry,
        active: this.selectedActive,
      }, this.token));
      await this.loadStaffData();
      this.editingStaffUid = '';
      this.editingStaffEmail = '';
      this.selectedUid = '';
      this.loading = false;
    } catch {
      this.error = 'No se pudo guardar la asignacion.';
      this.loading = false;
    }
  }

  // ── TAB SOLICITUDES ───────────────────────────────────────────────────

  loadResetRequests(): void {
    if (!this.token || !this.canManageStaff) return;
    this.surveyService.getPasswordResetRequests(this.token).subscribe({
      next: (data) => { this.resetRequests = data; },
      error: () => { this.error = 'No se pudieron cargar las solicitudes.'; }
    });
  }

  get pendingRequestsCount(): number {
    return this.resetRequests.filter(r => r.status === 'pending').length;
  }

  get pendingSurveysCount(): number {
    return this.surveys.filter(s => !s.attended && !s.deleted).length;
  }

  resolveRequest(id: string): void {
    if (!this.token) return;
    this.resolvingId = id;
    this.surveyService.resolvePasswordResetRequest(id, this.token).subscribe({
      next: () => { this.resolvingId = ''; this.loadResetRequests(); },
      error: () => { this.error = 'No se pudo resolver la solicitud.'; this.resolvingId = ''; }
    });
  }

  // ── TAB SATISFACCIÓN ─────────────────────────────────────────────────

  loadSatisfactionSurveys(): void {
    if (!this.token) return;
    this.loadingSatisfaction = true;
    this.surveyService.getSatisfactionSurveys(this.token).subscribe({
      next: (data) => { this.satisfactionSurveys = data; this.loadingSatisfaction = false; },
      error: () => { this.loadingSatisfaction = false; }
    });
  }

  satAnswerLabel(record: SatisfactionRecord, questionId: string): string {
    const q = this.satisfactionConfig.questions.find(sq => sq.id === questionId);
    const raw = record.answers?.[questionId];
    if (!raw) return '-';
    if (q?.type === 'single') {
      return q.options?.find(o => o.key === raw)?.text || raw;
    }
    return raw;
  }

  // ── HELPERS ───────────────────────────────────────────────────────────

  getStand(result: string): string {
    const stand = this.surveyConfig.stands.find(s => s.name === result);
    if (stand) return stand.standKey || stand.label?.slice(-1) || 'D';
    if (result?.startsWith('Modern')) return 'A';
    if (result?.startsWith('Aceler')) return 'B';
    if (result?.startsWith('Escala')) return 'C';
    return 'D';
  }

  getStandLabel(result: string): string {
    const stand = this.surveyConfig.stands.find(s => s.name === result);
    return stand ? stand.label : `Stand ${this.getStand(result)}`;
  }

  createdAtLabel(value: unknown): string {
    const parsed = this.parseDate(value);
    return parsed ? parsed.toLocaleString() : '-';
  }

  answerRows(row: SurveyRecord): Array<{ question: string; answer: string }> {
    const questions = [...this.surveyConfig.questions].sort((a, b) => a.order - b.order);
    return questions.map((q, idx) => {
      const value = row.answers?.[`q${idx + 1}`] || row.answers?.[q.id];
      const option = value ? q.options.find(o => o.key === value) : null;
      const label = option ? `${value} - ${option.text}` : (value ? value : 'Sin respuesta');
      return { question: q.title, answer: label };
    });
  }

  private parseDate(value: unknown): Date | null {
    if (!value) return null;
    if (typeof value === 'string' || typeof value === 'number') return new Date(value);
    if (typeof value === 'object' && value !== null) {
      const maybeSeconds = (value as { _seconds?: number; seconds?: number })._seconds
        ?? (value as { _seconds?: number; seconds?: number }).seconds;
      if (typeof maybeSeconds === 'number') return new Date(maybeSeconds * 1000);
    }
    return null;
  }

  get canManageStaff(): boolean {
    const r = this.sessionUser?.role;
    return r === 'root' || r === 'admin' || r === 'country-admin';
  }

  get canEditConfig(): boolean {
    return this.sessionUser?.role === 'root' || this.sessionUser?.role === 'admin';
  }

  get isAdvisor(): boolean {
    return this.sessionUser?.role === 'advisor';
  }

  get queueByStand(): Array<{ stand: string; label: string; pending: number; attended: number }> {
    let active = this.surveys.filter(s => !s.deleted);

    // Aplicar filtros de seguridad por rol (igual que filteredSurveys)
    if (this.sessionUser) {
      const userRole = this.sessionUser.role;

      // Advisors: solo su país y stand
      if (userRole === 'advisor') {
        if (this.sessionUser.country) {
          active = active.filter(s => s.clientData?.country === this.sessionUser!.country);
        }
        if (this.sessionUser.stand) {
          active = active.filter(s => (s.stand || this.getStand(s.result)) === this.sessionUser!.stand);
        }
      }

      // Country-admins: solo su país
      if (userRole === 'country-admin') {
        if (this.sessionUser.country) {
          active = active.filter(s => s.clientData?.country === this.sessionUser!.country);
        }
      }
    }

    const allStands = [
      ...this.surveyConfig.stands.map(s => ({
        key: s.standKey || s.label?.slice(-1) || s.id,
        label: s.label,
      })),
      { key: this.surveyConfig.hybrid.standKey || 'D', label: this.surveyConfig.hybrid.label },
    ];

    // Si es advisor, solo mostrar su stand
    const standsToShow = this.sessionUser?.role === 'advisor' && this.sessionUser.stand
      ? allStands.filter(s => s.key === this.sessionUser!.stand)
      : allStands;

    return standsToShow.map(({ key, label }) => ({
      stand: key,
      label,
      pending: active.filter(s => (s.stand || this.getStand(s.result)) === key && !s.attended).length,
      attended: active.filter(s => (s.stand || this.getStand(s.result)) === key && !!s.attended).length,
    }));
  }

  // ── TAB CONFIGURACIÓN: CLASIFICADOR ──────────────────────────────────

  loadConfig(): void {
    this.surveyService.getConfig().subscribe({
      next: (cfg) => {
        this.surveyConfig = cfg;
        this.configDraft = JSON.parse(JSON.stringify(cfg));
      },
      error: () => { this.configError = 'No se pudo cargar la configuración.'; }
    });
  }

  addStand(): void {
    const order = this.configDraft.stands.length;
    const letter = String.fromCharCode(65 + order);
    const newStand: StandConfig & { standKey: string } = {
      id: `s${Date.now()}`,
      label: `Stand ${letter}`,
      name: `Stand ${letter}`,
      icon: '📍',
      color: '#6B7280',
      gradient: 'linear-gradient(135deg, #6B7280, #9CA3AF)',
      order,
      standKey: letter,
    };
    this.configDraft = { ...this.configDraft, stands: [...this.configDraft.stands, newStand] };
  }

  removeStand(idx: number): void {
    const stands = [...this.configDraft.stands];
    stands.splice(idx, 1);
    stands.forEach((s, i) => { s.order = i; });
    this.configDraft = { ...this.configDraft, stands };
  }

  addQuestion(): void {
    const order = this.configDraft.questions.length;
    const newQ: QuestionConfig = {
      id: `q${Date.now()}`,
      order,
      title: 'Nueva pregunta',
      subtitle: '',
      options: [
        { key: 'A', text: '', scores: {} },
        { key: 'B', text: '', scores: {} },
        { key: 'C', text: '', scores: {} },
        { key: 'D', text: 'No lo tengo claro', scores: {} },
      ],
    };
    this.configDraft = { ...this.configDraft, questions: [...this.configDraft.questions, newQ] };
    this.expandedQuestionIdx = this.configDraft.questions.length - 1;
  }

  removeQuestion(idx: number): void {
    const questions = [...this.configDraft.questions];
    questions.splice(idx, 1);
    questions.forEach((q, i) => { q.order = i; });
    this.configDraft = { ...this.configDraft, questions };
    if (this.expandedQuestionIdx === idx) this.expandedQuestionIdx = null;
  }

  addOption(qIdx: number): void {
    const questions = JSON.parse(JSON.stringify(this.configDraft.questions)) as QuestionConfig[];
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const key = letters[questions[qIdx].options.length] || String(questions[qIdx].options.length + 1);
    questions[qIdx].options.push({ key, text: '', scores: {} });
    this.configDraft = { ...this.configDraft, questions };
  }

  removeOption(qIdx: number, oIdx: number): void {
    const questions = JSON.parse(JSON.stringify(this.configDraft.questions)) as QuestionConfig[];
    questions[qIdx].options.splice(oIdx, 1);
    this.configDraft = { ...this.configDraft, questions };
  }

  getOptionScore(opt: QuestionOption, standId: string): number {
    return opt.scores[standId] ?? 0;
  }

  setOptionScore(qIdx: number, oIdx: number, standId: string, value: string): void {
    const questions = JSON.parse(JSON.stringify(this.configDraft.questions)) as QuestionConfig[];
    const pts = parseInt(value, 10);
    if (isNaN(pts) || pts === 0) {
      delete questions[qIdx].options[oIdx].scores[standId];
    } else {
      questions[qIdx].options[oIdx].scores[standId] = pts;
    }
    this.configDraft = { ...this.configDraft, questions };
  }

  toggleQuestion(idx: number): void {
    this.expandedQuestionIdx = this.expandedQuestionIdx === idx ? null : idx;
  }

  async saveConfig(): Promise<void> {
    if (!this.token) return;
    this.savingConfig = true;
    this.configError = '';
    this.configSuccess = '';
    try {
      await firstValueFrom(this.surveyService.updateConfig(this.configDraft, this.token));
      this.surveyConfig = JSON.parse(JSON.stringify(this.configDraft));
      this.configSuccess = 'Configuración guardada correctamente.';
    } catch {
      this.configError = 'No se pudo guardar la configuración.';
    } finally {
      this.savingConfig = false;
    }
  }

  resetConfigDraft(): void {
    this.configDraft = JSON.parse(JSON.stringify(this.surveyConfig));
    this.configError = '';
    this.configSuccess = '';
  }

  // ── TAB CONFIGURACIÓN: SATISFACCIÓN ──────────────────────────────────

  loadSatisfactionConfig(): void {
    this.surveyService.getSatisfactionConfig().subscribe({
      next: (cfg) => {
        this.satisfactionConfig = cfg;
        this.satisfactionConfigDraft = JSON.parse(JSON.stringify(cfg));
      },
      error: () => { this.satisfactionConfigError = 'No se pudo cargar la configuración de satisfacción.'; }
    });
  }

  addSatQuestion(): void {
    const order = this.satisfactionConfigDraft.questions.length;
    const newQ: SatisfactionQuestion = {
      id: `sq${Date.now()}`,
      order,
      type: 'scale',
      title: 'Nueva pregunta',
      subtitle: '',
      scaleMin: 1,
      scaleMax: 5,
      scaleMinLabel: 'Muy malo',
      scaleMaxLabel: 'Excelente',
    };
    this.satisfactionConfigDraft = {
      ...this.satisfactionConfigDraft,
      questions: [...this.satisfactionConfigDraft.questions, newQ],
    };
    this.expandedSatQuestionIdx = this.satisfactionConfigDraft.questions.length - 1;
  }

  removeSatQuestion(idx: number): void {
    const questions = [...this.satisfactionConfigDraft.questions];
    questions.splice(idx, 1);
    questions.forEach((q, i) => { q.order = i; });
    this.satisfactionConfigDraft = { ...this.satisfactionConfigDraft, questions };
    if (this.expandedSatQuestionIdx === idx) this.expandedSatQuestionIdx = null;
  }

  toggleSatQuestion(idx: number): void {
    this.expandedSatQuestionIdx = this.expandedSatQuestionIdx === idx ? null : idx;
  }

  addSatOption(qIdx: number): void {
    const questions = JSON.parse(JSON.stringify(this.satisfactionConfigDraft.questions)) as SatisfactionQuestion[];
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const opts = questions[qIdx].options ?? [];
    const key = letters[opts.length] || String(opts.length + 1);
    questions[qIdx].options = [...opts, { key, text: '' }];
    this.satisfactionConfigDraft = { ...this.satisfactionConfigDraft, questions };
  }

  removeSatOption(qIdx: number, oIdx: number): void {
    const questions = JSON.parse(JSON.stringify(this.satisfactionConfigDraft.questions)) as SatisfactionQuestion[];
    questions[qIdx].options!.splice(oIdx, 1);
    this.satisfactionConfigDraft = { ...this.satisfactionConfigDraft, questions };
  }

  async saveSatisfactionConfig(): Promise<void> {
    if (!this.token) return;
    this.savingSatisfactionConfig = true;
    this.satisfactionConfigError = '';
    this.satisfactionConfigSuccess = '';
    try {
      await firstValueFrom(this.surveyService.updateSatisfactionConfig(this.satisfactionConfigDraft, this.token));
      this.satisfactionConfig = JSON.parse(JSON.stringify(this.satisfactionConfigDraft));
      this.satisfactionConfigSuccess = 'Configuración de satisfacción guardada correctamente.';
    } catch {
      this.satisfactionConfigError = 'No se pudo guardar la configuración de satisfacción.';
    } finally {
      this.savingSatisfactionConfig = false;
    }
  }

  resetSatisfactionConfigDraft(): void {
    this.satisfactionConfigDraft = JSON.parse(JSON.stringify(this.satisfactionConfig));
    this.satisfactionConfigError = '';
    this.satisfactionConfigSuccess = '';
  }

  // ── PRIVATE ───────────────────────────────────────────────────────────

  private async bootstrapSession(): Promise<void> {
    try {
      this.token = await this.authService.getIdToken(true);
      const me = await firstValueFrom(this.surveyService.getMe(this.token));
      this.sessionUser = me.user;
      this.loading = false;

      if (this.sessionUser.mustChangePassword) {
        this.mustChangePassword = true;
        return;
      }

      this.loadSurveys();
      this.loadConfig();
      this.loadSatisfactionConfig();
      if (this.canManageStaff) {
        await this.loadStaffData();
        this.loadResetRequests();
      }

      this.autoRefreshTimer = setInterval(() => {
        // No auto-refrescar si el usuario está interactuando con la página
        const hasActiveInput = document.activeElement?.tagName === 'INPUT' ||
                               document.activeElement?.tagName === 'TEXTAREA' ||
                               document.activeElement?.tagName === 'SELECT';

        if (!this.loading && !this.savingId && !this.claimingId && !hasActiveInput) {
          this.loadSurveys();
        }
      }, 30000);
    } catch {
      this.authError = 'Tu usuario no tiene rol asignado. Solicita acceso al root.';
      await this.authService.signOut();
      this.loading = false;
    }
  }

  private async loadStaffData(): Promise<void> {
    if (!this.token || !this.canManageStaff) return;
    try {
      const [staff, authUsers] = await Promise.all([
        firstValueFrom(this.surveyService.getStaffUsers(this.token)),
        firstValueFrom(this.surveyService.getAuthUsers(this.token)),
      ]);
      this.staffUsers = staff;
      this.authUsers = authUsers;
    } catch {
      this.error = 'No se pudo cargar gestion de usuarios.';
    }
  }
}
