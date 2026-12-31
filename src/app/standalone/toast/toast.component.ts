import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../services/toast.service';
import { Observable } from 'rxjs';
import { SalidaDirective } from '../../shared/salida.directive';
import { IconoComponent } from '../../shared/icono.component';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule, IconoComponent, SalidaDirective],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.css'
})
export class ToastComponent implements OnInit {
  toasts$: Observable<Toast[]>;

  constructor(private toastService: ToastService) {
    this.toasts$ = this.toastService.toasts$;
  }

  ngOnInit(): void {}

  remove(id: number): void {
    this.toastService.remove(id);
  }

  getIcon(type: Toast['type']): string {
    switch (type) {
      case 'success':
        return 'ok-circulo';
      case 'error':
        return 'error';
      case 'warning':
        return 'alerta';
      case 'info':
      default:
        return 'info';
    }
  }

  porId(_: number, t: { id: number | string }): number | string {
    return t.id;
  }
}
