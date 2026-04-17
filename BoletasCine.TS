//Definir datos y estructuras

type TipoBoleta = 'ADULTO' | 'ESTUDIANTE' | 'NIÑO';

interface Pelicula {
    id: string;
    titulo: string;
    genero: string;
    duracion: number; // en minutos
    horarios: string[]; // Digamos["14:00", "17:00", "20:00"]
}

interface Venta {
    readonly id: number;
    peliculaId: string;
    horario: string;
    tipoBoleta: TipoBoleta;
    cantidad: number;
    subtotal: number;
    descuento: number;
    totalPagar: number;
}


// 2. CONFIGURACIÓN Y ESTADO GLOBAL


const CAPACIDAD_SALA = 100;

// Diccionario de precios
const PRECIOS: Record<TipoBoleta, number> = {
    'ADULTO': 10,
    'ESTUDIANTE': 7,
    'NIÑO': 5
};

// Sistema de Cupones 
const CUPONES: Record<string, number> = {
    'CINEFAN20': 0.20, // 20%
    'FAMILIA10': 0.10  // 10%
};

const catalogoPeliculas: Pelicula[] = [
    { id: 'P01', titulo: 'Duna: Parte 2', genero: 'Ciencia Ficción', duracion: 166, horarios: ['15:00', '19:00', '22:00'] },
    { id: 'P02', titulo: 'Intensa-Mente 2', genero: 'Animación', duracion: 96, horarios: ['10:00', '13:00', '16:00'] },
    { id: 'P03', titulo: 'Deadpool & Wolverine', genero: 'Acción', duracion: 127, horarios: ['18:00', '21:00', '23:30'] }
];

const historialVentas: Venta[] = [];
let contadorVentas = 1;

// ==========================================
// 3. FUNCIONES DE APOYO (Responsabilidad Única)
// ==========================================

// Calcula cuántos asientos se han vendido para una función específica
const obtenerAsientosVendidos = (peliculaId: string, horario: string): number => {
    return historialVentas
        .filter(v => v.peliculaId === peliculaId && v.horario === horario)
        .reduce((total, venta) => total + venta.cantidad, 0);
};

// Calcula el porcentaje de ocupación global de una película
const calcularOcupacionPelicula = (pelicula: Pelicula): number => {
    // Total vendido en todos sus horarios
    const totalVendido = historialVentas
        .filter(v => v.peliculaId === pelicula.id)
        .reduce((total, venta) => total + venta.cantidad, 0);
    
    const capacidadTotal = pelicula.horarios.length * CAPACIDAD_SALA;
    return (totalVendido / capacidadTotal) * 100;
};

// ==========================================
// 4. LÓGICA PRINCIPAL DEL NEGOCIO
// ==========================================

const venderBoletas = (
    peliculaId: string, 
    horario: string, 
    tipo: TipoBoleta, 
    cantidad: number, 
    codigoCupon?: string
): void => {
    // 1. Validar que la cantidad sea lógica
    if (cantidad <= 0) return console.error("❌ La cantidad debe ser mayor a 0.");

    // 2. Validar que la película exista
    const pelicula = catalogoPeliculas.find(p => p.id === peliculaId);
    if (!pelicula) return console.error("❌ Película no encontrada.");

    // 3. Validar horario disponible para ESA película
    if (!pelicula.horarios.includes(horario)) {
        return console.error(`❌ El horario ${horario} no está disponible para ${pelicula.titulo}.`);
    }

    // 4. Validar disponibilidad de asientos (Evitar sobreventa)
    const vendidos = obtenerAsientosVendidos(peliculaId, horario);
    if ((vendidos + cantidad) > CAPACIDAD_SALA) {
        return console.error(`❌ Asientos insuficientes. Solo quedan ${CAPACIDAD_SALA - vendidos} asientos.`);
    }

    // 5. Cálculos financieros
    const precioUnitario = PRECIOS[tipo];
    const subtotal = precioUnitario * cantidad;
    
    // 6. Aplicar sistema de cupones (si existe y es válido)
    let porcentajeDescuento = 0;
    if (codigoCupon && CUPONES[codigoCupon]) {
        porcentajeDescuento = CUPONES[codigoCupon];
        console.log(`🎟️ Cupón ${codigoCupon} aplicado: ${porcentajeDescuento * 100}% de descuento.`);
    }

    const descuentoDinero = subtotal * porcentajeDescuento;
    const total = subtotal - descuentoDinero;

    // 7. Registrar Venta
    const nuevaVenta: Venta = {
        id: contadorVentas++,
        peliculaId,
        horario,
        tipoBoleta: tipo,
        cantidad,
        subtotal,
        descuento: descuentoDinero,
        totalPagar: total
    };

    historialVentas.push(nuevaVenta);
    console.log(`✅ Venta #${nuevaVenta.id} exitosa: ${cantidad}x ${tipo} para '${pelicula.titulo}' a las ${horario}. Total: $${total}`);
};

// ==========================================
// 5. GENERACIÓN DE REPORTES (Map, Filter, Reduce)
// ==========================================

const generarReporteCine = (): void => {
    console.log(`\n🍿 === REPORTE GENERAL DEL CINE === 🍿`);

    // Ingresos Totales
    const ingresosTotales = historialVentas.reduce((acc, v) => acc + v.totalPagar, 0);
    console.log(`💰 Ingresos Totales: $${ingresosTotales.toFixed(2)}`);

    console.log(`\n📊 --- Ocupación por Película ---`);
    // Ocupación usando map
    catalogoPeliculas.map(pelicula => {
        const ocupacion = calcularOcupacionPelicula(pelicula);
        console.log(`- ${pelicula.titulo}: ${ocupacion.toFixed(1)}%`);
    });

    console.log(`\n⭐ --- Películas Populares (>70% Ocupación) ---`);
    // Películas populares usando filter
    const peliculasPopulares = catalogoPeliculas.filter(p => calcularOcupacionPelicula(p) >= 70);
    
    if (peliculasPopulares.length === 0) {
        console.log("Ninguna película ha superado el 70% de ocupación aún.");
    } else {
        peliculasPopulares.map(p => console.log(`🔥 ${p.titulo}`));
    }
    console.log(`==========================================\n`);
};

