/**
 * Red de seguridad para el modo inglés: si el modelo devuelve nombres o negocios con aire español,
 * los cambia por equivalentes ingleses naturales antes de enviarlos al navegador (y a la caché).
 * Solo se aplica cuando idioma === "en"; el modo español no se toca.
 */

// Palabras españolas frecuentes en el texto visible → inglés.
const PALABRAS: [RegExp, string][] = [
  [/\bCentro Aura\b/g, "Aura Studio"],
  [/\b(?:Inmobiliaria Soler|Soler Realty)\b/g, "Oakwood Realty"],
  [/\bGestor[ií]a Norte\b/g, "North Advisory"],
  [/\b(?:Calle|calle) Mayor\b/g, "Maple Street"],
];

// Nombre completo «Nombre Apellido» con nombre de pila o apellido español → nombre inglés estable (por hash).
const PILA = new Set("laura carlos marta diego lucía lucia andrés andres elena raúl raul nuria sergio paula javier irene óscar oscar alba víctor victor mario pablo nerea iván ivan sofía sofia hugo maría maria josé jose juan ana luis pedro carmen isabel manuel francisco antonio miguel ángel angel rosa pilar teresa beatriz cristina patricia silvia mónica monica raquel sonia lorena miriam esther susana adrián adrian álvaro alvaro gonzalo nacho inés ines rocío rocio belén belen lidia ainhoa martina jimena mateo alejandro fernando ricardo rafael enrique rubén ruben marcos guillermo ignacio".split(" "));
const APELLIDOS = new Set("garcía garcia martínez martinez lópez lopez sánchez sanchez pérez perez gonzález gonzalez rodríguez rodriguez fernández fernandez gómez gomez díaz diaz álvarez alvarez moreno muñoz munoz romero alonso gutiérrez gutierrez navarro torres domínguez dominguez vázquez vazquez ramos gil ramírez ramirez serrano blanco suárez suarez molina morales ortega delgado castro ortiz rubio marín marin sanz núñez nunez medina castillo iglesias cortés cortes ruiz méndez mendez vega iriarte lozano soto arranz prieto soler herrera peña pena flores león leon cabrera márquez marquez herrero lorenzo ibáñez ibanez calvo vargas reyes cruz aguirre díez diez santos guerrero cano fuentes carrasco caballero campos nieto aguilar pascual mora hidalgo montero álvarez jiménez jimenez".split(" "));
const SUSTITUTOS = ["Emma Collins", "Oliver Hayes", "Sophia Bennett", "Noah Parker", "Ava Mitchell", "Liam Foster", "Mia Turner", "Ethan Ross", "Charlotte Reed", "James Walker", "Amelia Scott", "Lucas Bennett", "Harper Lewis", "Benjamin Clark", "Ella Morgan", "Henry Walsh", "Grace Coleman", "Samuel Reed", "Olivia Grant", "Nathan Hughes"];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const NOMBRE_COMPLETO = /\b(\p{Lu}\p{Ll}+) (\p{Lu}\p{Ll}+)\b/gu;

export function limpiarNombresEn(texto: string): string {
  let t = texto;
  for (const [re, en] of PALABRAS) t = t.replace(re, en);
  const mapa = new Map<string, string>();
  t = t.replace(NOMBRE_COMPLETO, (todo, pila: string, apellido: string) => {
    if (!PILA.has(pila.toLowerCase()) && !APELLIDOS.has(apellido.toLowerCase())) return todo;
    if (!mapa.has(todo)) {
      // Elige un sustituto que no choque con nombres ya presentes en la pantalla.
      let i = hash(todo) % SUSTITUTOS.length;
      for (let k = 0; k < SUSTITUTOS.length && t.includes(SUSTITUTOS[i]); k++) i = (i + 1) % SUSTITUTOS.length;
      mapa.set(todo, SUSTITUTOS[i]);
    }
    return mapa.get(todo)!;
  });
  // Nombres de pila españoles sueltos que queden (p. ej. «Elena's review»).
  const sueltos: [RegExp, string][] = [
    [/\bLaura\b/g, "Hannah"], [/\bCarlos\b/g, "Daniel"], [/\bAndrés\b|\bAndres\b/g, "David"], [/\bLucía\b|\bLucia\b/g, "Rachel"],
    [/\bElena\b/g, "Sophie"], [/\bMarta\b/g, "Claire"], [/\bDiego\b/g, "Ethan"], [/\bPablo\b/g, "Liam"], [/\bNerea\b/g, "Maya"],
    [/\bIván\b|\bIvan\b/g, "Noah"], [/\bSofía\b|\bSofia\b/g, "Chloe"], [/\bHugo\b/g, "Owen"],
  ];
  for (const [re, en] of sueltos) t = t.replace(re, en);
  return t;
}

const MARGEN = 48;

/** Transforma un stream de texto en inglés reteniendo una cola corta para no partir nombres entre trozos. */
export function streamNombresEn(stream: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const lector = stream.getReader();
  const dec = new TextDecoder();
  const enc = new TextEncoder();
  let pendiente = "";
  return new ReadableStream({
    async pull(ctrl) {
      const { done, value } = await lector.read();
      if (done) {
        pendiente += dec.decode();
        if (pendiente) ctrl.enqueue(enc.encode(limpiarNombresEn(pendiente)));
        ctrl.close();
        return;
      }
      pendiente += dec.decode(value, { stream: true });
      if (pendiente.length > MARGEN) {
        // Corta en un espacio dentro de la zona segura para no separar un nombre.
        let corte = pendiente.length - MARGEN;
        const esp = pendiente.lastIndexOf(" ", corte);
        if (esp > 0) corte = esp;
        ctrl.enqueue(enc.encode(limpiarNombresEn(pendiente.slice(0, corte))));
        pendiente = pendiente.slice(corte);
      }
    },
    cancel() {
      void lector.cancel();
    },
  });
}
