import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

/** Home page: headline, links to search, and a short 'how it works' section. */
@Component({
  selector: 'app-home',
  imports: [RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home { }