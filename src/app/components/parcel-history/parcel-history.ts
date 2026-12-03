import { Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { SessionData } from '../../services/session-data';

@Component({
  selector: 'app-parcel-history',
  imports: [DatePipe],
  templateUrl: './parcel-history.html',
  styleUrl: './parcel-history.css'
})
export class ParcelHistory {

  sessions: any = [];
  page: number = 1;
  totalPages: number = 1;
  errorMessage: string = '';

  constructor(private sessionData: SessionData) { }

  ngOnInit() {
    this.loadSessions();
  }

  // GET /sessions?pn=...&ps=5
  loadSessions() {
    this.sessionData.getMySessions(this.page).subscribe({
      next: (response: any) => {
        this.sessions = response.sessions;
        this.totalPages = response.total_pages;
      },
      error: (err: any) => {
        this.errorMessage = err.error?.error || 'Could not load your parcel history.';
      }
    });
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.page = this.page + 1;
      this.loadSessions();
    }
  }

  previousPage() {
    if (this.page > 1) {
      this.page = this.page - 1;
      this.loadSessions();
    }
  }

  pounds(pence: number): string {
    return '£' + (pence / 100).toFixed(2);
  }
}