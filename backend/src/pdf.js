// Dibuja la etiqueta "Etiqueta de producción - Lapiceras BIG" en PDF (RF-06, RNF-03).
import PDFDocument from 'pdfkit';

const PRINCIPAL = '#0f766e'; // color principal (verde azulado)
const OSCURO = '#14213d';

// "datos" trae: caja, piezas, producto, cliente, pedido.  "res" es la respuesta de Express.
function enviarPdfEtiqueta(datos, res) {
  const doc = new PDFDocument({ size: [360, 300], margin: 0 }); // tamaño en puntos (≈ 12.7 x 10.6 cm)
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="etiqueta-caja-${datos.caja}.pdf"`);
  doc.pipe(res);

  // Marco redondeado con el color principal
  doc.roundedRect(10, 10, 340, 280, 12).lineWidth(2).stroke(PRINCIPAL);

  // Títulos
  doc.fillColor(OSCURO).font('Helvetica-Bold').fontSize(20).text('Etiqueta de producción', 28, 28);
  doc.fillColor('#115e59').font('Helvetica-Bold').fontSize(11)
    .text('LAPICERAS BIG', 28, 54, { characterSpacing: 2 });
  doc.rect(28, 72, 40, 3).fill(PRINCIPAL);

  // Dibujo sencillo de dos plumas
  doc.save();
  doc.rotate(-30, { origin: [290, 50] });
  doc.roundedRect(250, 40, 85, 8, 4).fill(PRINCIPAL);
  doc.roundedRect(255, 54, 85, 8, 4).fill('#14b8a6');
  doc.restore();

  // Filas de datos
  const filas = [
    ['Caja:', datos.caja],
    ['Piezas:', datos.piezas],
    ['Producto:', datos.producto],
    ['Cliente:', datos.cliente],
    ['Pedido:', datos.pedido],
  ];
  let y = 92;
  for (const [titulo, valor] of filas) {
    doc.fillColor('#555').font('Helvetica').fontSize(12).text(titulo, 30, y + 10);
    doc.fillColor(OSCURO).font('Helvetica-Bold').fontSize(13)
      .text(String(valor), 120, y + 9, { width: 215, ellipsis: true, lineBreak: false });
    doc.moveTo(28, y + 34).lineTo(332, y + 34).lineWidth(0.5).stroke('#cfe3df');
    y += 37;
  }

  doc.end();
}

export { enviarPdfEtiqueta };
