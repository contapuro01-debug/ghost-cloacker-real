"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Copy, Loader2, QrCode, X } from "lucide-react"
import { toast } from "sonner"

interface PixPaymentModalProps {
  open: boolean
  onClose: () => void
  paymentId: string
  qrCodeData: {
    encodedImage: string
    payload: string
    expirationDate: string
  }
  planName: string
  amount: number
}

export function PixPaymentModal({
  open,
  onClose,
  paymentId,
  qrCodeData,
  planName,
  amount,
}: PixPaymentModalProps) {
  const [status, setStatus] = useState<string>("PENDING")
  const [loading, setLoading] = useState(false)

  // Polling para verificar status do pagamento
  useEffect(() => {
    if (!open || status !== "PENDING") return

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/payments/asaas/status/${paymentId}`)
        const data = await res.json()

        if (data.success && data.status) {
          setStatus(data.status)

          if (data.isPaid) {
            clearInterval(interval)
            toast.success("Pagamento confirmado! 🎉")
            setTimeout(() => {
              window.location.href = "/welcome"
            }, 2000)
          }
        }
      } catch (error) {
        console.error("Poll error:", error)
      }
    }, 3000) // Poll a cada 3 segundos

    return () => clearInterval(interval)
  }, [open, paymentId, status])

  const copyPixKey = () => {
    if (qrCodeData.payload) {
      navigator.clipboard.writeText(qrCodeData.payload)
      toast.success("Chave PIX copiada!")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-primary" />
            Pagamento via PIX
          </DialogTitle>
          <DialogDescription>
            {planName} • R$ {(amount / 100).toFixed(2)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {loading && (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Gerando código PIX...</p>
            </div>
          )}

          {!loading && status === "PENDING" && qrCodeData.encodedImage && (
            <>
              <div className="flex flex-col items-center gap-3">
                <div className="rounded-lg border-2 border-border p-4 bg-white">
                  <img
                    src={`data:image/png;base64,${qrCodeData.encodedImage}`}
                    alt="QR Code PIX"
                    className="w-64 h-64"
                  />
                </div>
                <p className="text-sm text-center text-muted-foreground">
                  Escaneie o QR Code com o app do seu banco
                </p>
              </div>

              {qrCodeData.payload && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Ou copie o código PIX:</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 rounded-md bg-muted px-3 py-2 text-xs font-mono break-all">
                      {qrCodeData.payload.substring(0, 40)}...
                    </code>
                    <Button
                      onClick={copyPixKey}
                      size="sm"
                      variant="outline"
                      className="shrink-0"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              <div className="rounded-lg bg-blue-50 dark:bg-blue-950 p-3 text-sm text-blue-900 dark:text-blue-100">
                <p className="font-medium mb-1">⏱️ Aguardando pagamento...</p>
                <p className="text-xs">
                  Atualizaremos automaticamente quando o pagamento for confirmado.
                </p>
              </div>
            </>
          )}

          {(status === "RECEIVED" || status === "CONFIRMED") && (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
              <div className="rounded-full bg-green-100 dark:bg-green-950 p-3">
                <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                Pagamento Confirmado!
              </p>
              <p className="text-sm text-muted-foreground">
                Redirecionando para o dashboard...
              </p>
            </div>
          )}

          {status === "OVERDUE" && (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
              <div className="rounded-full bg-red-100 dark:bg-red-950 p-3">
                <X className="h-8 w-8 text-red-600 dark:text-red-400" />
              </div>
              <p className="text-lg font-semibold text-red-600 dark:text-red-400">
                Pagamento Expirado
              </p>
              <Button onClick={onClose} variant="outline">
                Fechar
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}