
"use client";

import { useEffect, useState } from "react";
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
import { Html5Qrcode, Html5QrcodeError, Html5QrcodeResult } from "html5-qrcode";
import type { Transaction, Category } from "@/app/types";
import { AddTransactionDialog } from "./add-transaction-dialog";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";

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

const QR_READER_ID = "qr-reader";


export function QrCodeScannerDialog({ categories, onAddTransaction }: QrCodeScannerDialogProps) {
  const [openScanner, setOpenScanner] = useState(false);
  const [scannedInfo, setScannedInfo] = useState<ScannedTransactionInfo | null>(null);
  const { toast } = useToast();
  const { user } = useUser();
  const router = useRouter();


  const handleOpenScanner = () => {
    if (!user) {
      router.push('/signup');
    } else {
      setOpenScanner(true);
    }
  }

  useEffect(() => {
    if (!openScanner) {
      return;
    }
    
    // Ensure the DOM element is ready
    const qrReaderElement = document.getElementById(QR_READER_ID);
    if (!qrReaderElement) {
        console.error("QR reader element not found.");
        return;
    }

    const html5QrCode = new Html5Qrcode(QR_READER_ID, false);
    
    const handleScanSuccess = (decodedText: string, result: Html5QrcodeResult) => {
        setOpenScanner(false); // Close scanner dialog on success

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
    
    const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        rememberLastUsedCamera: true,
        supportedScanTypes: [],
    };

    html5QrCode.start(
        { facingMode: "environment" },
        config,
        handleScanSuccess,
        handleScanError
    ).catch(err => {
        console.error("Unable to start QR Code scanner.", err)
        toast({
            variant: "destructive",
            title: "Erro na Câmera",
            description: "Não foi possível iniciar o leitor de QR code. Verifique as permissões da câmera."
        })
    });


    return () => {
      const stopScanner = async () => {
          try {
              if (html5QrCode && html5QrCode.isScanning) {
                  await html5QrCode.stop();
              }
          } catch (err) {
              console.error("Falha ao parar o scanner de QR Code.", err);
          }
      };
      stopScanner();
    };
  }, [openScanner, toast]);
  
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
          <Button variant="outline" size="sm" className="h-8 gap-1" onClick={handleOpenScanner}>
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
          <div id={QR_READER_ID} className="w-full"></div>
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
