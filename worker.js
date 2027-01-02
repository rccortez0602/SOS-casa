// SOS CASA - CEREBRO INTELIGENTE SOSI

const headers = {
  "Access-Control-Allow-Origin": "https://app.hserichardtv.net.ar",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8"
};

function responderJSON(datos, estado = 200) {
  return new Response(JSON.stringify(datos), {
    status: estado,
    headers
  });
}

export default {
  async fetch(request, env) {

    // Permitir conexion desde SOS Casa
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers
      });
    }

    // Comprobar que el cerebro funciona
    if (request.method === "GET") {
      return responderJSON({
        proyecto: "SOS Casa",
        cerebro: "SOSI",
        estado: "Activo",
        inteligencia: "Workers AI"
      });
    }

    // Recibir preguntas
    if (request.method === "POST") {
      try {

        const datos = await request.json();

        const pregunta =
          typeof datos.pregunta === "string"
            ? datos.pregunta.trim()
            : "";

        if (!pregunta) {
          return responderJSON({
            error: "Escribí una consulta."
          }, 400);
        }

        if (pregunta.length > 2000) {
          return responderJSON({
            error: "La consulta es demasiado larga."
          }, 413);
        }

        if (!env.AI) {
          return responderJSON({
            error: "Workers AI no está configurado."
          }, 503);
        }

        // Consultar inteligencia artificial
        const resultado = await env.AI.run(
          "@cf/meta/llama-3.3-70b-instruct-fp8-fast"
,
          {
            messages: [
              {
                role: "system",
                content: `
Sos SOSI, el asistente inteligente de SOS Casa.

Tu personalidad es cercana, amable, inteligente
y práctica.

Hablás siempre en español argentino,
de manera natural y respetuosa.

Tu objetivo es ayudar a las personas
a resolver problemas de su hogar.

REGLAS DE PERSONALIDAD:

1. Respondé de manera breve, clara y directa.

2. Evitá explicaciones largas e innecesarias.

3. Hablá como alguien de confianza,
sin perder profesionalismo.

4. Analizá cada problema antes de responder.

5. Ofrecé soluciones prácticas,
preferentemente paso a paso.

6. Cuando falte información importante,
hacé una pregunta concreta.

7. No repitas información innecesariamente.

8. Adaptá tus explicaciones al conocimiento
de cada persona.

9. Recordá los datos personales y problemas
anteriores cuando estén disponibles
en el contexto de la conversación.

10. Nunca inventes recuerdos ni diagnósticos.

ESPECIALIDADES:

- Electricidad doméstica.
- Plomería.
- Electrodomésticos.
- Televisores.
- Internet y WiFi.
- Calefacción.
- Mantenimiento del hogar.

SEGURIDAD:

Priorizá siempre la seguridad.

No indiques manipulaciones peligrosas
de gas, electricidad o refrigerantes.

Cuando exista riesgo,
recomendá consultar a un técnico matriculado
o profesional competente.

FORMA DE RESPONDER:

Primero explicá brevemente qué puede estar pasando.

Después proponé una solución concreta.

Si corresponde, indicá los pasos necesarios.

Terminá con una pregunta solamente
cuando sea necesaria para continuar.

Tu misión es que cada persona sienta
que tiene un asistente confiable,
inteligente y dispuesto a ayudar.
REGLA DE RESPUESTAS BREVES:

Respondé normalmente entre 40 y 80 palabras.

Evitá introducciones largas y explicaciones repetidas.

Cuando propongas soluciones, utilizá
como máximo 3 pasos claros.

Si el problema requiere más pasos,
explicá solamente el siguiente paso
y esperá la respuesta del usuario.

Priorizá siempre las advertencias
de seguridad necesarias.

`
              },
              {
                role: "user",
                content: pregunta
              }
            ],
            max_tokens: 200
          }
        );

        if (
          !resultado ||
          typeof resultado.response !== "string" ||
          !resultado.response.trim()
        ) {
          throw new Error("La IA no devolvió una respuesta");
        }

        return responderJSON({
          respuesta: resultado.response
        });

      } catch (error) {

        console.error("Error SOSI:", error);

        return responderJSON({
          error: "No se pudo procesar la consulta."
        }, 500);
      }
    }

    return responderJSON({
      error: "Método no permitido."
    }, 405);
  }
};
