"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { QrCode, X } from "lucide-react";
import { Html5QrcodeScanner, Html5QrcodeError, Html5QrcodeResult } from "html5-qrcode";
import type { Transaction } from "@/app/types";

interface QrCodeScannerDialogProps {
  onAddTransaction: (transaction: Omit<Transaction, "id" | "date">) => void;
}

export function QrCodeScannerDialog({ onAddTransaction }: QrCodeScannerDialogProps) {
  const [open, setOpen] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const { toast } = useToast();

  const handleScanSuccess = (decodedText: string, result: Html5QrcodeResult) => {
    setScanResult(decodedText);
    setOpen(false);

    // For demonstration, we'll create a sample transaction from the scan
    // In a real scenario, you'd parse the QR code URL from the nota fiscal
    // and fetch the actual data.
    try {
        // Let's assume the QR code for now contains a simple JSON
        // const parsedData = JSON.parse(decodedText);
        const newTransaction = {
            type: "expense" as "expense",
            amount: Math.floor(Math.random() * 100) + 1, // Random amount for demo
            category: "groceries", // Default category for demo
            description: `Compra via QR Code: ${decodedText.substring(0, 30)}...`,
        };
        onAddTransaction(newTransaction);
        const formattedAmount = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(newTransaction.amount);
        toast({
            title: "Despesa Adicionada via QR Code",
            description: `Sua despesa de ${formattedAmount} foi registrada com sucesso.`,
        });

    } catch (error) {
        console.error("Failed to parse QR code data", error);
        toast({
            variant: "destructive",
            title: "Erro ao Ler QR Code",
            description: "O conteúdo do QR code não é válido. Tente novamente.",
        });
    }

  };

  const handleScanError = (errorMessage: string, error: Html5QrcodeError) => {
    // We can ignore some errors like "QR code not found." which happens frequently.
    if (!errorMessage.toLowerCase().includes("qr code not found")) {
      console.error(`QR Code scan error: ${errorMessage}`);
    }
  };

  useEffect(() => {
    if (open) {
      if (!scannerRef.current) {
        const scanner = new Html5QrcodeScanner(
          "qr-reader",
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            rememberLastUsedCamera: true,
            supportedScanTypes: [],
          },
          false // verbose
        );
        scanner.render(handleScanSuccess, handleScanError);
        scannerRef.current = scanner;
      }
    } else {
      if (scannerRef.current && scannerRef.current.getState() === 2) { // 2 is SCANNING STATE
        scannerRef.current.pause(true);
      }
    }

    return () => {
        if(scannerRef.current && open) {
            // Check if clear is available before calling it
            if (typeof scannerRef.current.clear === 'function') {
                scannerRef.current.clear().catch(err => console.error("Failed to clear scanner", err));
            }
            scannerRef.current = null;
        }
    };
  }, [open]);

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen && scannerRef.current) {
        if (scannerRef.current.isScanning) {
            scannerRef.current.pause(true);
        }
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1">
          <QrCode className="h-4 w-4" />
          <span className="hidden sm:inline">Ler Nota Fiscal</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ler QR Code da Nota Fiscal</DialogTitle>
          <DialogDescription>
            Aponte a câmera para o QR code da nota fiscal para adicionar a
            despesa automaticamente.
          </DialogDescription>
        </DialogHeader>
        <div id="qr-reader" className="w-full"></div>
        {scanResult && (
            <Alert>
                <AlertTitle>Leitura Concluída</AlertTitle>
                <AlertDescription>
                    <p className="truncate">Resultado: {scanResult}</p>
                </AlertDescription>
            </Alert>
        )}
        <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
                <X className="mr-2 h-4 w-4" /> Fechar
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
