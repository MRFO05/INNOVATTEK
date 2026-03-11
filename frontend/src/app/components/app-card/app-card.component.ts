import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MarketplaceApp, MarketplaceService } from '../../services/marketplace.service';

@Component({
  selector: 'app-app-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app-card.component.html',
  styleUrls: ['./app-card.component.css']
})
export class AppCardComponent {
  @Input() app!: MarketplaceApp;

  showVideo = false;

  constructor(
    private sanitizer: DomSanitizer,
    private marketplaceService: MarketplaceService
  ) {}

  get videoEmbedUrl(): SafeResourceUrl | null {
    if (!this.app?.videoUrl) return null;

    const embedUrl = this.marketplaceService.getYouTubeEmbedUrl(this.app.videoUrl);
    return embedUrl ? this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl) : null;
  }

  get videoThumbnail(): string {
    if (!this.app?.videoUrl) return '';
    return this.marketplaceService.getYouTubeThumbnail(this.app.videoUrl);
  }

  toggleVideo(): void {
    this.showVideo = !this.showVideo;
  }

  openDemo(): void {
    if (this.app?.demoUrl) {
      window.open(this.app.demoUrl, '_blank');
    }
  }

  hasDemo(): boolean {
    return !!(this.app?.demoUrl);
  }

  hasVideo(): boolean {
    return !!(this.app?.videoUrl);
  }
}