import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class OfflineDbService {
  private readonly KEYS = {
    PROFESORES: 'crehor_profesores',
    MATERIAS: 'crehor_materias',
    GRUPOS: 'crehor_grupos',
    ESPECIALIDADES: 'crehor_especialidades',
    HORARIOS: 'crehor_horarios',
    USERS: 'crehor_users'
  };

  // Seed Data: Catálogo de especialidades
  private readonly seedEspecialidades = [
    { id: 1, name: 'Sistemas Computacionales' },
    { id: 2, name: 'Ciencias Básicas' },
    { id: 3, name: 'Diseño Gráfico y UI/UX' },
    { id: 4, name: 'Inteligencia Artificial' }
  ];

  // Seed Data: Profesores iniciales
  private readonly seedProfesores = [
    { id: 16, name: 'Coordinador', lastname: 'General', phone: '555-0100', specialism: 1, degree: 'Doctorado' },
    { id: 2, name: 'María', lastname: 'González', phone: '555-0102', specialism: 1, degree: 'Maestría' },
    { id: 3, name: 'Carlos', lastname: 'Ramírez', phone: '555-0103', specialism: 2, degree: 'Doctorado' },
    { id: 4, name: 'Ana', lastname: 'Torres', phone: '555-0104', specialism: 4, degree: 'Maestría' },
    { id: 5, name: 'Roberto', lastname: 'Díaz', phone: '555-0105', specialism: 3, degree: 'Licenciatura' },
    { id: 6, name: 'Sofía', lastname: 'Morales', phone: '555-0106', specialism: 2, degree: 'Maestría' },
    { id: 7, name: 'Luis', lastname: 'Herrera', phone: '555-0107', specialism: 1, degree: 'Doctorado' }
  ];

  // Seed Data: Materias iniciales
  private readonly seedMaterias = [
    { id: 101, name: 'Fundamentos de Programación', credits: 10, hours: 6, grade: 1, state: true },
    { id: 102, name: 'Estructuras de Datos', credits: 10, hours: 6, grade: 2, state: true },
    { id: 103, name: 'Bases de Datos Avanzadas', credits: 10, hours: 6, grade: 3, state: true },
    { id: 104, name: 'Cálculo Diferencial e Integral', credits: 8, hours: 5, grade: 1, state: true },
    { id: 105, name: 'Diseño de Interfaces UI/UX', credits: 8, hours: 4, grade: 2, state: true },
    { id: 106, name: 'Introducción a Machine Learning', credits: 12, hours: 6, grade: 4, state: true }
  ];

  // Seed Data: Grupos iniciales
  private readonly seedGrupos = [
    { id: 1, grade: 1, group: 'A', hasSchedule: true, status: 'Activo', startDate: '12 de enero', hours: 11, teachers: 2 },
    { id: 2, grade: 2, group: 'A', hasSchedule: true, status: 'Activo', startDate: '12 de enero', hours: 10, teachers: 2 },
    { id: 3, grade: 3, group: 'A', hasSchedule: false, status: 'Inactivo', startDate: '12 de enero', hours: null, teachers: null },
    { id: 4, grade: 1, group: 'B', hasSchedule: true, status: 'Activo', startDate: '12 de enero', hours: 11, teachers: 2 },
    { id: 5, grade: 2, group: 'B', hasSchedule: true, status: 'Activo', startDate: '12 de enero', hours: 10, teachers: 2 },
    { id: 6, grade: 4, group: 'A', hasSchedule: false, status: 'Inactivo', startDate: '12 de enero', hours: null, teachers: null }
  ];

  // Seed Data: Horarios iniciales
  private readonly seedHorarios = {
    // Grupo 1: 1o A
    '1': [
      { day: 1, hour: 1, teacherId: 2, subjectId: 101 }, // Lunes 7am Prog
      { day: 1, hour: 2, teacherId: 2, subjectId: 101 }, 
      { day: 2, hour: 3, teacherId: 3, subjectId: 104 }, // Martes 9am Cálculo
      { day: 2, hour: 4, teacherId: 3, subjectId: 104 }, 
      { day: 3, hour: 1, teacherId: 2, subjectId: 101 }, // Miércoles 7am Prog
      { day: 3, hour: 2, teacherId: 2, subjectId: 101 },
      { day: 4, hour: 3, teacherId: 3, subjectId: 104 }, // Jueves 9am Cálculo
      { day: 4, hour: 4, teacherId: 3, subjectId: 104 },
      { day: 5, hour: 5, teacherId: 3, subjectId: 104 }, // Viernes 11am Cálculo
      { day: 5, hour: 1, teacherId: 2, subjectId: 101 }, // Viernes 7am Prog
      { day: 5, hour: 2, teacherId: 2, subjectId: 101 }
    ],
    // Grupo 2: 2o A
    '2': [
      { day: 1, hour: 3, teacherId: 2, subjectId: 102 }, // Lunes 9am Estructuras
      { day: 1, hour: 4, teacherId: 2, subjectId: 102 },
      { day: 2, hour: 1, teacherId: 5, subjectId: 105 }, // Martes 7am UI/UX
      { day: 2, hour: 2, teacherId: 5, subjectId: 105 },
      { day: 3, hour: 3, teacherId: 2, subjectId: 102 }, // Miércoles 9am Estructuras
      { day: 3, hour: 4, teacherId: 2, subjectId: 102 },
      { day: 4, hour: 1, teacherId: 5, subjectId: 105 }, // Jueves 7am UI/UX
      { day: 4, hour: 2, teacherId: 5, subjectId: 105 },
      { day: 5, hour: 3, teacherId: 2, subjectId: 102 }, // Viernes 9am Estructuras
      { day: 5, hour: 4, teacherId: 2, subjectId: 102 }
    ],
    // Grupo 4: 1o B
    '4': [
      { day: 1, hour: 1, teacherId: 3, subjectId: 104 },
      { day: 1, hour: 2, teacherId: 3, subjectId: 104 },
      { day: 1, hour: 3, teacherId: 7, subjectId: 101 },
      { day: 1, hour: 4, teacherId: 7, subjectId: 101 },
      { day: 3, hour: 1, teacherId: 3, subjectId: 104 },
      { day: 3, hour: 2, teacherId: 3, subjectId: 104 },
      { day: 3, hour: 3, teacherId: 7, subjectId: 101 },
      { day: 3, hour: 4, teacherId: 7, subjectId: 101 },
      { day: 5, hour: 1, teacherId: 7, subjectId: 101 },
      { day: 5, hour: 2, teacherId: 7, subjectId: 101 },
      { day: 5, hour: 3, teacherId: 3, subjectId: 104 }
    ],
    // Grupo 5: 2o B
    '5': [
      { day: 1, hour: 2, teacherId: 5, subjectId: 105 },
      { day: 1, hour: 3, teacherId: 5, subjectId: 105 },
      { day: 2, hour: 1, teacherId: 7, subjectId: 102 },
      { day: 2, hour: 2, teacherId: 7, subjectId: 102 },
      { day: 3, hour: 2, teacherId: 5, subjectId: 105 },
      { day: 3, hour: 3, teacherId: 5, subjectId: 105 },
      { day: 4, hour: 1, teacherId: 7, subjectId: 102 },
      { day: 4, hour: 2, teacherId: 7, subjectId: 102 },
      { day: 5, hour: 4, teacherId: 7, subjectId: 102 },
      { day: 5, hour: 5, teacherId: 7, subjectId: 102 }
    ]
  };

  // Seed Data: Cuentas de usuario de prueba
  private readonly seedUsers = [
    { username: 'admin@crehor.com', password: 'admin123', userId: 1, teachId: 16 },
    { username: 'maria@crehor.com', password: 'maria123', userId: 2, teachId: 2 },
    { username: 'carlos@crehor.com', password: 'carlos123', userId: 3, teachId: 3 }
  ];

  constructor() {
    this.initDatabase();
  }

  /**
   * Inicializa las tablas del localStorage con los datos semilla si no existen.
   */
  private initDatabase(): void {
    if (!localStorage.getItem(this.KEYS.ESPECIALIDADES)) {
      localStorage.setItem(this.KEYS.ESPECIALIDADES, JSON.stringify(this.seedEspecialidades));
    }
    if (!localStorage.getItem(this.KEYS.PROFESORES)) {
      localStorage.setItem(this.KEYS.PROFESORES, JSON.stringify(this.seedProfesores));
    }
    if (!localStorage.getItem(this.KEYS.MATERIAS)) {
      localStorage.setItem(this.KEYS.MATERIAS, JSON.stringify(this.seedMaterias));
    }
    if (!localStorage.getItem(this.KEYS.GRUPOS)) {
      localStorage.setItem(this.KEYS.GRUPOS, JSON.stringify(this.seedGrupos));
    }
    if (!localStorage.getItem(this.KEYS.HORARIOS)) {
      localStorage.setItem(this.KEYS.HORARIOS, JSON.stringify(this.seedHorarios));
    }
    if (!localStorage.getItem(this.KEYS.USERS)) {
      localStorage.setItem(this.KEYS.USERS, JSON.stringify(this.seedUsers));
    }
  }

  // --- CRUD ESPECIALIDADES ---
  getSpecialisms(): any[] {
    return JSON.parse(localStorage.getItem(this.KEYS.ESPECIALIDADES) || '[]');
  }

  // --- CRUD PROFESORES ---
  getTeachers(): any[] {
    return JSON.parse(localStorage.getItem(this.KEYS.PROFESORES) || '[]');
  }

  addTeacher(profesor: any, password?: string): any {
    const profesores = this.getTeachers();
    const newId = profesores.length > 0 ? Math.max(...profesores.map(p => p.id)) + 1 : 1;
    const newProfesor = { ...profesor, id: newId };
    profesores.push(newProfesor);
    localStorage.setItem(this.KEYS.PROFESORES, JSON.stringify(profesores));

    // Si viene password, registrar un usuario correspondiente
    if (password) {
      const users = JSON.parse(localStorage.getItem(this.KEYS.USERS) || '[]');
      const email = `${profesor.name.toLowerCase()}@crehor.com`;
      users.push({
        username: email,
        password: password,
        userId: users.length + 1,
        teachId: newId
      });
      localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
      return { ...newProfesor, username: email };
    }

    return newProfesor;
  }

  editTeacher(id: number, updatedProfesor: any): any {
    const profesores = this.getTeachers();
    const idx = profesores.findIndex(p => p.id === id);
    if (idx !== -1) {
      profesores[idx] = { ...profesores[idx], ...updatedProfesor };
      localStorage.setItem(this.KEYS.PROFESORES, JSON.stringify(profesores));
      return profesores[idx];
    }
    throw new Error('Profesor no encontrado');
  }

  deleteTeacher(id: number): void {
    let profesores = this.getTeachers();
    profesores = profesores.filter(p => p.id !== id);
    localStorage.setItem(this.KEYS.PROFESORES, JSON.stringify(profesores));
  }

  // --- CRUD MATERIAS ---
  getSubjects(): any[] {
    return JSON.parse(localStorage.getItem(this.KEYS.MATERIAS) || '[]');
  }

  addSubject(materia: any): any {
    const materias = this.getSubjects();
    const newId = materias.length > 0 ? Math.max(...materias.map(m => m.id)) + 1 : 101;
    const newMateria = { ...materia, id: newId, state: true };
    materias.push(newMateria);
    localStorage.setItem(this.KEYS.MATERIAS, JSON.stringify(materias));
    return newMateria;
  }

  editSubject(id: number, updatedMateria: any): any {
    const materias = this.getSubjects();
    const idx = materias.findIndex(m => m.id === id);
    if (idx !== -1) {
      materias[idx] = { ...materias[idx], ...updatedMateria };
      localStorage.setItem(this.KEYS.MATERIAS, JSON.stringify(materias));
      return materias[idx];
    }
    throw new Error('Materia no encontrada');
  }

  deleteSubject(id: number): void {
    let materias = this.getSubjects();
    materias = materias.filter(m => m.id !== id);
    localStorage.setItem(this.KEYS.MATERIAS, JSON.stringify(materias));
  }

  // --- CRUD GRUPOS ---
  getGroups(): any[] {
    return JSON.parse(localStorage.getItem(this.KEYS.GRUPOS) || '[]');
  }

  addGroup(grupo: any): any {
    const grupos = this.getGroups();
    const newId = grupos.length > 0 ? Math.max(...grupos.map(g => g.id)) + 1 : 1;
    const newGrupo = {
      ...grupo,
      id: newId,
      hasSchedule: false,
      status: 'Inactivo',
      startDate: '12 de enero',
      hours: null,
      teachers: null
    };
    grupos.push(newGrupo);
    localStorage.setItem(this.KEYS.GRUPOS, JSON.stringify(grupos));
    return newGrupo;
  }

  editGroup(id: number, updatedGrupo: any): any {
    const grupos = this.getGroups();
    const idx = grupos.findIndex(g => g.id === id);
    if (idx !== -1) {
      grupos[idx] = { ...grupos[idx], ...updatedGrupo };
      localStorage.setItem(this.KEYS.GRUPOS, JSON.stringify(grupos));
      return grupos[idx];
    }
    throw new Error('Grupo no encontrado');
  }

  deleteGroup(id: number): void {
    let grupos = this.getGroups();
    grupos = grupos.filter(g => g.id !== id);
    localStorage.setItem(this.KEYS.GRUPOS, JSON.stringify(grupos));

    // También eliminamos los horarios asociados a ese grupo
    const horariosMap = JSON.parse(localStorage.getItem(this.KEYS.HORARIOS) || '{}');
    if (horariosMap[id.toString()]) {
      delete horariosMap[id.toString()];
      localStorage.setItem(this.KEYS.HORARIOS, JSON.stringify(horariosMap));
    }
  }

  // --- CRUD HORARIOS ---
  getSchedules(groupId: string): any[] {
    const horariosMap = JSON.parse(localStorage.getItem(this.KEYS.HORARIOS) || '{}');
    const groupHorarios = horariosMap[groupId] || [];

    // Resolver relaciones de profesor y materia para el formato IHorarioShow
    const profesores = this.getTeachers();
    const materias = this.getSubjects();

    return groupHorarios.map((sch: any) => {
      const prof = profesores.find(p => p.id === sch.teacherId);
      const mat = materias.find(m => m.id === sch.subjectId);
      return {
        day: sch.day,
        hour: sch.hour,
        teacher: prof ? `${prof.name} ${prof.lastname}` : 'Profesor Desconocido',
        subject: mat ? mat.name : 'Materia Desconocida'
      };
    });
  }

  getSchedulesByTeacher(teacherId: string): any[] {
    const tId = parseInt(teacherId, 10);
    const horariosMap = JSON.parse(localStorage.getItem(this.KEYS.HORARIOS) || '{}');
    const result: any[] = [];
    const profesores = this.getTeachers();
    const materias = this.getSubjects();
    const grupos = this.getGroups();

    Object.keys(horariosMap).forEach(grpId => {
      const items = horariosMap[grpId] || [];
      const grupo = grupos.find(g => g.id.toString() === grpId);
      items.forEach((sch: any) => {
        if (sch.teacherId === tId) {
          const prof = profesores.find(p => p.id === sch.teacherId);
          const mat = materias.find(m => m.id === sch.subjectId);
          result.push({
            day: sch.day,
            hour: sch.hour,
            teacher: prof ? `${prof.name} ${prof.lastname}` : 'Profesor Desconocido',
            subject: mat ? mat.name : 'Materia Desconocida',
            group: grupo ? `${grupo.grade}°${grupo.group}` : ''
          });
        }
      });
    });
    return result;
  }

  saveSchedule(groupId: string, scheduleItems: any[]): void {
    const horariosMap = JSON.parse(localStorage.getItem(this.KEYS.HORARIOS) || '{}');
    horariosMap[groupId] = scheduleItems;
    localStorage.setItem(this.KEYS.HORARIOS, JSON.stringify(horariosMap));

    // Actualizar el estado del grupo
    const grupos = this.getGroups();
    const idx = grupos.findIndex(g => g.id.toString() === groupId);
    if (idx !== -1) {
      grupos[idx].hasSchedule = true;
      grupos[idx].status = 'Activo';
      grupos[idx].hours = scheduleItems.length; // calcular horas
      
      // Calcular profesores únicos asignados
      const teacherIds = new Set(scheduleItems.map(item => item.teacherId));
      grupos[idx].teachers = teacherIds.size;

      localStorage.setItem(this.KEYS.GRUPOS, JSON.stringify(grupos));
    }
  }

  // --- AUTENTICACIÓN ---
  login(username: string, password: string): any {
    const users = JSON.parse(localStorage.getItem(this.KEYS.USERS) || '[]');
    const user = users.find((u: any) => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
    if (user) {
      // Generar token JWT simulado y base64-url compatible
      const payload = {
        id: user.userId,
        teachId: user.teachId,
        username: user.username
      };
      
      const token = this.generateMockJwt(payload);
      return { token };
    }
    throw new Error('Credenciales inválidas');
  }

  register(username: string, password: string): any {
    const users = JSON.parse(localStorage.getItem(this.KEYS.USERS) || '[]');
    if (users.some((u: any) => u.username.toLowerCase() === username.toLowerCase())) {
      throw new Error('El usuario ya existe');
    }

    // Crear un nuevo docente simulado
    const profesores = this.getTeachers();
    const newTeachId = profesores.length > 0 ? Math.max(...profesores.map(p => p.id)) + 1 : 16;
    const namePart = username.split('@')[0];
    const name = namePart.charAt(0).toUpperCase() + namePart.slice(1);

    const newProf = {
      id: newTeachId,
      name: name,
      lastname: 'Registrado',
      phone: '555-9999',
      specialism: 1,
      degree: 'Licenciatura'
    };
    profesores.push(newProf);
    localStorage.setItem(this.KEYS.PROFESORES, JSON.stringify(profesores));

    const newUser = {
      username: username,
      password: password,
      userId: users.length + 1,
      teachId: newTeachId
    };
    users.push(newUser);
    localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));

    return newUser;
  }

  /**
   * Genera un token mock que puede ser decodificado por jwt-decode
   */
  private generateMockJwt(payload: any): string {
    const header = this.base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const data = this.base64UrlEncode(JSON.stringify(payload));
    const signature = 'mock_signature';
    return `${header}.${data}.${signature}`;
  }

  private base64UrlEncode(str: string): string {
    let base64 = btoa(unescape(encodeURIComponent(str)));
    return base64.replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  }
}
