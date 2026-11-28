import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const ARCHIVO_GUARDADAS = './recetas_guardadas.json';

function leerGuardadas() {
  if (!fs.existsSync(ARCHIVO_GUARDADAS)) return [];
  return JSON.parse(fs.readFileSync(ARCHIVO_GUARDADAS, 'utf-8'));
}

function esErrorTemporal503(err) {
  return (
    err?.status === 503 ||
    String(err?.message || '').includes('503') ||
    String(err?.message || '').includes('UNAVAILABLE')
  );
}

app.post('/api/generar', async (req, res) => {
  try {
    const { ingredientes, urgentes, enfoque, tiempo } = req.body;

    if (!Array.isArray(ingredientes) || ingredientes.length === 0) {
      return res.status(400).json({ mensaje: 'Agrega al menos un ingrediente.' });
    }

    const prompt = `Genera 3 recetas prácticas en español usando estos ingredientes: ${ingredientes.join(', ')}.
    ${urgentes?.length ? `Ingredientes prioritarios (úsalos obligatoriamente para evitar desperdicio): ${urgentes.join(', ')}.` : ''}
    Enfoque: ${enfoque || 'Equilibrado'}.
    Tiempo máximo: ${tiempo || '30 minutos'}.
    Calcula calorías, gramos de proteína y carbohidratos aproximados por porción. Pon en "faltantes" solo ingredientes básicos que no estén en la lista inicial.`;

    let respuesta;
    const maxIntentos = 3;

    for (let intento = 1; intento <= maxIntentos; intento++) {
      try {
        respuesta = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  nombre: { type: Type.STRING },
                  tiempo: { type: Type.STRING },
                  calorias: { type: Type.NUMBER },
                  proteina: { type: Type.NUMBER },
                  carbohidratos: { type: Type.NUMBER },
                  ingredientes: { type: Type.ARRAY, items: { type: Type.STRING } },
                  faltantes: { type: Type.ARRAY, items: { type: Type.STRING } },
                  preparacion: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ['nombre', 'tiempo', 'calorias', 'proteina', 'carbohidratos', 'ingredientes', 'faltantes', 'preparacion']
              }
            }
          }
        });
        break;
      } catch (err) {
        if (!esErrorTemporal503(err) || intento === maxIntentos) {
          throw err;
        }
        console.log(`Modelo saturado (503). Reintentando (${intento}/${maxIntentos})...`);
        await new Promise((resolve) => setTimeout(resolve, intento * 1500));
      }
    }

    const recetas = JSON.parse(respuesta.text);
    res.json({ recetas });
  } catch (err) {
    console.error('Error al generar recetas:', err);
    if (esErrorTemporal503(err)) {
      return res.status(503).json({ mensaje: 'El modelo está temporalmente saturado (503). Intenta de nuevo en unos segundos.' });
    }
    res.status(500).json({ mensaje: 'Error al generar recetas con IA.' });
  }
});

app.get('/api/guardadas', (req, res) => {
  res.json(leerGuardadas());
});

app.post('/api/guardadas', (req, res) => {
  const actuales = leerGuardadas();
  const nueva = { id: Date.now(), ...req.body };
  actuales.push(nueva);
  fs.writeFileSync(ARCHIVO_GUARDADAS, JSON.stringify(actuales, null, 2));
  res.status(201).json(nueva);
});

app.delete('/api/guardadas/:id', (req, res) => {
  const id = Number(req.params.id);
  const filtradas = leerGuardadas().filter(r => r.id !== id);
  fs.writeFileSync(ARCHIVO_GUARDADAS, JSON.stringify(filtradas, null, 2));
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
