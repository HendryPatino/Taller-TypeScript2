// Sistema de Cajero Automático en TypeScript



// Estructura de Datos
interface Transaccion {
    id: number;
    tipo: string;
    monto: number;
    fecha: string;
    saldoResultante: number;
}

const cuentaBancaria = {
    titular: "Hendry Patiño",
    saldoActual: 1000,
    transacciones: [] as Transaccion[] // Array de objetos
};


let contadorId = 1;

// 2. Función para registrar transacciones (Inmutabilidad del registro)
const registrar = (tipo: string, monto: number, saldoDespues: number) => {
    const nuevaTransaccion = {
        id: contadorId++,
        tipo,
        monto,
        fecha: new Date().toLocaleString(),
        saldoResultante: saldoDespues
    };
    cuentaBancaria.transacciones.push(nuevaTransaccion);
};

// 3. Operaciones Principales
const depositar = (monto: number) => {
    if (monto > 0) {
        cuentaBancaria.saldoActual += monto;
        registrar('DEPÓSITO', monto, cuentaBancaria.saldoActual);
        console.log(`✅ Depósito realizado: +$${monto}`);
    }
};

/**
 * RESPUESTA A: ¿Dónde verificarás si hay fondos suficientes?
 * RESPUESTA A: ¿Qué pasaría si intentas retirar más de lo que tienes?
 * Solución: Se verifica mediante un condicional 'if' ANTES de modificar el saldo.
 * Si es insuficiente, se maneja lanzando un mensaje de error sin alterar el estado.
 */
const retirar = (monto: number) => {
    if (monto > cuentaBancaria.saldoActual) {
        console.error(`❌ Fondos insuficientes. Intentaste retirar $${monto}, pero solo tienes $${cuentaBancaria.saldoActual}`);
        return;
    }
    
    cuentaBancaria.saldoActual -= monto;
    registrar('RETIRO', monto, cuentaBancaria.saldoActual);
    console.log(`✅ Retiro realizado: -$${monto}`);
};

// 4. Reporte y Estadísticas
const generarEstadoDeCuenta = () => {
    console.log(`\n--- ESTADO DE CUENTA: ${cuentaBancaria.titular} ---`);

    /**
     * RESPUESTA A: ¿Cómo usarías map() para un resumen legible?
     * Solución: map() transforma cada objeto transaccion en un string formateado.
     */
    const resumenLegible = cuentaBancaria.transacciones.map(t => {
        return `ID: ${t.id} | ${t.tipo} | Monto: $${t.monto} | Saldo tras operación: $${t.saldoResultante}`;
    });

    resumenLegible.forEach(linea => console.log(linea));

    /**
     * RESPUESTA A: ¿Cómo usarías filter() para separar y calcular totales?
     * Solución: 
     * 1. filter() para aislar el tipo de operación.
     * 2. reduce() para sumar los montos de esos arrays filtrados.
     */
    const totalDepositado = cuentaBancaria.transacciones
        .filter(t => t.tipo === 'DEPÓSITO')
        .reduce((acc, t) => acc + t.monto, 0);

    const totalRetirado = cuentaBancaria.transacciones
        .filter(t => t.tipo === 'RETIRO')
        .reduce((acc, t) => acc + t.monto, 0);

    console.log(`-------------------------------------------`);
    console.log(`TOTAL DEPOSITADO: $${totalDepositado}`);
    console.log(`TOTAL RETIRADO:   $${totalRetirado}`);
    console.log(`SALDO FINAL:      $${cuentaBancaria.saldoActual}`);
};

// --- PRUEBAS DEL SISTEMA ---
depositar(500);
retirar(200);
retirar(2000); // Esto disparará el manejo de fondos insuficientes
depositar(100);
generarEstadoDeCuenta();