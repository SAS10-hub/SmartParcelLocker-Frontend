import { Component } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminData } from '../../services/admin-data';

@Component({
  selector: 'app-admin-reports',
  imports: [DatePipe, NgClass, FormsModule],
  templateUrl: './admin-reports.html',
  styleUrl: './admin-reports.css'
})
export class AdminReports {

  activeTab: string = 'occupancy';
  errorMessage: string = '';

  // The four reports (null until loaded)
  occupancy: any = null;
  overdue: any = null;
  revenue: any = null;
  analytics: any = null;

  showAllStations: boolean = false;   // occupancy: top 10 or all
  revenueGroup: string = 'area';      // revenue: group by area or station

  constructor(private adminData: AdminData) { }

  ngOnInit() {
    this.loadOccupancy();
    this.loadOverdue();
    this.loadRevenue();
    this.loadAnalytics();
  }

  loadOccupancy() {
    this.adminData.getOccupancy().subscribe({
      next: (response: any) => this.occupancy = response,
      error: (err: any) => this.showError(err)
    });
  }

  loadOverdue() {
    this.adminData.getOverdue().subscribe({
      next: (response: any) => this.overdue = response,
      error: (err: any) => this.showError(err)
    });
  }

  // GET /admin/revenue?group_by=area|station
  loadRevenue() {
    this.adminData.getRevenue(this.revenueGroup).subscribe({
      next: (response: any) => this.revenue = response,
      error: (err: any) => this.showError(err)
    });
  }

  loadAnalytics() {
    this.adminData.getAnalytics().subscribe({
      next: (response: any) => this.analytics = response,
      error: (err: any) => this.showError(err)
    });
  }

  showError(err: any) {
    // e.g. 403 "Admin access required"
    this.errorMessage = err.error?.error || 'Could not load the reports.';
  }

  // Occupancy table: the busiest 10, or all of them
  visibleStations(): any[] {
    const all = this.occupancy?.stations || [];
    return this.showAllStations ? all : all.slice(0, 10);
  }

  // Width of a bar, as a % of the biggest value in the list
  barWidth(value: number, rows: any[], field: string): number {
    const max = Math.max(...rows.map((row: any) => row[field]), 1);
    return Math.round((value / max) * 100);
  }

  // Colour of an occupancy bar: green < 50%, yellow < 80%, red above
  occupancyClass(percent: number): string {
    if (percent >= 80) { return 'bg-danger'; }
    if (percent >= 50) { return 'bg-warning'; }
    return 'bg-success';
  }

  // 9 -> "09:00"
  hourLabel(hour: number): string {
    return (hour < 10 ? '0' + hour : hour) + ':00';
  }

  pounds(pence: number): string {
    return '£' + (pence / 100).toFixed(2);
  }
}