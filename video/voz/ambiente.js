/*
 * Genera public/voz/ambiente.wav: música de ambiente de 70 s, sintetizada acá
 * (sin derechos de terceros). Tres capas en registro medio, que se escuchan
 * también en parlantes de notebook y celular:
 *   - colchón: acordes La m – Fa – Do – Sol, cálidos y con fundido entre sí
 *   - arpegio: notas pulsadas suaves a 100 BPM, alternando izquierda y derecha
 *   - aire: ruido filtrado muy tenue que da sensación de espacio
 *
 * Uso:  node voz/ambiente.js        (desde la carpeta video/)
 */
const fs = require('fs');
const path = require('path');

const SR = 44100;
const DURACION = 70;
const N = SR * DURACION;
const nota = (m) => 440 * Math.pow(2, (m - 69) / 12);

/* voces del colchón en registro medio (La3–Mi5) */
const ACORDES = [
  [57, 60, 64, 69, 72], // La menor
  [53, 57, 60, 65, 69], // Fa
  [55, 60, 64, 67, 72], // Do
  [55, 59, 62, 67, 71], // Sol
];
const ARPEGIO = [0, 2, 3, 1, 4, 2, 3, 1]; // índices dentro del acorde
const LARGO = DURACION / 8;               // dos vueltas de la progresión
const OCTAVO = 60 / 100 / 2;              // corchea a 100 BPM

/* onda cálida: fundamental con un poco de 2.º y 3.er armónico */
const calida = (f, t, fase) =>
  Math.sin(2 * Math.PI * f * t + fase) +
  0.28 * Math.sin(4 * Math.PI * f * t + fase) +
  0.12 * Math.sin(6 * Math.PI * f * t + fase);

const izq = new Float32Array(N);
const der = new Float32Array(N);
let ruidoL = 0, ruidoR = 0;
let semilla = 7;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647) * 2 - 1;

for (let i = 0; i < N; i++) {
  const t = i / SR;
  const idx = Math.floor(t / LARGO);
  const dentro = t - idx * LARGO;
  const acorde = ACORDES[idx % 4];
  const previo = ACORDES[(idx + 3) % 4];
  const fundido = idx === 0 ? 1 : Math.min(1, dentro / 2);

  /* colchón */
  let pl = 0, pr = 0;
  const sumar = (ac, peso) => {
    ac.forEach((m, k) => {
      const f = nota(m);
      pl += peso * 0.16 * calida(f * 0.997, t, k);
      pr += peso * 0.16 * calida(f * 1.003, t, k * 1.9);
    });
  };
  sumar(acorde, fundido);
  if (fundido < 1) sumar(previo, 1 - fundido);
  const respira = 0.8 + 0.2 * Math.sin(2 * Math.PI * 0.12 * t);
  pl *= respira; pr *= respira;

  /* arpegio pulsado, una octava arriba */
  const paso = Math.floor(t / OCTAVO);
  const tn = t - paso * OCTAVO;
  const f = nota(acorde[ARPEGIO[paso % 8]] + 12);
  const golpe = Math.exp(-tn * 5.5) * Math.min(1, tn / 0.004);
  const arp = 0.22 * golpe * (Math.sin(2 * Math.PI * f * t) + 0.18 * Math.sin(4 * Math.PI * f * t));
  const lado = paso % 2 ? 0.35 : 0.65;

  /* aire: ruido con filtro pasa bajos de un polo */
  ruidoL += 0.02 * (azar() - ruidoL);
  ruidoR += 0.02 * (azar() - ruidoR);

  const env = Math.min(1, t / 2.5) * Math.min(1, (DURACION - t) / 4);
  izq[i] = (pl + arp * (1 - lado) + 0.5 * ruidoL) * env;
  der[i] = (pr + arp * lado + 0.5 * ruidoR) * env;
}

/* normaliza a −3 dBFS de pico: el volumen final se ajusta en Remotion */
let pico = 0;
for (let i = 0; i < N; i++) pico = Math.max(pico, Math.abs(izq[i]), Math.abs(der[i]));
const k = 0.7 / pico;

const datos = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  datos.writeInt16LE(Math.round(izq[i] * k * 32767), i * 4);
  datos.writeInt16LE(Math.round(der[i] * k * 32767), i * 4 + 2);
}

const cab = Buffer.alloc(44);
cab.write('RIFF', 0); cab.writeUInt32LE(36 + datos.length, 4); cab.write('WAVE', 8);
cab.write('fmt ', 12); cab.writeUInt32LE(16, 16); cab.writeUInt16LE(1, 20); cab.writeUInt16LE(2, 22);
cab.writeUInt32LE(SR, 24); cab.writeUInt32LE(SR * 4, 28); cab.writeUInt16LE(4, 32); cab.writeUInt16LE(16, 34);
cab.write('data', 36); cab.writeUInt32LE(datos.length, 40);

const salida = path.join(__dirname, '..', 'public', 'voz', 'ambiente.wav');
fs.writeFileSync(salida, Buffer.concat([cab, datos]));
console.log('ambiente.wav', (datos.length / 1e6).toFixed(1), 'MB,', DURACION, 's');
