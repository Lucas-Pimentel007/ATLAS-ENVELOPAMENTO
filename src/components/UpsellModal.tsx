import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, X } from 'lucide-react';

interface UpsellModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinueWithoutDiscount: () => void;
  onCheckout: (url: string, value: number, planName: string, e: React.MouseEvent<HTMLButtonElement>) => void;
  isProcessingCheckout: boolean;
}

export const UpsellModal: React.FC<UpsellModalProps> = ({
  isOpen,
  onClose,
  onContinueWithoutDiscount,
  onCheckout,
  isProcessingCheckout
}) => {
  const items = [
    '80 fichas visuais em A4 para consultar no celular ou imprimir e usar na bancada.',
    '6 bônus incluídos para planejar o serviço, treinar acabamentos e atender o cliente.',
    'Acesso imediato após a confirmação do pagamento e garantia de 7 dias.'
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-popup-title"
        >
          {/* Fundo escurecido atrás */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }}
            className="fixed inset-0 bg-[#123047]/80 backdrop-blur-xs cursor-pointer"
            aria-hidden="true"
          />

          {/* Conteúdo centralizado */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[460px] bg-white rounded-[2rem] overflow-y-auto shadow-2xl p-5 sm:p-7 text-center z-10 my-auto max-h-[94vh] flex flex-col border border-slate-200"
          >
            {/* Botão para fechar o popup */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onClose();
              }}
              className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#F2F5F7] hover:bg-slate-200 text-[#123047] flex items-center justify-center transition-colors cursor-pointer z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123047]"
              aria-label="Fechar"
            >
              <X size={18} />
            </button>

            {/* Selo R$ 5,00 DE DESCONTO */}
            <div className="mb-2.5 shrink-0">
              <span className="inline-flex items-center px-3.5 py-1 bg-[#007F86] text-white rounded-full text-[11px] font-bold uppercase tracking-wider shadow-sm">
                R$ 5,00 DE DESCONTO
              </span>
            </div>

            {/* Título */}
            <h3
              id="exit-popup-title"
              className="font-display text-xl sm:text-2xl font-black text-[#123047] mb-2 leading-tight px-2"
            >
              Antes de sair, leve o Atlas completo por R$ 14,90
            </h3>

            {/* Mockup do Atlas (priorizando preço e botões no celular) */}
            <div className="w-full max-w-[170px] sm:max-w-[210px] mx-auto mb-2.5 shrink-0">
              <img
                src="https://i.ibb.co/fVk96k9M/mockup-pag.png"
                alt="Atlas Visual do Envelopamento Automotivo"
                className="w-full h-auto object-contain mx-auto"
              />
            </div>

            {/* Destaque de preço (sempre bem visível no celular e desktop) */}
            <div className="mb-3 bg-[#F2F5F7] border border-[#007F86]/25 rounded-2xl py-2.5 px-3 shrink-0">
              <div className="flex items-center justify-center gap-3">
                <span className="text-[#243746]/65 line-through text-base sm:text-lg font-bold">
                  R$ 19,90
                </span>
                <span className="text-[#123047] font-display text-3xl sm:text-4xl font-black tracking-tight">
                  R$ 14,90
                </span>
              </div>
              <span className="text-[11px] text-[#243746] font-bold mt-0.5 block">
                Pagamento único pelo pacote completo
              </span>
            </div>

            {/* Texto de apoio */}
            <p className="text-[#243746] font-medium text-xs sm:text-[13px] mb-3 leading-relaxed px-1">
              Tenha as 80 fichas à mão para consultar quando o vinil enrugar na curva, a borda levantar ou surgir uma dúvida no corte. Os 6 bônus também estão incluídos, do orçamento pronto ao cartão de cuidados para o cliente.
            </p>

            {/* Resumo da oferta */}
            <div className="bg-[#F2F5F7] rounded-xl p-3 mb-4 border border-slate-200/80 text-left shrink-0">
              <ul className="space-y-1.5">
                {items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-[#243746] font-semibold text-[11px] sm:text-xs leading-snug">
                    <CheckCircle2 size={14} strokeWidth={3} className="text-[#007F86] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Botões de ação */}
            <div className="space-y-2 shrink-0">
              <button
                type="button"
                id="btn-popup-comprar-desconto"
                data-purchase-cta="true"
                disabled={isProcessingCheckout}
                onClick={(e) => onCheckout('https://app.zuptos.com.br/checkout/04c780980e406c49', 14.90, 'Atlas Completo - Oferta de Saída R$ 14,90', e)}
                className={`cta-pulse-btn block w-full py-3.5 px-4 bg-[#FF5A00] hover:bg-[#E64D00] active:bg-[#CC4400] text-white rounded-xl text-sm sm:text-base font-black shadow-lg shadow-[#FF5A00]/35 transition-colors text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123047] ${isProcessingCheckout ? 'opacity-70 pointer-events-none cursor-not-allowed' : ''}`}
              >
                {isProcessingCheckout ? 'ABRINDO CHECKOUT...' : 'QUERO O ATLAS POR R$ 14,90'}
              </button>

              <button
                type="button"
                id="btn-popup-continuar-sem-desconto"
                disabled={isProcessingCheckout}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onContinueWithoutDiscount();
                }}
                className="block w-full py-2.5 bg-[#F2F5F7] hover:bg-slate-200 text-[#243746] rounded-xl text-xs font-bold active:scale-95 transition-all text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123047]"
              >
                Continuar sem desconto
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

