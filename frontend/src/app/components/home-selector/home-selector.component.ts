import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type SurveyMode = 'classifier' | 'satisfaction' | 'marketplace';

@Component({
  selector: 'app-home-selector',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home-selector.component.html',
  styleUrls: ['./home-selector.component.css']
})
export class HomeSelectorComponent {
  @Output() selected = new EventEmitter<SurveyMode>();
}
