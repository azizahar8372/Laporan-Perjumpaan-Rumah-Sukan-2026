
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ReportData } from '../types';

export const generateReportPDF = async (data: ReportData): Promise<void> => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;

  // --- HEADER ---
  // Add School Logo
  try {
    const logoUrl = 'https://i.postimg.cc/9XvYqP97/smktb-logo.png';
    const logoImg = new Image();
    logoImg.crossOrigin = 'Anonymous';
    logoImg.src = logoUrl;
    
    await new Promise((resolve) => {
      logoImg.onload = resolve;
      logoImg.onerror = resolve; // Continue anyway if logo fails
    });

    if (logoImg.complete && logoImg.naturalWidth !== 0) {
      doc.addImage(logoImg, 'PNG', margin, margin, 25, 25);
    }
  } catch (e) {
    console.warn("Logo failed to load for PDF");
  }

  // Header Text - Hanya Nama Sekolah sahaja
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('SMK TANJONG BUNGA', margin + 30, margin + 15);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 100, 100);
  doc.text('SISTEM PELAPORAN DIGITAL', margin + 30, margin + 21);
  doc.setTextColor(0, 0, 0);

  // Divider (Dilaraskan ke atas sedikit kerana alamat dibuang)
  doc.setLineWidth(0.5);
  doc.line(margin, margin + 28, pageWidth - margin, margin + 28);

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('LAPORAN PERJUMPAAN RUMAH SUKAN 2026', pageWidth / 2, margin + 38, { align: 'center' });

  // --- TABLE DATA ---
  autoTable(doc, {
    startY: margin + 43,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: { 
      fillColor: [44, 62, 80], 
      textColor: 255, 
      fontStyle: 'bold',
      halign: 'center'
    },
    styles: { 
      font: 'helvetica', 
      fontSize: 10, 
      cellPadding: 4,
      valign: 'middle'
    },
    columnStyles: {
      0: { cellWidth: 50, fontStyle: 'bold', fillColor: [245, 245, 245] },
      1: { cellWidth: 'auto' }
    },
    body: [
      ['RUMAH SUKAN', data.rumahSukan || '-'],
      ['TARIKH', data.tarikh || '-'],
      ['MASA', data.masa || '-'],
      ['TEMPAT', data.tempat || '-'],
      ['BIL. KEHADIRAN', data.kehadiran || '-'],
      ['AKTIVITI', data.aktiviti || '-'],
      ['SIVIK & NILAI', data.sivik || '-'],
      ['NAMA GURU', data.senaraiGuru || '-']
    ]
  });

  // --- IMAGES GRID (3x2) ---
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('GAMBAR AKTIVITI / LAMPIRAN:', margin, finalY);

  const imgMargin = 5;
  const gridYStart = finalY + 5;
  const availableWidth = pageWidth - (margin * 2);
  const imgWidth = (availableWidth - (imgMargin * 2)) / 3;
  const imgHeight = 40;

  for (let i = 0; i < data.images.length; i++) {
    const row = Math.floor(i / 3);
    const col = i % 3;
    const x = margin + col * (imgWidth + imgMargin);
    const y = gridYStart + row * (imgHeight + imgMargin);

    try {
      doc.addImage(data.images[i], 'JPEG', x, y, imgWidth, imgHeight);
      doc.setDrawColor(200, 200, 200);
      doc.rect(x, y, imgWidth, imgHeight);
    } catch (e) {
      console.warn(`Image ${i} failed to render in PDF`);
    }
  }

  // --- FOOTER / SIGNATURE ---
  const footerY = pageHeight - 30;
  doc.setLineWidth(0.2);
  doc.line(margin, footerY, margin + 50, footerY);
  doc.line(pageWidth - margin - 50, footerY, pageWidth - margin, footerY);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Disediakan oleh:', margin, footerY + 5);
  doc.text('Disahkan oleh:', pageWidth - margin, footerY + 5, { align: 'right' });
  
  doc.setFontSize(8);
  doc.text(`Dijana secara digital pada: ${new Date().toLocaleString('ms-MY')}`, pageWidth / 2, pageHeight - 10, { align: 'center' });

  // Save the PDF
  doc.save(`Laporan_Rumah_Sukan_${data.rumahSukan || '2026'}_${data.tarikh || ''}.pdf`);
};
