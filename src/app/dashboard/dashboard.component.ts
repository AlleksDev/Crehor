import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { GruposService } from '../grupos/services/grupos.service';
import { ProfesorService } from '../profesores/services/profesor.service';
import { MateriaService } from '../materias/materia.service';
import { EspecialidadService } from '../profesores/services/especialidad.service';
import { HorarioService } from '../horario/services/horario.service';
import { Igrupo } from '../grupos/interfaces/igrupo';
import { Iprofesor } from '../profesores/interfaces/Iprofesor';
import { Imateria } from '../materias/interfaces/imateria';
import { Iespecialidad } from '../profesores/interfaces/iespecialidad';
import { IHorarioShow } from '../horario/interfaces/i-horario-show';
import { ColorMateriaService } from '../shared/color-materia.service';
import { DIAS } from '../shared/tablero.component';

interface Tramo { materia: string; horas: number; }
interface Carga { nombre: string; total: number; tramos: Tramo[]; }
interface Celda { total: number; detalle: string; }

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private static visto = false;
  /** Las barras solo se animan en la primera visita; después el dato aparece de inmediato */
  readonly primera = !DashboardComponent.visto;
  readonly dias = DIAS;
  loading = true;
  fallo = false;
  todayDate: Date = new Date();

  grupos: Igrupo[] = [];
  profesores: Iprofesor[] = [];
  materias: Imateria[] = [];

  grados: { grado: number; grupos: Igrupo[]; listos: number }[] = [];
  especialidades: { nombre: string; total: number }[] = [];
  maxEspecialidad = 1;

  cargas: Carga[] = [];
  escalaCarga: number[] = [];
  maxCarga = 1;
  leyenda: string[] = [];

  ocupacion: Celda[][] = [];
  maxOcupacion = 0;
  pico = '';

  constructor(
    private grpService: GruposService,
    private profService: ProfesorService,
    private matService: MateriaService,
    private espService: EspecialidadService,
    private horService: HorarioService,
    private router: Router,
    public color: ColorMateriaService
  ) {}

  ngOnInit(): void {
    DashboardComponent.visto = true;
    this.cargar();
  }

  cargar(): void {
    this.loading = true;
    this.fallo = false;
    forkJoin({
      grupos: this.grpService.getAll(),
      profesores: this.profService.getAll(),
      materias: this.matService.getAll(),
      especialidades: this.espService.getAll()
    }).pipe(
      switchMap(cat => {
        const conHorario: Igrupo[] = (cat.grupos || []).filter((g: Igrupo) => g.hasSchedule);
        const horarios = conHorario.length
          ? forkJoin(conHorario.map(g => this.horService.getHorario(g.id.toString())))
          : of([] as IHorarioShow[][]);
        return forkJoin({ cat: of(cat), conHorario: of(conHorario), horarios });
      })
    ).subscribe({
      next: ({ cat, conHorario, horarios }) => {
        this.grupos = cat.grupos || [];
        // El id 16 es la cuenta de coordinación, no un docente
        this.profesores = (cat.profesores || []).filter((p: Iprofesor) => p.id !== 16);
        this.materias = cat.materias || [];
        this.calcularGrados();
        this.calcularEspecialidades(cat.especialidades || []);
        this.calcularSemana(conHorario, horarios);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar el panel:', err);
        this.fallo = true;
        this.loading = false;
      }
    });
  }

  private calcularGrados(): void {
    const mapa = new Map<number, Igrupo[]>();
    this.grupos.forEach(g => mapa.set(g.grade, [...(mapa.get(g.grade) || []), g]));
    this.grados = [...mapa].sort((a, b) => a[0] - b[0]).map(([grado, grupos]) => ({
      grado,
      grupos: grupos.sort((a, b) => a.group.localeCompare(b.group)),
      listos: grupos.filter(g => g.hasSchedule).length
    }));
  }

  private calcularEspecialidades(lista: Iespecialidad[]): void {
    this.especialidades = lista
      .map(e => ({ nombre: e.name, total: this.profesores.filter(p => Number(p.specialism) === e.id).length }))
      .sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre));
    this.maxEspecialidad = Math.max(1, ...this.especialidades.map(e => e.total));
  }

  private calcularSemana(grupos: Igrupo[], horarios: IHorarioShow[][]): void {
    const porCelda: string[][][] = Array.from({ length: 10 }, () => Array.from({ length: 5 }, () => [] as string[]));
    const porDocente = new Map<string, Map<string, number>>();
    this.profesores.forEach(p => porDocente.set(`${p.name} ${p.lastname}`, new Map()));

    // La API no envía las horas del grupo: se cuentan de su horario
    grupos.forEach((g, i) => g.hours = horarios[i].length);

    horarios.forEach((h, i) => h.forEach(b => {
      porCelda[b.hour - 1]?.[b.day - 1]?.push(`${grupos[i].grade}°${grupos[i].group}: ${b.subject}`);
      const m = porDocente.get(b.teacher) || new Map<string, number>();
      m.set(b.subject, (m.get(b.subject) || 0) + 1);
      porDocente.set(b.teacher, m);
    }));

    this.maxOcupacion = Math.max(0, ...porCelda.flat().map(c => c.length));
    let ultima = 0;
    porCelda.forEach((f, i) => { if (f.some(c => c.length)) ultima = i; });
    this.ocupacion = porCelda.slice(0, Math.max(ultima + 1, 6)).map((fila, f) => fila.map((c, d) => ({
      total: c.length,
      detalle: `${this.dias[d]} ${f + 7}:00\n` + (c.length ? c.join('\n') : 'Sin clases')
    })));

    const porDia = this.dias.map((_, d) => porCelda.reduce((s, f) => s + f[d].length, 0));
    const max = Math.max(...porDia);
    const cargados = this.dias.filter((_, d) => porDia[d] === max && max > 0);
    this.pico = cargados.length === 1 ? `${cargados[0]} es el día con más clases: ${max} horas.` : '';

    this.cargas = [...porDocente].map(([nombre, m]) => ({
      nombre,
      tramos: [...m].map(([materia, horas]) => ({ materia, horas })).sort((a, b) => b.horas - a.horas),
      total: [...m.values()].reduce((s, n) => s + n, 0)
    })).sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre));

    const mayor = Math.max(1, ...this.cargas.map(c => c.total));
    const paso = mayor <= 10 ? 2 : mayor <= 25 ? 5 : 10;
    this.maxCarga = Math.ceil(mayor / paso) * paso;
    this.escalaCarga = Array.from({ length: this.maxCarga / paso + 1 }, (_, i) => i * paso);
    this.leyenda = [...new Set(this.cargas.flatMap(c => c.tramos.map(t => t.materia)))];
  }

  get pendientes(): Igrupo[] { return this.grupos.filter(g => !g.hasSchedule); }

  get titular(): string {
    const p = this.pendientes.length;
    if (!this.grupos.length) return 'Registra tu primer grupo para empezar';
    if (!p) return 'Todos los grupos tienen horario';
    return p === 1 ? 'Falta el horario de 1 grupo' : `Faltan los horarios de ${p} grupos`;
  }

  /** Escalón de color, de 0 (sin clases) a 4 (la hora más ocupada) */
  nivel(n: number): number {
    return this.maxOcupacion ? Math.ceil((n / this.maxOcupacion) * 4) : 0;
  }

  abrir(g: Igrupo): void {
    localStorage.setItem('group', g.id.toString());
    this.router.navigate(g.hasSchedule ? ['/horario', g.id] : ['/addmat']);
  }
}
