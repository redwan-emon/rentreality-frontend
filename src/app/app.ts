import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from './services/toast';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('rentreality-frontend');
  readonly toast = inject(Toast);
}
