/**
 * Référence de la demande, affichée dans la confirmation des formulaires de contact et Projet IA
 * (réponse de /api/contact). `template` contient « {reference} » ; la phrase sur l'e-mail de
 * confirmation n'apparaît que si l'accusé de réception est réellement parti.
 */
export type Receipt = { reference?: string; ack?: boolean };

export function RequestReceipt({
  receipt,
  template,
  ackText,
}: {
  receipt: Receipt;
  template: string;
  ackText: string;
}) {
  if (!receipt.reference) return null;
  const [before, after = ""] = template.split("{reference}");
  return (
    <div className="flex flex-col gap-4 rounded-md bg-primary-subtle px-16 py-12 text-text-primary text-body-m">
      <p>
        {before}
        <strong className="font-mono tracking-wide whitespace-nowrap">{receipt.reference}</strong>
        {after}
      </p>
      {receipt.ack && <p className="text-text-secondary text-body-s">{ackText}</p>}
    </div>
  );
}
