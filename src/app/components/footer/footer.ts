import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

/** Footer shown on every page. */
@Component({
  selector: 'app-footer',
  imports: [RouterModule],
  templateUrl: './footer.html',
  styleUrl: './footer.css'
})
export class Footer {
  /** Current year for the copyright line. */
  year: number = new Date().getFullYear();
}