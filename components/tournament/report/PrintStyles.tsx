"use client";

export function PrintStyles() {
  return (
    <style jsx global>{`
      @media print {
        @page {
          size: letter;
          margin: 0.5in;
        }

        body {
          background: white;
          color: black;
          font-size: 12pt;
        }

        .print-container {
          background: white;
          max-width: 100%;
          margin: 0;
          padding: 0;
        }

        .print-page {
          page-break-after: always;
          margin-bottom: 0.5in;
        }

        .print-section {
          break-inside: avoid;
          margin-bottom: 0.5in;
        }

        .print-section > * {
          page-break-inside: avoid;
        }

        table {
          width: 100% !important;
          border-collapse: collapse;
          margin-bottom: 0.25in;
        }

        td, th {
          padding: 0.15in !important;
          font-size: 10pt !important;
          border: 1px solid #ddd !important;
        }

        th {
          background-color: #f8f9fa !important;
          font-weight: bold;
        }

        h1 {
          font-size: 24pt !important;
          margin-bottom: 0.3in !important;
        }

        h2 {
          font-size: 18pt !important;
          margin-bottom: 0.25in !important;
        }

        h3 {
          font-size: 14pt !important;
          margin-bottom: 0.2in !important;
        }

        h4 {
          font-size: 12pt !important;
          margin-bottom: 0.15in !important;
        }

        .space-y-8 > * + * {
          margin-top: 0.4in !important;
        }

        .space-y-4 > * + * {
          margin-top: 0.2in !important;
        }

        .card {
          box-shadow: none !important;
          border: 1px solid #ddd !important;
          padding: 0.25in !important;
          margin-bottom: 0.25in !important;
        }

        .match-result {
          display: grid !important;
          grid-template-columns: 1fr auto 1fr !important;
          gap: 0.25in !important;
          padding: 0.1in 0 !important;
          border-bottom: 1px solid #eee !important;
          align-items: center !important;
        }

        .match-result:last-child {
          border-bottom: none !important;
        }

        .match-result > span {
          font-size: 11pt !important;
        }

        .match-result > div {
          min-width: 1.5in !important;
          text-align: center !important;
          font-weight: bold !important;
        }

        .team-list {
          columns: 2;
          column-gap: 0.25in;
          margin-bottom: 0.25in;
        }

        .team-list li {
          break-inside: avoid;
          margin-bottom: 0.1in;
        }

        .separator {
          border-top: 1px solid #ddd;
          margin: 0.25in 0;
        }

        .text-center {
          text-align: center;
        }

        .font-bold {
          font-weight: bold;
        }

        .text-primary {
          color: black !important;
        }

        .text-muted-foreground {
          color: #666 !important;
        }

        @page {
          @bottom-right {
            content: counter(page);
          }
        }
      }
    `}</style>
  );
}