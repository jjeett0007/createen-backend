export interface ReceiptPdfInput {
  receiptId: string;
  customerName: string;
  customerEmail: string;
  programTitle: string;
  amountFormatted: string;
  currency: string;
  paidAt: Date;
  provider: string;
}

export interface CertificatePdfInput {
  recipientName: string;
  programTitle: string;
  verificationCode: string;
  issuedAt: Date;
  verificationUrl: string;
}

export interface IPdfService {
  generateReceiptPdf(input: ReceiptPdfInput): Promise<Buffer>;
  generateCertificatePdf(input: CertificatePdfInput): Promise<Buffer>;
}
