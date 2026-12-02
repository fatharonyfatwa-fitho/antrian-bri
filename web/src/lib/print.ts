export interface TicketPrint {
  code: string;
  serviceName: string;
  unitName: string;
  waiting: number;
  createdAt: string;
}

export function formatTicketDate(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return `${date} ${d.toLocaleTimeString('en-GB')}`;
}

/**
 * Di dalam aplikasi Tauri -> kirim ke perintah Rust `print_ticket` (cetak langsung, tanpa dialog).
 * Di browser biasa -> fallback ke dialog print (untuk development).
 */
export async function printTicket(t: TicketPrint) {
  const tauri = (window as any).__TAURI_INTERNALS__;
  if (tauri) {
    await tauri.invoke('print_ticket', { ticket: { ...t, printedAt: formatTicketDate(t.createdAt) } });
    return;
  }
  browserPrint(t);
}

function browserPrint(t: TicketPrint) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    @page { size: 80mm auto; margin: 0 }
    body { width: 72mm; margin: 0 auto; padding: 4mm 0; font-family: Arial, sans-serif; text-align: center; color: #000 }
    img { height: 12mm } .tag { font-size: 11px; margin: 1mm 0 }
    hr { border: 0; border-top: 1px dashed #000; margin: 3mm 0 }
    .code { font-size: 60px; font-weight: 700; letter-spacing: 2px; line-height: 1.1 }
    .svc { font-size: 20px } .sisa { font-size: 18px; margin-top: 2mm } .small { font-size: 12px; margin-top: 1mm }
    .foot { font-size: 14px }
  </style></head><body>
    <img src="${location.origin}/logo-bri.png">
    <div class="tag">Melayani Dengan Setulus Hati</div>
    <div>${t.unitName}</div><hr>
    <div class="code">${t.code.slice(0, 1)} ${t.code.slice(1)}</div>
    <div class="svc">${t.serviceName}</div>
    <div class="sisa">SISA ANTRIAN : ${t.waiting}</div>
    <div class="small">Silahkan Tunggu Hingga Nomor Anda Dipanggil</div>
    <div class="small">${formatTicketDate(t.createdAt)}</div><hr>
    <div class="foot">Yang Terbaik Untuk Anda</div>
  </body></html>`;

  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument!;
  doc.open(); doc.write(html); doc.close();

  const go = () => {
    iframe.contentWindow!.focus();
    iframe.contentWindow!.print();
    setTimeout(() => iframe.remove(), 3000);
  };
  const img = doc.querySelector('img');
  if (img && !img.complete) { img.onload = go; img.onerror = go; } else go();
}
