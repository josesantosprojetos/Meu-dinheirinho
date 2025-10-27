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
import { useToast } from "@/hooks/use-toast";
import { QrCode, X } from "lucide-react";
import { Html5QrcodeScanner, Html5QrcodeError, Html5QrcodeResult } from "html5-qrcode";
import type { Transaction, Category } from "@/app/types";
import { AddTransactionDialog } from "./add-transaction-dialog";

type TransactionInput = Omit<Transaction, 'id' | 'date' | 'userId' | 'status'>;

interface QrCodeScannerDialogProps {
  categories: Category[];
  onAddTransaction: (transaction: TransactionInput, id?: string) => void;
}

// Data to be passed to the AddTransactionDialog after scanning
interface ScannedTransactionInfo {
  amount: number;
  description: string;
}

export function QrCodeScannerDialog({ categories, onAddTransaction }: QrCodeScannerDialogProps) {
  const [openScanner, setOpenScanner] = useState(false);
  const [scannedInfo, setScannedInfo] = useState<ScannedTransactionInfo | null>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const { toast } = useToast();

  const handleScanSuccess = (decodedText: string, result: Html5QrcodeResult) => {
    setOpenScanner(false);

    // Simulate extracting data from the QR code URL.
    // In a real scenario, this would involve fetching the URL and parsing the content.
    // For this demo, we'll use a random realistic amount.
    const simulatedAmount = parseFloat((Math.random() * 250 + 10).toFixed(2));
    
    setScannedInfo({
      amount: simulatedAmount,
      description: "Despesa de Nota Fiscal (QR Code)",
    });

    toast({
        title: "QR Code Lido com Sucesso!",
        description: `Valor simulado: ${new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(simulatedAmount)}. Por favor, categorize a despesa.`,
    });
  };

  const handleScanError = (errorMessage: string, error: Html5QrcodeError) => {
    if (!errorMessage.toLowerCase().includes("qr code not found")) {
      console.error(`Erro na leitura do QR Code: ${errorMessage}`);
    }
  };

  useEffect(() => {
    if (openScanner) {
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
      } else if (scannerRef.current.getState() !== 2) { // 2 = SCANNING
        scannerRef.current.render(handleScanSuccess, handleScanError);
      }
    }

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.clear().catch(err => console.error("Falha ao limpar o scanner", err));
        scannerRef.current = null;
      }
    };
  }, [openScanner]);
  
  const onDialogClose = () => {
    setScannedInfo(null);
  }

  const handleSave = (transaction: TransactionInput) => {
    onAddTransaction(transaction);
    onDialogClose();
  }

  return (
    <>
      <Dialog open={openScanner} onOpenChange={setOpenScanner}>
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
              Aponte a câmera para o QR code para simular a leitura do valor.
            </DialogDescription>
          </DialogHeader>
          <div id="qr-reader" className="w-full"></div>
          <DialogFooter>
              <Button variant="outline" onClick={() => setOpenScanner(false)}>
                  <X className="mr-2 h-4 w-4" /> Fechar
              </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* This AddTransactionDialog is now controlled by the state from the QR scan */}
      <AddTransactionDialog
        categories={categories}
        onSaveTransaction={handleSave}
        open={!!scannedInfo}
        onOpenChange={(isOpen) => !isOpen && onDialogClose()}
        initialValues={scannedInfo ? {
            type: 'expense',
            amount: scannedInfo.amount,
            description: scannedInfo.description,
            category: '',
            paymentMethod: 'Cartão de Crédito', // Default
        } : undefined}
      />
    </>
  );
}
