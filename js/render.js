import { themesData } from "./data.js";

export function renderCanvas(canvas, state) {
  const ctx = canvas.getContext("2d");
  canvas.width = 1080;
  canvas.height = 1920;

  const theme = themesData[state.theme] || themesData.classic;

  // Fond
  if (state.bg === "solid") {
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, 1080, 1920);
  } else if (state.bg === "texture") {
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, 1080, 1920);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.15;
    for (let i = -1920; i < 1920; i += 120) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 1080, 1920);
      ctx.stroke();
    }
    ctx.globalAlpha = 1.0;
  } else {
    // Dégradé subtil par défaut
    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, theme.bg);
    grad.addColorStop(1, "#050505");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);
  }

  // En-tête décoratif / logo
  ctx.fillStyle = theme.accent;
  ctx.font = "bold 36px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("✦ COLPORTEUR NUMÉRIQUE ✦", 540, 220);

  // Cadre esthétique
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(80, 140, 920, 1640);

  // Texte du verset
  ctx.fillStyle = theme.text;
  const baseSize = parseInt(state.fontSize, 10) || 38;
  // Échelle adaptée au canvas 1080x1920 (ratio x3 par rapport aux aperçus UI)
  const canvasFontSize = baseSize * 2.2;
  ctx.font = `${canvasFontSize}px system-ui, sans-serif`;
  ctx.textAlign = state.align || "center";

  const xPos = state.align === "left" ? 140 : 540;
  const maxWidth = 800;

  wrapText(ctx, `« ${state.verse || ""} »`, xPos, 600, maxWidth, canvasFontSize * 1.4);

  // Référence biblique
  if (state.reference) {
    ctx.fillStyle = theme.accent;
    ctx.font = `bold ${canvasFontSize * 0.8}px system-ui, sans-serif`;
    wrapText(ctx, state.reference, xPos, 1100, maxWidth, canvasFontSize * 1.2);
  }

  // Message / Accroche
  if (state.message) {
    ctx.fillStyle = theme.text;
    ctx.font = `${canvasFontSize * 0.7}px system-ui, sans-serif`;
    ctx.globalAlpha = 0.9;
    wrapText(ctx, state.message, xPos, 1350, maxWidth, canvasFontSize * 1.1);
    ctx.globalAlpha = 1.0;
  }

  // Pied de page
  ctx.fillStyle = theme.accent;
  ctx.font = "28px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Statut WhatsApp • Partagez la Parole", 540, 1700);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let currentY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " ";
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, currentY);
      line = words[n] + " ";
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, currentY);
}

export function downloadCanvas(canvas, filename = "colporteur.png") {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, "image/png");
}

export async function shareCanvas(canvas, state) {
  return new Promise((resolve) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        resolve(false);
        return;
      }
      const file = new File([blob], `colporteur-${Date.now()}.png`, { type: "image/png" });
      const shareData = {
        title: "Colporteur Numérique",
        text: `${state.verse} (${state.reference})`,
        files: [file]
      };

      if (navigator.canShare && navigator.canShare(shareData)) {
        try {
          await navigator.share(shareData);
          resolve(true);
          return;
        } catch (e) {
          if (e.name !== "AbortError") {
            console.error("Erreur de partage:", e);
          }
        }
      }
      resolve(false);
    }, "image/png");
  });
}
