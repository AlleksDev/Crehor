import { Component } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'App-web';
  /** Muestra la navegación en todas las rutas excepto portada, login y registro */
  showSidebar: boolean = false;

  private readonly RUTAS_SIN_MENU = ['/', '/login', '/register'];

  constructor(private router: Router, scroller: ViewportScroller) {
    scroller.setOffset([0, 76]);
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        const ruta = event.urlAfterRedirects.split(/[?#]/)[0] || '/';
        this.showSidebar = !this.RUTAS_SIN_MENU.includes(ruta);
      }
    });
  }
}
