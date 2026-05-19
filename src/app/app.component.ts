import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'App-web';
  /** Muestra el sidebar en todas las rutas excepto login y register */
  showSidebar: boolean = false;

  private readonly AUTH_ROUTES = ['/login', '/register'];

  constructor(private router: Router) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.showSidebar = !this.AUTH_ROUTES.some(r => event.url.startsWith(r));
      }
    });
  }
}
