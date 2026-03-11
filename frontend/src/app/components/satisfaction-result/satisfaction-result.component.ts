import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-satisfaction-result',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './satisfaction-result.component.html',
  styleUrls: ['./satisfaction-result.component.css']
})
export class SatisfactionResultComponent {
  @Output() restart = new EventEmitter<void>();
}
