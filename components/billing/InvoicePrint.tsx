'use client';

import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { IInvoice } from '@/types';
import { formatCurrency } from '@/lib/gst';
import { formatDate, numberToWords } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Printer, Download } from 'lucide-react';

interface InvoicePrintProps {
  invoice: IInvoice;
}

export function InvoicePrint({ invoice }: InvoicePrintProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: invoice.invoiceNumber,
  });

  const handleDownloadPDF = async () => {
    const { default: jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.width;
    let y = 10;

    // Company header (left)
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(invoice.companyName, 14, y);
    y += 5;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    if (invoice.companyAddress) { doc.text(invoice.companyAddress, 14, y); y += 4; }
    const contactLine = [
      invoice.companyPhone ? `Phone: ${invoice.companyPhone}` : '',
      invoice.companyEmail ? `Email: ${invoice.companyEmail}` : '',
      invoice.companyWebsite ? `Website: ${invoice.companyWebsite}` : '',
    ].filter(Boolean).join('   ');
    if (contactLine) { doc.text(contactLine, 14, y); y += 4; }
    if (invoice.companyPan) {
      doc.text(`PAN: ${invoice.companyPan}`, 14, y); y += 4;
    }
    if (invoice.companyGstin) {
      doc.setFont('helvetica', 'bold');
      doc.text(`GSTIN: ${invoice.companyGstin}`, 14, y);
      doc.setFont('helvetica', 'normal');
      y += 4;
    }

    // TAX INVOICE (right)
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('TAX INVOICE', pageW - 14, 13, { align: 'right' });
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('ORIGINAL FOR RECIPIENT', pageW - 14, 19, { align: 'right' });
    y += 2;
    doc.setLineWidth(0.5);
    doc.line(14, y, pageW - 14, y);
    y += 4;

    // Two-column info block
    const midX = pageW / 2;
    const sectionStartY = y;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('Details of Buyer | Billed to :', 14, y);
    doc.text('Invoice Details :', midX + 2, y);
    y += 4;
    doc.setFont('helvetica', 'normal');

    type Row2 = [string, string];
    const buyerRows: Row2[] = [
      ['Name', invoice.customerName],
      ...(invoice.contactPerson ? [['B.Person', invoice.contactPerson] as Row2] : []),
      ...(invoice.customerAddress ? [['Address', invoice.customerAddress] as Row2] : []),
      ...(invoice.customerPhone ? [['Phone', invoice.customerPhone] as Row2] : []),
      ...(invoice.customerGstin ? [['GSTIN', invoice.customerGstin] as Row2] : []),
      ...(invoice.customerPan ? [['PAN', invoice.customerPan] as Row2] : []),
      ...(invoice.customerState ? [['State', invoice.customerState] as Row2] : []),
      ...(invoice.placeOfSupply ? [['Place of Supply', invoice.placeOfSupply] as Row2] : []),
    ];
    const invoiceRows: Row2[] = [
      ['Invoice No.', invoice.invoiceNumber],
      ['Invoice Date', formatDate(invoice.date)],
      ...(invoice.dueDate ? [['Due Date', formatDate(invoice.dueDate)] as Row2] : []),
      ...(invoice.poNumber ? [['P.O. No.', invoice.poNumber] as Row2] : []),
      ...(invoice.poDate ? [['P.O. Date', formatDate(invoice.poDate)] as Row2] : []),
      ...(invoice.accountManager ? [['Account Manager', invoice.accountManager] as Row2] : []),
      ['Payment Received', formatCurrency(invoice.paymentReceived ?? 0)],
    ];

    let leftY = y;
    for (const [label, value] of buyerRows) {
      doc.setFont('helvetica', 'bold');
      doc.text(label, 14, leftY);
      doc.setFont('helvetica', 'normal');
      doc.text(value, 42, leftY, { maxWidth: midX - 44 });
      leftY += 4;
    }
    let rightY = y;
    for (const [label, value] of invoiceRows) {
      doc.setFont('helvetica', 'bold');
      doc.text(label, midX + 2, rightY);
      doc.setFont('helvetica', 'normal');
      doc.text(value, midX + 34, rightY);
      rightY += 4;
    }
    y = Math.max(leftY, rightY) + 2;
    doc.line(14, sectionStartY - 1, pageW - 14, sectionStartY - 1);
    doc.line(14, y, pageW - 14, y);
    doc.line(midX, sectionStartY - 1, midX, y);
    y += 4;

    // Items table
    const isIgst = invoice.isIgst;
    const taxHead = isIgst
      ? [{ header: 'IGST %', dataKey: 'igstPct' }, { header: 'IGST Amt', dataKey: 'igstAmt' }]
      : [
          { header: 'CGST %', dataKey: 'cgstPct' }, { header: 'CGST Amt', dataKey: 'cgstAmt' },
          { header: 'SGST %', dataKey: 'sgstPct' }, { header: 'SGST Amt', dataKey: 'sgstAmt' },
        ];
    const tableBody = invoice.items.map((item, i) => {
      return {
        sr: i + 1,
        name: item.productName,
        hsn: item.hsnCode || '\u2014',
        qty: `${item.quantity} ${item.unit}`,
        rate: item.price.toLocaleString('en-IN', { minimumFractionDigits: 3 }),
        taxable: item.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 }),
        igstPct: `${item.gstRate}.00`,
        igstAmt: item.igst.toLocaleString('en-IN', { minimumFractionDigits: 2 }),
        cgstPct: `${(item.gstRate / 2).toFixed(2)}`,
        cgstAmt: item.cgst.toLocaleString('en-IN', { minimumFractionDigits: 2 }),
        sgstPct: `${(item.gstRate / 2).toFixed(2)}`,
        sgstAmt: item.sgst.toLocaleString('en-IN', { minimumFractionDigits: 2 }),
        total: item.total.toLocaleString('en-IN', { minimumFractionDigits: 2 }),
      };
    });
    autoTable(doc, {
      startY: y,
      columns: [
        { header: 'Sr.', dataKey: 'sr' },
        { header: 'Name of Product / Service', dataKey: 'name' },
        { header: 'HSN/SAC', dataKey: 'hsn' },
        { header: 'Qty', dataKey: 'qty' },
        { header: 'Rate', dataKey: 'rate' },
        { header: 'Taxable Value', dataKey: 'taxable' },
        ...taxHead,
        { header: 'Total', dataKey: 'total' },
      ],
      body: tableBody,
      headStyles: { fillColor: [220, 220, 220], textColor: [0, 0, 0], fontStyle: 'bold', fontSize: 7 },
      bodyStyles: { fontSize: 7 },
      columnStyles: {
        sr: { halign: 'center', cellWidth: 8 },
        name: { halign: 'left', cellWidth: 52 },
        hsn: { halign: 'center', cellWidth: 16 },
        qty: { halign: 'center', cellWidth: 14 },
        rate: { halign: 'right', cellWidth: 20 },
        taxable: { halign: 'right', cellWidth: 20 },
        total: { halign: 'right', cellWidth: 20 },
      },
    });

    const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 4;
    const totalIgst = invoice.totalIgst;
    const roundOff = parseFloat((Math.round(invoice.grandTotal) - invoice.grandTotal).toFixed(2));
    const totalAfterRound = Math.round(invoice.grandTotal);

    // Footer left: amount in words + terms
    let fy = finalY;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('Total in words', 14, fy);
    fy += 4;
    doc.setFont('helvetica', 'normal');
    doc.text(numberToWords(totalAfterRound).toUpperCase(), 14, fy, { maxWidth: pageW / 2 - 16 });
    fy += 10;
    const terms = invoice.termsAndConditions || invoice.notes;
    if (terms) {
      doc.setFont('helvetica', 'bold');
      doc.text('Terms & Condition', 14, fy);
      fy += 4;
      doc.setFont('helvetica', 'normal');
      const termLines = doc.splitTextToSize(terms, pageW / 2 - 16);
      doc.text(termLines, 14, fy);
    }

    // Footer right: summary
    const rX = pageW / 2 + 4;
    let rY = finalY;
    doc.setFontSize(8);
    const summaryRows: Row2[] = [
      ['Taxable Amount', invoice.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })],
      ...(isIgst
        ? [['Add : IGST', (totalIgst ?? invoice.totalGst).toLocaleString('en-IN', { minimumFractionDigits: 2 })] as Row2]
        : [
            ['Add : CGST', invoice.totalCgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })] as Row2,
            ['Add : SGST', invoice.totalSgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })] as Row2,
          ]),
      ['Total Tax', invoice.totalGst.toLocaleString('en-IN', { minimumFractionDigits: 2 })],
      ['Round off Amount', roundOff.toLocaleString('en-IN', { minimumFractionDigits: 2 })],
    ];
    for (const [label, value] of summaryRows) {
      doc.setFont('helvetica', 'normal');
      doc.text(label, rX, rY);
      doc.text(value, pageW - 14, rY, { align: 'right' });
      rY += 4;
    }
    doc.setFont('helvetica', 'bold');
    doc.text('Total Amount After Tax', rX, rY);
    doc.text(`Rs.${totalAfterRound.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, pageW - 14, rY, { align: 'right' });
    rY += 10;

    // Authorisation
    doc.setFont('helvetica', 'normal');
    doc.text('(E & O.E.)', 14, rY + 10);
    doc.text('Certified that the particulars given above are true and correct.', 14, rY + 14);
    doc.setFont('helvetica', 'bold');
    doc.text(`For ${invoice.companyName}`, pageW - 14, rY + 6, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.text('Authorised Signatory', pageW - 14, rY + 20, { align: 'right' });

    doc.save(`${invoice.invoiceNumber}.pdf`);
  };

  const roundOff = parseFloat((Math.round(invoice.grandTotal) - invoice.grandTotal).toFixed(2));
  const totalAfterRound = Math.round(invoice.grandTotal);
  const isIgst = invoice.isIgst;
  const totalIgst = invoice.totalIgst;

  return (
    <div>
      {/* Action Buttons */}
      <div className="flex gap-3 mb-6 no-print">
        <Button onClick={handlePrint} variant="secondary" leftIcon={<Printer size={15} />}>
          Print Invoice
        </Button>
        <Button onClick={handleDownloadPDF} leftIcon={<Download size={15} />}>
          Download PDF
        </Button>
      </div>

      {/* Invoice Preview — A4 fitted GST tax invoice */}
      <div
        ref={printRef}
        className="bg-white text-slate-900 border border-slate-300 print:border-none print:shadow-none mx-auto"
        style={{
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '10px',
          width: '210mm',
          minHeight: '297mm',
          boxSizing: 'border-box',
          padding: '8mm',
        }}
      >
        {/* ── HEADER ─────────────────────────────────────────── */}
        <div className="flex justify-between items-start p-3 border-b-2 border-slate-800">
          <div className="flex items-start gap-3">
            {invoice.companyLogo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={invoice.companyLogo} alt="Logo" className="w-14 h-14 object-contain flex-shrink-0" />
            )}
            <div>
              <h1 className="text-base font-bold leading-tight">{invoice.companyName}</h1>
              {invoice.companyAddress && (
                <p className="text-[10px] text-slate-600 mt-0.5 max-w-sm">{invoice.companyAddress}</p>
              )}
              <div className="text-[10px] text-slate-600 mt-0.5">
                {invoice.companyPhone && <p>Phone : {invoice.companyPhone}</p>}
                {invoice.companyEmail && <p>Email : {invoice.companyEmail}</p>}
                {invoice.companyWebsite && (
                  <p>Website : {invoice.companyWebsite}</p>
                )}
                {invoice.companyPan && (
                  <p>PAN : {invoice.companyPan}</p>
                )}
                {invoice.companyGstin && <p className="font-bold">GSTIN : {invoice.companyGstin}</p>}
              </div>
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-bold tracking-widest">TAX INVOICE</h2>
            <p className="text-[10px] font-semibold text-slate-600">ORIGINAL FOR RECIPIENT</p>
          </div>
        </div>

        {/* ── BUYER + INVOICE DETAILS ─────────────────────────── */}
        <div className="grid grid-cols-2 border-b border-slate-400">
          {/* Left: Buyer */}
          <div className="p-2 border-r border-slate-400">
            <p className="text-[10px] font-bold border-b border-slate-300 pb-0.5 mb-1">
              Details of Buyer | Billed to :
            </p>
            <table className="w-full text-[10px]">
              <tbody>
                <tr>
                  <td className="py-0.5 font-semibold align-top w-24">Name</td>
                  <td className="py-0.5 font-semibold">{invoice.customerName}</td>
                </tr>
                {invoice.contactPerson && (
                  <tr>
                    <td className="py-0.5 font-semibold align-top">B.Person</td>
                    <td className="py-0.5">{invoice.contactPerson}</td>
                  </tr>
                )}
                {invoice.customerAddress && (
                  <tr>
                    <td className="py-0.5 font-semibold align-top">Address</td>
                    <td className="py-0.5">{invoice.customerAddress}</td>
                  </tr>
                )}
                {invoice.customerPhone && (
                  <tr>
                    <td className="py-0.5 font-semibold">Phone</td>
                    <td className="py-0.5">{invoice.customerPhone}</td>
                  </tr>
                )}
                {invoice.customerGstin && (
                  <tr>
                    <td className="py-0.5 font-semibold">GSTIN</td>
                    <td className="py-0.5 font-semibold">{invoice.customerGstin}</td>
                  </tr>
                )}
                {invoice.customerPan && (
                  <tr>
                    <td className="py-0.5 font-semibold">PAN</td>
                    <td className="py-0.5">{invoice.customerPan}</td>
                  </tr>
                )}
                {invoice.customerState && (
                  <tr>
                    <td className="py-0.5 font-semibold">State</td>
                    <td className="py-0.5">{invoice.customerState}</td>
                  </tr>
                )}
                {invoice.placeOfSupply && (
                  <tr>
                    <td className="py-0.5 font-semibold">Place of&nbsp;Supply</td>
                    <td className="py-0.5">{invoice.placeOfSupply}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Right: Invoice meta */}
          <div className="p-2">
            <p className="text-[10px] font-bold border-b border-slate-300 pb-0.5 mb-1">Invoice Details :</p>
            <table className="w-full text-[10px]">
              <tbody>
                <tr>
                  <td className="py-0.5 font-semibold w-28">Invoice No.</td>
                  <td className="py-0.5 font-bold">{invoice.invoiceNumber}</td>
                </tr>
                <tr>
                  <td className="py-0.5 font-semibold">Invoice Date</td>
                  <td className="py-0.5">{formatDate(invoice.date)}</td>
                </tr>
                {invoice.dueDate && (
                  <tr>
                    <td className="py-0.5 font-semibold">Due Date</td>
                    <td className="py-0.5">{formatDate(invoice.dueDate)}</td>
                  </tr>
                )}
                {invoice.poNumber && (
                  <tr>
                    <td className="py-0.5 font-semibold">P.O. No.</td>
                    <td className="py-0.5">{invoice.poNumber}</td>
                  </tr>
                )}
                {invoice.poDate && (
                  <tr>
                    <td className="py-0.5 font-semibold">P.O. Date</td>
                    <td className="py-0.5">{formatDate(invoice.poDate)}</td>
                  </tr>
                )}
                {invoice.accountManager && (
                  <tr>
                    <td className="py-0.5 font-semibold">Account Manager</td>
                    <td className="py-0.5">{invoice.accountManager}</td>
                  </tr>
                )}
                <tr>
                  <td className="py-0.5 font-semibold">Payment Received</td>
                  <td className="py-0.5">{formatCurrency(invoice.paymentReceived ?? 0)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ── ITEMS TABLE ─────────────────────────────────────── */}
        <div className="border-b border-slate-400">
          <table className="w-full text-[10px] border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-400">
                <th className="py-1.5 px-1 text-center border-r border-slate-400 w-6 font-semibold">Sr.<br />No.</th>
                <th className="py-1.5 px-1 text-left border-r border-slate-400 font-semibold">Name of Product / Service</th>
                <th className="py-1.5 px-1 text-center border-r border-slate-400 w-[60px] font-semibold">HSN / SAC</th>
                <th className="py-1.5 px-1 text-center border-r border-slate-400 w-[55px] font-semibold">Qty</th>
                <th className="py-1.5 px-1 text-right border-r border-slate-400 w-[65px] font-semibold">Rate</th>
                <th className="py-1.5 px-1 text-right border-r border-slate-400 w-[70px] font-semibold">Taxable<br />Value</th>
                {isIgst ? (
                  <th className="py-1.5 px-1 text-center border-r border-slate-400 w-[80px] font-semibold">
                    IGST<br /><span className="font-normal">%&nbsp;&nbsp;Amount</span>
                  </th>
                ) : (
                  <>
                    <th className="py-1.5 px-1 text-center border-r border-slate-400 w-[80px] font-semibold">
                      CGST<br /><span className="font-normal">%&nbsp;&nbsp;Amount</span>
                    </th>
                    <th className="py-1.5 px-1 text-center border-r border-slate-400 w-[80px] font-semibold">
                      SGST<br /><span className="font-normal">%&nbsp;&nbsp;Amount</span>
                    </th>
                  </>
                )}
                <th className="py-1.5 px-1 text-right w-[70px] font-semibold">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, i) => (
                <tr key={i} className="border-b border-slate-200">
                  <td className="py-1.5 px-1 text-center border-r border-slate-400 align-top">{i + 1}</td>
                  <td className="py-1.5 px-1 border-r border-slate-400">
                    <p className="font-semibold">{item.productName}</p>
                  </td>
                  <td className="py-1.5 px-1 text-center border-r border-slate-400 align-top">
                    {item.hsnCode || '\u2014'}
                  </td>
                  <td className="py-1.5 px-1 text-center border-r border-slate-400 align-top">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="py-1.5 px-1 text-right border-r border-slate-400 align-top">
                    {item.price.toLocaleString('en-IN', { minimumFractionDigits: 3 })}
                  </td>
                  <td className="py-1.5 px-1 text-right border-r border-slate-400 align-top">
                    {item.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  {isIgst ? (
                    <td className="py-1.5 px-1 text-center border-r border-slate-400 align-top">
                      {item.gstRate}.00&nbsp;&nbsp;
                      {item.igst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  ) : (
                    <>
                      <td className="py-1.5 px-1 text-center border-r border-slate-400 align-top">
                        {(item.gstRate / 2).toFixed(2)}&nbsp;&nbsp;
                        {item.cgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-1.5 px-1 text-center border-r border-slate-400 align-top">
                        {(item.gstRate / 2).toFixed(2)}&nbsp;&nbsp;
                        {item.sgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </>
                  )}
                  <td className="py-1.5 px-1 text-right align-top font-semibold">
                    {item.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t-2 border-slate-400 font-bold text-[10px]">
                <td className="py-1.5 px-1 border-r border-slate-400" />
                <td className="py-1.5 px-1 border-r border-slate-400">Total</td>
                <td className="py-1.5 px-1 text-center border-r border-slate-400" />
                <td className="py-1.5 px-1 text-center border-r border-slate-400">
                  {invoice.items.reduce((s, it) => s + it.quantity, 0)}{' '}
                  {invoice.items.length === 1 ? invoice.items[0].unit.toUpperCase() : 'NOS'}
                </td>
                <td className="py-1.5 px-1 border-r border-slate-400" />
                <td className="py-1.5 px-1 text-right border-r border-slate-400">
                  {invoice.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
                {isIgst ? (
                  <td className="py-1.5 px-1 text-center border-r border-slate-400">
                    {(totalIgst ?? invoice.totalGst).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                ) : (
                  <>
                    <td className="py-1.5 px-1 text-center border-r border-slate-400">
                      {invoice.totalCgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-1.5 px-1 text-center border-r border-slate-400">
                      {invoice.totalSgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </>
                )}
                <td className="py-1.5 px-1 text-right">
                  {invoice.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* ── FOOTER: words + terms | summary ─────────────────── */}
        <div className="grid grid-cols-2 border-b border-slate-400">
          {/* Left */}
          <div className="p-2 border-r border-slate-400 space-y-2">
            <div>
              <p className="font-bold text-[10px]">Total in words</p>
              <p className="text-[10px] font-semibold uppercase mt-0.5">
                {numberToWords(totalAfterRound)}
              </p>
            </div>

            {(invoice.termsAndConditions || invoice.notes) && (
              <div>
                <p className="font-bold text-[10px] mb-0.5">Terms &amp; Condition</p>
                <p className="text-[10px] text-slate-600 whitespace-pre-line">
                  {invoice.termsAndConditions || invoice.notes}
                </p>
              </div>
            )}

            <div className="pt-2 border-t border-slate-200 mt-2">
              <p className="text-[10px] text-slate-500 mb-8">Customer Signature</p>
            </div>
          </div>

          {/* Right: Tax summary */}
          <div className="p-2">
            <table className="w-full text-[10px]">
              <tbody>
                <tr>
                  <td className="py-0.5 font-semibold">Taxable Amount</td>
                  <td className="py-0.5 text-right">
                    {invoice.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
                {isIgst ? (
                  <tr>
                    <td className="py-0.5 font-semibold">Add : IGST</td>
                    <td className="py-0.5 text-right">
                      {(totalIgst ?? invoice.totalGst).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ) : (
                  <>
                    <tr>
                      <td className="py-0.5 font-semibold">Add : CGST</td>
                      <td className="py-0.5 text-right">
                        {invoice.totalCgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-0.5 font-semibold">Add : SGST</td>
                      <td className="py-0.5 text-right">
                        {invoice.totalSgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  </>
                )}
                <tr>
                  <td className="py-0.5">Total Tax</td>
                  <td className="py-0.5 text-right">
                    {invoice.totalGst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
                <tr>
                  <td className="py-0.5">Round off Amount</td>
                  <td className="py-0.5 text-right">
                    {roundOff.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
                <tr className="border-t-2 border-slate-800">
                  <td className="py-1.5 font-bold text-[11px]">Total Amount After Tax</td>
                  <td className="py-1.5 text-right font-bold text-[11px]">
                    &#8377;{totalAfterRound.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ── AUTHORISATION ───────────────────────────────────── */}
        <div className="grid grid-cols-2 p-2 text-[10px]">
          <div className="text-slate-700">
            <p className="italic text-slate-400">(E &amp; O.E.)</p>
            <p className="mt-1">Certified that the particulars given above are true and correct.</p>
          </div>
          <div className="text-right">
            <p className="font-semibold">For {invoice.companyName}</p>
            <div className="h-10" />
            <p className="text-slate-500">Authorised Signatory</p>
          </div>
        </div>

        <div className="text-center border-t border-slate-200 py-1">
          <p className="text-[9px] text-slate-400">Page 1 of 1</p>
        </div>
      </div>
    </div>
  );
}
