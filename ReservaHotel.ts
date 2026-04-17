// Hotel: Reservas con lógica de Capacidad Dinámica

type CategoriaHabitacion = 'ECONÓMICA' | 'ESTÁNDAR' | 'SUITE';

interface Reserva {
    readonly id: number;
    cliente: string;
    tipo: CategoriaHabitacion;
    noches: number;
    precioBase: number;
    descuentoAplicado: number; 
    totalPagar: number;
    estado: 'ACTIVA' | 'CANCELADA';
}



const TARIFAS: Record<CategoriaHabitacion, number> = {
    'ECONÓMICA': 80,
    'ESTÁNDAR': 150,
    'SUITE': 300
};

const ESPACIOS_HOTEL: Record<CategoriaHabitacion, number> = {
    'ECONÓMICA': 10,
    'ESTÁNDAR': 8,
    'SUITE': 5
};

const historialReservas: Reserva[] = [];
let reservaIdContador = 1;

const obtenerDescuento = (noches: number): number => {
    if (noches >= 11) return 0.15;
    if (noches >= 6) return 0.10;
    if (noches >= 3) return 0.05;
    return 0;
};

// CREAR RESERVA CON LA FÓRMULA DE VALIDACIÓN
const crearReserva = (cliente: string, tipo: CategoriaHabitacion, noches: number): void => {
    
    // 1. Calculamos las "Peticiones Actuales" (Ocupación)
    const peticionesActivas = historialReservas.filter(r => r.tipo === tipo && r.estado === 'ACTIVA').length;

    // 2. APLICACIÓN DE LA FÓRMULA: Si Peticiones >= Espacios -> Error
    if (peticionesActivas >= ESPACIOS_HOTEL[tipo]) {
        console.error(`❌ ERROR: Peticiones de ${tipo} (${peticionesActivas + 1}) > Espacios disponibles (${ESPACIOS_HOTEL[tipo]}).`);
        return;
    }

    const precioPorNoche = TARIFAS[tipo];
    const porcentajeDescuento = obtenerDescuento(noches);
    
    const subtotal = precioPorNoche * noches;
    const total = subtotal * (1 - porcentajeDescuento);

    const nuevaReserva: Reserva = {
        id: reservaIdContador++,
        cliente,
        tipo,
        noches,
        precioBase: subtotal,
        descuentoAplicado: porcentajeDescuento,
        totalPagar: total,
        estado: 'ACTIVA'
    };

    historialReservas.push(nuevaReserva);
    console.log(`✅ Reserva confirmada para ${cliente} (#${nuevaReserva.id})`);
};

const cancelarReserva = (id: number): void => {
    const reserva = historialReservas.find(r => r.id === id);
    if (!reserva) return console.error("Reserva no encontrada.");
    
    reserva.estado = 'CANCELADA'; 
    console.log(`Reserva #${id} cancelada. Espacio liberado.`);
};

const generarReporteHotel = (): void => {
    console.log(`\nREPORTE DE ESTADO`);
    const activas = historialReservas.filter(r => r.estado === 'ACTIVA');
    
    activas.map(r => {
        console.log(`- ${r.cliente} | ${r.tipo} | Total: $${r.totalPagar}`);
    });

    console.log(`-------------------------------------------`);
    console.log(`Ocupación: ${activas.length} habitaciones en total.`);
};

