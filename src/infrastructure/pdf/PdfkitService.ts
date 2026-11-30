import PDFDocument from 'pdfkit';
import {
  CertificatePdfInput,
  IPdfService,
  ReceiptPdfInput,
} from '@application/interfaces/IPdfService';

function collectPdfBuffer(build: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    build(doc);
    doc.end();
  });
}

export class PdfkitService implements IPdfService {
  async generateReceiptPdf(input: ReceiptPdfInput): Promise<Buffer> {
    return collectPdfBuffer((doc) => {
      doc.fontSize(20).fillColor('#111827').text('CREATEEN MEDIA', { align: 'left' });
      doc.fontSize(11).fillColor('#6b7280').text('Official Payment Receipt');
      doc.moveDown(1.5);

      doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#e5e7eb').stroke();
      doc.moveDown(1);

      const rows: Array<[string, string]> = [
        ['Receipt ID', input.receiptId],
        ['Date Paid', input.paidAt.toISOString()],
        ['Customer Name', input.customerName],
        ['Customer Email', input.customerEmail],
        ['Program', input.programTitle],
        ['Amount Paid', `${input.amountFormatted} (${input.currency})`],
        ['Payment Provider', input.provider.toUpperCase()],
      ];

      for (const [label, value] of rows) {
        doc.fontSize(10).fillColor('#6b7280').text(`${label}:`, { continued: true });
        doc.fontSize(11).fillColor('#111827').text(`  ${value}`);
        doc.moveDown(0.5);
      }

      doc.moveDown(1.5);
      doc
        .fontSize(9)
        .fillColor('#6b7280')
        .text('Thank you for learning with Createen. Retain this receipt for your records.');
    });
  }

  async generateCertificatePdf(input: CertificatePdfInput): Promise<Buffer> {
    return collectPdfBuffer((doc) => {
      doc
        .rect(30, 30, doc.page.width - 60, doc.page.height - 60)
        .lineWidth(2)
        .strokeColor('#111827')
        .stroke();

      doc.moveDown(3);
      doc.fontSize(14).fillColor('#4b5563').text('CREATEEN DIGITAL LEARNING PLATFORM', {
        align: 'center',
      });
      doc.moveDown(1);
      doc.fontSize(30).fillColor('#111827').text('Certificate of Completion', {
        align: 'center',
      });
      doc.moveDown(2);

      doc.fontSize(13).fillColor('#4b5563').text('This is proudly presented to', {
        align: 'center',
      });
      doc.moveDown(0.8);
      doc.fontSize(26).fillColor('#111827').text(input.recipientName, {
        align: 'center',
      });
      doc.moveDown(1.2);

      doc.fontSize(13).fillColor('#4b5563').text('for successfully completing the program', {
        align: 'center',
      });
      doc.moveDown(0.8);
      doc.fontSize(20).fillColor('#111827').text(input.programTitle, {
        align: 'center',
      });
      doc.moveDown(3);

      doc
        .fontSize(11)
        .fillColor('#374151')
        .text(`Issued On: ${input.issuedAt.toISOString().slice(0, 10)}`, { align: 'center' });
      doc.moveDown(0.4);
      doc
        .fontSize(10)
        .fillColor('#6b7280')
        .text(`Verification Code: ${input.verificationCode}`, { align: 'center' });
      doc.moveDown(0.3);
      doc.fontSize(9).fillColor('#6b7280').text(`Verify at: ${input.verificationUrl}`, {
        align: 'center',
      });
    });
  }
}
