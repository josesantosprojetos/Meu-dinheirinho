import Image from "next/image";

export function Logo() {
  return (
    <div className="flex items-center gap-2 font-semibold">
      <Image
        src="https://i.imgur.com/ChdDsZb.png"
        alt="Logo do Pica-Pau"
        width={28}
        height={28}
        className="h-7 w-7"
      />
      <span className="font-headline text-lg">Gastei Meu Dinheirinho</span>
    </div>
  );
}
