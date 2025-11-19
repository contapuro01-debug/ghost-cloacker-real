"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Copy, QrCode, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

interface AsaasPixModalProps {
  open: boolean;
  onClose: () => void;
  paymentId: string;
  pixQrCode: string;
  pixCopyPaste: string;
  amount: number;
  planName: string;
  expirationDate: string;
}

export function AsaasPixModal({
  open,
  onClose,
  paymentId,
  pixQrCode,
  pixCopyPaste,
  amount,
  planName,
  expirationDate,
}: AsaasPixModalProps) {
  const [status, setStatus] = useState<"pending" | "paid" | "expired">("pending");
  const [checking, setChecking] = useState(false);

  // Polling para verificar status do pagamento
  useEffect(() => {
    if (!open || !paymentId) return;

    const checkPaymentStatus = async () => {
      try {
        setChecking(true);
        const response = await fetch(`/api/payments/asaas/status/${paymentId}`);
        const data = await response.json();

        if (data.success && data.isPaid) {
          setStatus("paid");
          toast.success("🎉 Pagamento confirmado! Redirecionando...");
          
          // Redirecionar para dashboard após 2 segundos
          setTimeout(() => {
            window.location.href = "/dashboard";
          }, 2000);
        }
      } catch (error) {
        console.error("Erro ao verificar status:", error);
      } finally {
        setChecking(false);
      }
    };

    // Verificar a cada 5 segundos
    const interval = setInterval(checkPaymentStatus, 5000);

    // Verificar imediatamente
    checkPaymentStatus();

    // Limpar interval ao fechar
    return () => clearInterval(interval);
  }, [open, paymentId]);

  // Verificar expiração
  useEffect(() => {
    if (!expirationDate) return;

    const expirationTime = new Date(expirationDate).getTime();
    const now = Date.now();

    if (now >= expirationTime) {
      setStatus("expired");
      return;
    }

    const timeout = setTimeout(() => {
      setStatus("expired");
      toast.error("⏰ QR Code PIX expirado. Gere um novo pagamento.");
    }, expirationTime - now);

    return () => clearTimeout(timeout);
  }, [expirationDate]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pixCopyPaste);
      toast.success("✅ Código PIX copiado!");
    } catch (error) {
      toast.error("❌ Erro ao copiar código");
    }
  };

  const formatAmount = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-primary" />
            Pagamento via PIX
          </DialogTitle>
          <DialogDescription>
            Escaneie o QR Code ou copie o código para pagar
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Status */}
          {status === "paid" && (
            <div className="rounded-lg border-2 border-green-500 bg-green-50 p-4 text-center dark:bg-green-950">
              <CheckCircle2 className="mx-auto h-12 w-12 text-green-500" />
              <p className="mt-2 font-bold text-green-700 dark:text-green-400">
                Pagamento Confirmado!
              </p>
              <p className="text-sm text-green-600 dark:text-green-500">
                Redirecionando para o dashboard...
              </p>
            </div>
          )}

          {status === "expired" && (
            <div className="rounded-lg border-2 border-red-500 bg-red-50 p-4 text-center dark:bg-red-950">
              <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
              <p className="mt-2 font-bold text-red-700 dark:text-red-400">
                QR Code Expirado
              </p>
              <p className="text-sm text-red-600 dark:text-red-500">
                Gere um novo pagamento para continuar
              </p>
            </div>
          )}

          {status === "pending" && (
            <>
              {/* Plano e Valor */}
              <div className="rounded-lg border bg-muted/50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Plano</p>
                    <p className="font-bold text-foreground">{planName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Valor</p>
                    <p className="text-2xl font-black text-primary">
                      {formatAmount(amount)}
                    </p>
                  </div>
                </div>
              </div>

              {/* QR Code */}
              <div className="flex justify-center rounded-lg border bg-white p-4">
                <div className="relative h-64 w-64">
                  <Image
                    src={`data:image/png;base64,${pixQrCode}`}
                    alt="QR Code PIX"
                    fill
                    className="object-contain"
                    unoptimized
                  />
                </div>
              </div>

              {/* Código Copia e Cola */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Ou copie o código PIX:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={pixCopyPaste}
                    className="flex-1 rounded-lg border bg-muted px-3 py-2 text-xs font-mono text-foreground"
                  />
                  <Button onClick={handleCopy} size="sm" variant="outline">
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Status de Verificação */}
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                {checking ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Verificando pagamento...</span>
                  </>
                ) : (
                  <>
                    <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                    <span>Aguardando pagamento</span>
                  </>
                )}
              </div>

              {/* Instruções */}
              <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                <p className="font-semibold text-foreground">Como pagar:</p>
                <ol className="ml-4 mt-1 list-decimal space-y-1">
                  <li>Abra o app do seu banco</li>
                  <li>Escolha pagar via PIX</li>
                  <li>Escaneie o QR Code ou cole o código</li>
                  <li>Confirme o pagamento</li>
                </ol>
              </div>
            </>
          )}

          {/* Botão Fechar */}
          <Button
            onClick={onClose}
            variant="outline"
            className="w-full"
            disabled={status === "paid"}
          >
            {status === "paid" ? "Processando..." : "Fechar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
