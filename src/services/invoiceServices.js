import PDFDocument from "pdfkit";

export const generateInvoice = (payment) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 50
      });

      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const amountInRupees = (payment.amount / 100).toFixed(2);

      doc
        .fontSize(26)
        .font("Helvetica-Bold")
        .text("UNFAZED", { align: "center" });

      doc.moveDown(0.5);

      doc
        .fontSize(17)
        .text("PAYMENT INVOICE", { align: "center" });

      doc.moveDown(2);

      doc.fontSize(11).font("Helvetica");

      doc.text(`Invoice Number: UNF-${payment._id}`);
      doc.text(`Invoice Date: ${new Date().toLocaleDateString("en-IN")}`);

      doc.moveDown();

      doc.font("Helvetica-Bold").text("PAYMENT DETAILS");
      doc.font("Helvetica");

      doc.moveDown(0.5);

      doc.text(`Payment ID: ${payment.paymentId || "Pending"}`);
      doc.text(`Order ID: ${payment.orderId || "N/A"}`);
      doc.text(`Gateway Transaction ID: ${payment.gateway_transaction_id || "N/A"}`);

      doc.moveDown();

      doc.font("Helvetica-Bold").text("CUSTOMER DETAILS");
      doc.font("Helvetica");

      doc.moveDown(0.5);

      doc.text(`Client ID: ${payment.client?._id || payment.client}`);
      doc.text(`Therapist ID: ${payment.therapist?._id || payment.therapist}`);

      doc.moveDown();

      doc.font("Helvetica-Bold").text("AMOUNT DETAILS");
      doc.font("Helvetica");

      doc.moveDown(0.5);

      doc.text(`Total Amount: Rs. ${amountInRupees}`);
      doc.text(`Platform Fee: Rs. ${(payment.platform_fee / 100).toFixed(2)}`);
      doc.text(`Net Amount: Rs. ${(payment.net_amount / 100).toFixed(2)}`);

      doc.moveDown();

      doc.font("Helvetica-Bold").text("GST DETAILS");
      doc.font("Helvetica");

      doc.moveDown(0.5);

      doc.text(`GSTIN: ${process.env.BUSINESS_GSTIN || "Not configured"}`);
      doc.text("GST treatment: Subject to business tax configuration.");
      doc.text("This document is a payment receipt, not a GST tax invoice.");

      doc.moveDown();

      doc.text(`Payment Status: ${payment.status.toUpperCase()}`);

      doc.moveDown(2);

      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Thank you for choosing UNFAZED!", {
          align: "center"
        });

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
};