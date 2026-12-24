// Única fuente de contactos, enlaces propios y datos del programa
const instagram = (cuenta) => ({ cuenta: `@${cuenta}`, url: `https://www.instagram.com/${cuenta}` });

export const SITIO = {
  nombre: 'Industrial Medellín',
  autor: { nombre: 'Santiago Escobar Arias', instagram: instagram('s_escobar__'), github: 'https://github.com/S3scobar', correo: 'saescobara@unal.edu.co' },
  whatsapp: 'https://chat.whatsapp.com/HsQZqiMk9VHA8iPMY1t3Dk',
  grupos: [
    {
      id: 'prexia', nombre: 'PREXIA', que: 'Semillero de investigación', instagram: instagram('prexia.un'), buscar: 'prexia|semillero|consultoria',
      texto: 'Semillero del área de Ingeniería Industrial y Administrativa, con líneas de investigación, consultoría, emprendimiento y comunicación. Organiza el Encuentro Internacional de Semilleros.',
    },
    {
      id: 'aneiap', nombre: 'ANEIAP', que: 'Capítulo UNAL Medellín', instagram: instagram('aneiapunalmed'), buscar: 'aneiap|saio',
      texto: 'Asociación Nacional de Estudiantes de Ingeniería Industrial, Administrativa y de Producción. Liderazgo, red nacional y conexión con empresas, con su seminario SAIO.',
    },
    {
      id: 'unvesting', nombre: 'UNVESTING', que: 'Inversiones y mercado de valores', instagram: instagram('unvesting_'), buscar: 'unvesting|inversion|bolsa',
      texto: 'Para aprender a invertir y entender la bolsa, con acompañamiento de profesores del Departamento de Ingeniería de la Organización.',
    },
  ],
  programa: {
    nombre: 'Ingeniería Industrial', titulo: 'Ingeniero(a) Industrial', creditos: 174, semestres: 10, codigoSia: '3537', snies: '121', creacion: 1967,
    contacto: { areaCurricular: 'areasfm_med@unal.edu.co', estudiantes: 'fmcontigo_med@unal.edu.co' },
    enlaces: {
      pagina: 'https://old-minas.medellin.unal.edu.co/formacion/pregrado/ingenieriaindustrial',
      malla: 'https://old-minas.medellin.unal.edu.co/images/2026/mallas_pregrado/Actualizadas/Programa_Curricular_Ingeniera_Industrial_2026.pdf',
      pep: 'https://old-minas.medellin.unal.edu.co/descargas/PEP/PEPIngenieriaIndustrial.pdf',
      tutorias: 'https://sites.google.com/unal.edu.co/gea-unal-sede-medellin/tutorías',
    },
  },
};
