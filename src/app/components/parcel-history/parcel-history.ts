import { Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { SessionData } from '../../services/session-data';

/** Parcel history: deposits and collections of the logged-in user. */
@Component({
  selector: 'app-parcel-history',
  imports: [DatePipe],
  templateUrl: './parcel-history.html',
  styleUrl: './parcel-history.css'
})
export class ParcelHistory {

  /** Parcel sessions on the current page. */
  sessions: any = [];
  /** Current page number. */
  page: number = 1;
  /** Number of pages from the API. */
  totalPages: number = 1;
  /** Shown when the history cannot be loaded. */
  errorMessage: string = '';

  /**
   * Creates the ParcelHistory and gives it the services it needs.
   * @param sessionData Loads the parcel history
   */
  constructor(private sessionData: SessionData) { }

  /** Loads the first page. */
  ngOnInit() {
    this.loadSessions();
  }

  /** GET /sessions?pn=...&ps=5 */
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

  /** Goes to the next page (if there is one). */
  nextPage() {
    if (this.page < this.totalPages) {
      this.page = this.page + 1;
      this.loadSessions();
    }
  }

  /** Goes to the previous page (if there is one). */
  previousPage() {
    if (this.page > 1) {
      this.page = this.page - 1;
      this.loadSessions();
    }
  }

  /**
   * Returns pence as pounds, e.g. 450 -> '£4.50'
   * @param pence Amount in pence
   * @returns Pence as pounds, e.g. 450 -> '£4.50'
   */
  pounds(pence: number): string {
    return '£' + (pence / 100).toFixed(2);
  }
}