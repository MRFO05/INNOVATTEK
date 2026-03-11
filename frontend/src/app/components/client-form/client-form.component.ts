import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientData, COUNTRIES } from '../../services/survey.service';

const STORAGE_KEY = 'innovattek_client';

@Component({
  selector: 'app-client-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './client-form.component.html',
  styleUrls: ['./client-form.component.css']
})
export class ClientFormComponent implements OnInit {
  @Input() mode: 'classifier' | 'satisfaction' = 'classifier';
  @Output() formSubmitted = new EventEmitter<ClientData>();
  @Output() back = new EventEmitter<void>();

  readonly countries = COUNTRIES;

  data: ClientData = {
    nombre: '',
    empresa: '',
    cargo: '',
    email: '',
    country: '',
  };

  ngOnInit() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        this.data = { ...this.data, ...JSON.parse(saved) };
      }
    } catch {}
  }

  get badgeText(): string {
    return this.mode === 'satisfaction' ? 'Encuesta de Satisfacción' : 'Diagnóstico Express';
  }

  get subtitleText(): string {
    return this.mode === 'satisfaction'
      ? 'Compartí tu experiencia y ayudanos a mejorar.'
      : 'Identificá tu perfil en menos de 1 minuto y te derivamos al stand ideal.';
  }

  get submitLabel(): string {
    return this.mode === 'satisfaction' ? 'Comenzar encuesta' : 'Comenzar cuestionario';
  }

  onSubmit() {
    if (this.data.nombre && this.data.empresa && this.data.country) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data)); } catch {}
      this.formSubmitted.emit({ ...this.data });
    }
  }
}
