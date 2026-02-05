// 1. CONFIGURACIÓN INICIAL
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';

// 2. DICCIONARIO DE MATERIAS
const DICCIONARIO_MATERIAS = {
    "lengua_y_literatura": ["texto", "discurso", "gramática", "lectura", "coherencia", "literatura", "narración", "argumentación"],
    "lengua_extranjera": ["inglés", "vocabulary", "grammar", "reading", "translation", "listening", "speaking"],
    "matematica": ["álgebra", "funciones", "estadística", "probabilidad", "ecuaciones", "geometría", "cálculo", "aritmética"],
    "historia": ["sociedad", "estado", "procedimientos", "política", "cronología", "siglo", "procesos", "conflictos"],
    "geografia": ["territorio", "recursos", "población", "espacio", "ambiente", "cartografía", "mapa", "globalización"],
    "biologia": ["célula", "ecosistema", "metabolismo", "genética", "biodiversidad", "evolución", "cuerpo humano"],
    "economia": ["microeconomía", "macroeconomía", "mercado", "oferta", "demanda", "inflación", "pbi", "crecimiento", "desarrollo"],
    "sistemas_de_informacion_contable": ["patrimonio", "activo", "pasivo", "asiento", "balance", "libro diario", "devengado", "cuentas"],
    "administracion": ["organización", "planificación", "gestión", "recursos humanos", "liderazgo", "toma de decisiones", "empresa"],
    "derecho": ["norma jurídica", "contrato", "obligaciones", "persona", "ley laboral", "comercio", "capacidad"],
    "economia_social": ["cooperativa", "mutual", "solidaridad", "autogestión", "microemprendimiento", "comercio justo", "sustentabilidad"]
};

// 3. ELEMENTOS DEL DOM
const fileInput = document.getElementById('fileInput');
const uploadZone = document.getElementById('uploadZone');
const reporteFinal = document.getElementById('reporteFinal');
const detalleFeedback = document.getElementById('detalleFeedback');

// 4. EVENTOS DE CARGA
if (uploadZone) {
    uploadZone.addEventListener('click', () => {
        const nom = document.getElementById('docenteNombre').value.trim();
        const ape = document.getElementById('docenteApellido').value.trim();
        const mat = document.getElementById('espacioCurricular').value.trim();
        if (!nom || !ape || !mat) {
            alert("⚠️ Complete Nombre, Apellido y Materia antes de continuar.");
            return;
        }
        fileInput.click();
    });
}

if (fileInput) {
    fileInput.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        reporteFinal.style.display = "block";
        uploadZone.style.display = "none";
        detalleFeedback.innerHTML = "🔍 Analizando contenidos y normativa...";
        try {
            const texto = await leerPDF(file);
            analizarTodo(texto);
        } catch (error) {
            detalleFeedback.innerHTML = "❌ Error al leer PDF.";
            console.error(error);
        }
    };
}

// 5. LECTOR DE PDF
async function leerPDF(file) {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    let texto = "";
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        texto += content.items.map(item => item.str).join(" ") + " ";
    }
    return texto.toLowerCase();
}

// 6. MOTOR DE ANÁLISIS UNIFICADO
function analizarTodo(texto) {
    const nombre = document.getElementById('docenteNombre').value;
    const apellido = document.getElementById('docenteApellido').value;
    const materia = document.getElementById('espacioCurricular').value.toUpperCase();

    let html = "";

    // A. VALIDACIÓN DE DATOS E INSTITUCIÓN
    const tieneESJA = texto.includes("esja n° 13") || texto.includes("esja 13");
    const tieneDocente = texto.includes(nombre.toLowerCase()) || texto.includes(apellido.toLowerCase());
    
    if (!tieneESJA || !tieneDocente) {
        html += `<div style="border: 2px solid #f39c12; background: #fff8e1; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p style="color:#e67e22; margin:0;">⚠️ <b>Encabezado Incompleto:</b> No se detectan los datos institucionales o del docente.</p>
        </div>`;
    }

    // B. ITEMS NORMATIVOS (Res. 4000/11 y Res. 1582/11)
    const itemsNormativos = [
        { id: "Saberes y Contenidos (Res. 4000/11)", k: ["saberes", "eje", "capacidades", "núcleos"] },
        { id: "Actividades de Enseñanza (Docente)", k: ["intervención", "explicación", "mediación", "guía", "estrategia docente", "propuesta de enseñanza"] },
        { id: "Criterios de Evaluación (Res. 1582/11)", k: ["criterios", "indicadores", "pautas de evaluación", "observación"] },
        { id: "Instrumentos de Evaluación", k: ["instrumentos", "rúbrica", "portfolio", "lista de cotejo", "producción escrita", "defensa"] },
        { id: "Fundamentación y Carga Horaria", k: ["fundamentación", "hs", "horas cátedra"] }
    ];

    html += renderTabla("📋 Auditoría de Planificación y Evaluación", itemsNormativos, texto, "#1a4a8e");

    // C. ANÁLISIS DE COHERENCIA PEDAGÓGICA
    const tieneObjetivosAltos = ["analizar", "evaluar", "crear", "proponer", "defender"].some(v => texto.includes(v));
    const tieneEvaluacionPobre = ["examen", "prueba", "cuestionario"].some(e => texto.includes(e)) && !texto.includes("proceso");

    if (tieneObjetivosAltos && tieneEvaluacionPobre) {
        html += `<div style="border: 2px solid #d32f2f; background: #ffebee; padding: 15px; border-radius: 8px; margin-top: 15px;">
            <h4 style="color:#d32f2f; margin:0;">🚨 DESCOLASE DE COHERENCIA</h4>
            <p style="font-size:0.85rem;">Propone objetivos de alta complejidad, pero evalúa con instrumentos tradicionales. Según Res. 1582/11, debe haber coherencia entre enseñanza y evaluación.</p>
        </div>`;
    }

    // D. SUGERENCIAS ESPECÍFICAS
    let sugerencias = [];
    if (!itemsNormativos[1].k.some(p => texto.includes(p))) {
        sugerencias.push("<b>Actividades Docentes:</b> Detalle sus intervenciones pedagógicas (explicación, mediación, etc.).");
    }
    if (!texto.includes("saberes") && !texto.includes("capacidades")) {
        sugerencias.push("<b>Contenidos:</b> Use el término 'Saberes' según marca la Res. 4000/11.");
    }
    if (!texto.includes("instrumento") || !texto.includes("criterio")) {
        sugerencias.push("<b>Evaluación:</b> Diferencie claramente los Criterios de los Instrumentos.");
    }
    if (!texto.includes("formativa") && !texto.includes("proceso")) {
        sugerencias.push("<b>Enfoque ESJA:</b> Mencione la evaluación formativa y de proceso.");
    }

    if (sugerencias.length > 0) {
        html += `<div style="background: #e8f4fd; border-left: 5px solid #2980b9; padding: 15px; margin-top: 15px;">
            <h4 style="margin:0; color:#2980b9;">💡 Sugerencias Técnicas:</h4>
            <ul style="font-size: 0.85rem; margin-top:10px;">${sugerencias.map(s => `<li>${s}</li>`).join('')}</ul>
        </div>`;
    }

    // E. DICTAMEN FINAL
    let aciertos = itemsNormativos.filter(i => i.k.some(p => texto.includes(p))).length;
    let porcentaje = Math.round((aciertos / itemsNormativos.length) * 100);

    html += `
    <div style="padding: 25px; border: 2px solid #333; background: #fff; margin-top:30px; font-family: 'Times New Roman', serif;">
        <h3 style="text-align:center; text-decoration: underline; margin-bottom:5px;">DICTAMEN TÉCNICO PEDAGÓGICO</h3>
        <p style="text-align:center; font-size:0.8rem; margin-bottom:20px;">Basado en Res. 4000/11 y Res. 1582/11 CGE</p>
        <p><b>Institución:</b> ESJA N° 13 | <b>Ciclo:</b> 2026</p>
        <p><b>Docente:</b> ${apellido}, ${nombre} | <b>Materia:</b> ${materia}</p>
        <p><b>Ajuste Normativo:</b> ${porcentaje}% - <b>Estado:</b> ${porcentaje >= 80 ? 'APROBADO' : 'OBSERVADO'}</p>
        
        <div style="margin-top: 40px; border: 1px solid #eee; padding: 10px; font-style: italic; font-size: 0.85rem;">
            <b>Nota de Asesoría:</b> ${porcentaje < 80 ? 'Se requiere reajustar los instrumentos de evaluación y explicitar las actividades docentes.' : 'La planificación guarda coherencia técnica y normativa.'}
        </div>

        <div style="margin-top: 60px; display: flex; justify-content: space-around;">
            <div style="border-top: 1px solid #000; width: 180px; text-align: center; font-size: 0.75rem; padding-top:5px;">Asesoría Pedagógica</div>
            <div style="border-top: 1px solid #000; width: 180px; text-align: center; font-size: 0.75rem; padding-top:5px;">Firma del Docente</div>
        </div>
    </div>
    <button onclick="location.reload()" class="no-print" style="margin-top:20px; width:100%; padding:12px; background:#444; color:white; border:none; border-radius:8px; cursor:pointer;">Analizar otra planificación</button>`;

    detalleFeedback.innerHTML = html;
}

// 7. RENDERIZADO DE TABLA
function renderTabla(titulo, items, texto, color) {
    let tabla = `<h4 style="background:${color}; color:white; padding:10px; margin:20px 0 0; border-radius:5px 5px 0 0;">${titulo}</h4>
                 <table style="width:100%; border-collapse:collapse; background:white; border:1px solid #ddd;">`;
    items.forEach(item => {
        const cumple = item.k.some(p => texto.includes(p));
        tabla += `<tr style="border-bottom:1px solid #eee;">
                    <td style="padding:10px; font-size:0.85rem;">${item.id}</td>
                    <td style="padding:10px; text-align:right; font-weight:bold; color:${cumple ? '#2e7d32' : '#d32f2f'};">${cumple ? 'CUMPLE' : 'NO DETECTADO'}</td>
                  </tr>`;
    });
    tabla += `</table>`;
    return tabla;
}