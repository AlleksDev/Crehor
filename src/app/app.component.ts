import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { OfflineStateService } from './services/offline-state.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'App-web';
  /** Muestra el sidebar en todas las rutas excepto login y register */
  showSidebar: boolean = false;
  isOffline: boolean = false;
  private offlineSub: Subscription | null = null;

  private readonly AUTH_ROUTES = ['/login', '/register'];

  constructor(
    private router: Router,
    private offlineState: OfflineStateService
  ) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.showSidebar = !this.AUTH_ROUTES.some(r => event.url.startsWith(r));
      }
    });
  }

  ngOnInit(): void {
    this.offlineSub = this.offlineState.isOffline$.subscribe(
      status => this.isOffline = status
    );
  }

  ngOnDestroy(): void {
    if (this.offlineSub) {
      this.offlineSub.unsubscribe();
    }
  }
}
