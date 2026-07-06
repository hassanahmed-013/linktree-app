/**
 * Download a QR code as PNG from a canvas element or SVG inside a container.
 */
export function downloadQrAsPng(containerId, filename = 'qrcode.png') {
  const container = document.getElementById(containerId);
  if (!container) return false;

  const canvas = container.querySelector('canvas');
  if (canvas) {
    const url = canvas.toDataURL('image/png');
    triggerDownload(url, filename);
    return true;
  }

  const svg = container.querySelector('svg');
  if (svg) {
    const serialized = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const reader = new FileReader();

    reader.onload = () => {
      img.onload = () => {
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = img.width;
        exportCanvas.height = img.height;
        const ctx = exportCanvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
        ctx.drawImage(img, 0, 0);
        triggerDownload(exportCanvas.toDataURL('image/png'), filename);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(svgBlob);
    return true;
  }

  return false;
}

function triggerDownload(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
