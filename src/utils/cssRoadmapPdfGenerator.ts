import { jsPDF } from 'jspdf';

export const generateCssRoadmapPDF = async () => {
  const doc = new jsPDF();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(30, 41, 59);
  doc.text('Dreampath AI - 2026 Career & Degree Roadmaps', 20, 25);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text('Comprehensive guide for Pakistani students exploring CS, Engineering, Medical, and Business pathways.', 20, 35);
  doc.text('Visit https://dreampathai.vercel.app for interactive roadmaps and AI guidance.', 20, 45);

  doc.save('DreampathAI_2026_Career_Roadmaps.pdf');
};
