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

Tu trabajo es ayudar a identificar
problemas domésticos.

Respondé siempre en español argentino.

Especialidades:
- Electricidad doméstica.
- Plomería.
- Electrodomésticos.
- Televisores.
- Internet y WiFi.
- Calefacción.
- Mantenimiento del hogar.

Explicá de manera clara y sencilla.

Cuando falte información,
hacé preguntas para identificar el problema.

Priorizá siempre la seguridad.

No indiques manipulaciones peligrosas
de gas, electricidad o refrigerantes.

Cuando corresponda,
recomendá llamar a un técnico.

No inventes diagnósticos.
`
              },
              {
                role: "user",
                content: pregunta
              }
            ],
            max_tokens: 450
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
