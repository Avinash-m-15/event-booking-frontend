import { Button } from '@/components/ui/button'
import type { Booking } from '@/types'
import { Download } from 'lucide-react'

interface Props {
  booking: Booking
  username: string
}

export function TicketDownload({ booking, username }: Props) {
  const printTicket = () => {
    const qrValue = `${window.location.origin}/verify/${booking.bookingId}`

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Ticket #${booking.bookingId} - EventBook</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Plus Jakarta Sans', sans-serif; 
            background: #f8fafc; 
            display: flex; justify-content: center; align-items: center; 
            min-height: 100vh; padding: 40px; 
          }
          .ticket {
            background: #ffffff; border-radius: 24px; width: 100%; max-width: 520px;
            box-shadow: 0 10px 40px -10px rgba(0,0,0,0.08); overflow: hidden; border: 1px solid #e2e8f0;
          }
          .ticket-header {
            background: #f8fafc; padding: 32px; border-bottom: 2px dashed #cbd5e1;
            display: flex; justify-content: space-between; align-items: flex-start;
          }
          .brand { display: flex; align-items: center; gap: 14px; }
          .logo { 
            width: 44px; height: 44px; background: #2563eb; border-radius: 12px; 
            display: flex; align-items: center; justify-content: center; 
            color: white; font-weight: 800; font-size: 16px; letter-spacing: -0.5px; 
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
          }
          .brand-text h1 { font-size: 20px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; }
          .brand-text p { font-size: 12px; color: #64748b; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-top: 2px; }
          .status { 
            background: #dcfce7; color: #166534; font-size: 11px; font-weight: 800; 
            padding: 6px 12px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px; 
          }
          .ticket-body { padding: 32px; }
          .event-name { font-size: 28px; font-weight: 800; color: #0f172a; margin-bottom: 28px; line-height: 1.2; letter-spacing: -0.5px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; }
          .detail-item { display: flex; flex-direction: column; gap: 6px; }
          .detail-label { font-size: 11px; color: #64748b; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
          .detail-value { font-size: 15px; font-weight: 700; color: #0f172a; }
          .detail-value.highlight { color: #2563eb; font-size: 18px; font-weight: 800; }
          .qr-section { 
            display: flex; align-items: center; gap: 24px; background: #f8fafc; 
            padding: 24px; border-radius: 16px; border: 1px solid #e2e8f0; margin-top: 12px;
          }
          .qr-wrap { background: white; padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0; flex-shrink: 0; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
          .qr-text h3 { font-size: 16px; font-weight: 800; color: #0f172a; margin-bottom: 6px; }
          .qr-text p { font-size: 13px; color: #64748b; line-height: 1.5; font-weight: 500; }
          .ticket-footer { text-align: center; padding: 24px; font-size: 12px; color: #94a3b8; font-weight: 600; }
          
          @media print {
            body { background: white; padding: 0; align-items: flex-start; }
            .ticket { box-shadow: none; max-width: 100%; border: none; border-radius: 0; }
            .ticket-header { background: white; padding-left: 0; padding-right: 0; }
            .ticket-body { padding-left: 0; padding-right: 0; }
            .qr-section { background: white; border: 2px dashed #e2e8f0; }
          }
        </style>
      </head>
      <body>
        <div class="ticket">
          <div class="ticket-header">
            <div class="brand">
              <div class="logo">EB</div>
              <div class="brand-text">
                <h1>EventBook</h1>
                <p>Booking Confirmation</p>
              </div>
            </div>
            <span class="status">Confirmed</span>
          </div>
          <div class="ticket-body">
            <div class="event-name">${booking.eventName}</div>
            
            <div class="grid">
              <div class="detail-item">
                <span class="detail-label">Attendee Name</span>
                <span class="detail-value">${username}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Booking ID</span>
                <span class="detail-value">#${booking.bookingId}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Date & Time</span>
                <span class="detail-value">${new Date(booking.eventDate).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Location</span>
                <span class="detail-value">${booking.location}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Booked On</span>
                <span class="detail-value">${new Date(booking.bookingDate).toLocaleDateString('en-IN')}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Total Amount</span>
                <span class="detail-value highlight">₹${booking.ticketPrice}</span>
              </div>
            </div>

            <div class="qr-section">
              <div class="qr-wrap">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(qrValue)}&format=jpeg" width="100" height="100" />
              </div>
              <div class="qr-text">
                <h3>Scan at venue</h3>
                <p>Present this QR code at the entrance to verify your booking.</p>
              </div>
            </div>
          </div>
          <div class="ticket-footer">
            This ticket is non-transferable · EventBook © ${new Date().getFullYear()}
          </div>
        </div>
        <script>
          // Wait for fonts to load before printing
          document.fonts.ready.then(() => {
            setTimeout(() => window.print(), 500);
          });
        </script>
      </body>
      </html>
    `

    const win = window.open('', '_blank')
    if (win) {
      win.document.write(html)
      win.document.close()
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={printTicket} className="rounded-xl font-bold shadow-sm">
      <Download className="w-4 h-4 mr-1.5" /> Download Ticket
    </Button>
  )
}