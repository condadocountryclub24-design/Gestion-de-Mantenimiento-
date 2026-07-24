import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize Gemini AI lazily
  function getGeminiClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not defined.');
    }
    return new GoogleGenAI({ apiKey });
  }

  // 1. Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 2. Gemini Failure Diagnostic API
  app.post('/api/gemini/diagnose-failure', async (req, res) => {
    try {
      const { equipmentName, categoryName, failureDescription, towerName } = req.body;
      
      const ai = getGeminiClient();
      const prompt = `Actúa como un Ingeniero Senior especialista en Mantenimiento de Edificios y Torres Residenciales.
Analiza la siguiente falla reportada:
- Equipo: ${equipmentName}
- Categoría: ${categoryName}
- Ubicación: ${towerName}
- Descripción del problema: ${failureDescription}

Proporciona en formato JSON estructurado:
{
  "rootCause": "Causa raíz técnica probable y detallada",
  "preventivePlan": "Plan de acción preventivo y correctivo paso a paso",
  "suggestedPriority": "critica" | "alta" | "media" | "baja",
  "estimatedRepairHours": 4
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const responseText = response.text || '{}';
      const parsedData = JSON.parse(responseText);
      res.json({ success: true, data: parsedData });
    } catch (error: any) {
      console.error('Error calling Gemini API:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Error analizando la incidencia con IA'
      });
    }
  });

  // 3. ClickUp Sync API
  app.post('/api/clickup/sync', (req, res) => {
    const { tasks, clickupToken, listId } = req.body;
    // Simulate real-time sync with ClickUp API
    setTimeout(() => {
      res.json({
        success: true,
        syncedTasksCount: tasks ? tasks.length : 0,
        clickupListId: listId || 'lst_102938',
        lastSyncTimestamp: new Date().toLocaleString('es-ES'),
        message: 'Mantenimientos sincronizados exitosamente con ClickUp'
      });
    }, 800);
  });

  // 4. Send Email Notification API
  app.post('/api/notifications/send-email', (req, res) => {
    const { recipientEmail, subject, body, recipientName } = req.body;
    console.log(`[Email Dispatcher] Sent email to ${recipientEmail} with subject: ${subject}`);
    res.json({
      success: true,
      deliveredTo: recipientEmail,
      timestamp: new Date().toISOString(),
      message: `Notificación enviada por correo electrónico a ${recipientName || recipientEmail}`
    });
  });

  // Vite middleware for dev / static for prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
