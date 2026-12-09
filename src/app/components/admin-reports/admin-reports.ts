import { Component } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminData } from '../../services/admin-data';

/** Admin reports in four tabs: occupancy, overdue parcels, revenue and usage. */
@Component({
  selector: 'app-admin-reports',
  imports: [DatePipe, NgClass, FormsModule],
  templateUrl: './admin-reports.html',
  styleUrl: './admin-reports.css'
})
export class AdminReports {

  /** Tab being shown. */
  activeTab: string = 'occupancy';
  /** Shown when a report cannot be loaded. */
  errorMessage: string = '';

  /** The four reports (null until loaded) */
  occupancy: any = null;
  /** Overdue parcels report. */
  overdue: any = null;
  /** Revenue report. */
  revenue: any = null;
  /** Usage report (by hour, weekday and size). */
  analytics: any = null;

  /** occupancy: top 10 or all */
  showAllStations: boolean = false;
  /** revenue: group by area or station */
  revenueGroup: string = 'area';

  /**
   * Creates the AdminReports and gives it the services it needs.
   * @param adminData Loads the reports
   */
  constructor(private adminData: AdminData) { }

  /** Loads all four reports. */
  ngOnInit() {
    this.loadOccupancy();
    this.loadOverdue();
    this.loadRevenue();
    this.loadAnalytics();
  }

  /** GET /admin/occupancy */
  loadOccupancy() {
    this.adminData.getOccupancy().subscribe({
      next: (response: any) => this.occupancy = response,
      error: (err: any) => this.showError(err)
    });
  }

  /** GET /admin/overdue */
  loadOverdue() {
    this.adminData.getOverdue().subscribe({
      next: (response: any) => this.overdue = response,
      error: (err: any) => this.showError(err)
    });
  }

  /** GET /admin/revenue?group_by=area|station */
  loadRevenue() {
    this.adminData.getRevenue(this.revenueGroup).subscribe({
      next: (response: any) => this.revenue = response,
      error: (err: any) => this.showError(err)
    });
  }

  /** GET /admin/analytics */
  loadAnalytics() {
    this.adminData.getAnalytics().subscribe({
      next: (response: any) => this.analytics = response,
      error: (err: any) => this.showError(err)
    });
  }

  /**
   * Shows the API's error message (e.g. 403 Admin access required).
   * @param err Error from the API
   */
  showError(err: any) {
    // e.g. 403 "Admin access required"
    this.errorMessage = err.error?.error || 'Could not load the reports.';
  }

  /** Occupancy table: the busiest 10, or all of them */
  visibleStations(): any[] {
    const all = this.occupancy?.stations || [];
    return this.showAllStations ? all : all.slice(0, 10);
  }

  /**
   * Width of a bar, as a % of the biggest value in the list
   * @param value Value to search
   * @param rows Rows of the report
   * @param field Field to compare
   */
  barWidth(value: number, rows: any[], field: string): number {
    const max = Math.max(...rows.map((row: any) => row[field]), 1);
    return Math.round((value / max) * 100);
  }

  /**
   * Colour of an occupancy bar: green < 50%, yellow < 80%, red above
   * @param percent Percentage (0-100)
   */
  occupancyClass(percent: number): string {
    if (percent >= 80) { return 'bg-danger'; }
    if (percent >= 50) { return 'bg-warning'; }
    return 'bg-success';
  }

  /**
   * 9 -> "09:00"
   * @param hour Hour (UTC)
   */
  hourLabel(hour: number): string {
    return (hour < 10 ? '0' + hour : hour) + ':00';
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