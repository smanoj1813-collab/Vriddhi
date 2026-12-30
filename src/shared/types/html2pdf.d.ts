// src/types/html2pdf.d.ts
declare module 'html2pdf.js' {
  interface Html2PdfOptions {
    margin?: number | number[] | [number, number] | [number, number, number, number]
    filename?: string
    image?: { type?: 'jpeg' | 'png' | 'webp'; quality?: number }
    html2canvas?: { scale?: number; useCORS?: boolean; [key: string]: unknown }
    jsPDF?: { unit?: string; format?: string; orientation?: string; [key: string]: unknown }
    [key: string]: unknown
  }

  interface Html2PdfInstance {
    set(options: Html2PdfOptions): Html2PdfInstance
    from(element: HTMLElement): Html2PdfInstance
    toPdf(): Html2PdfInstance
    save(): Promise<void>
    output(type: string, options?: unknown): unknown
  }

  function html2pdf(): Html2PdfInstance

  export default html2pdf
}