"use client";

import { useEffect, useRef, useState } from "react";

/** Câmara traseira dentro da app. Só no telemóvel; fecha ao sair do ecrã. */
export function useCamara() {
  const video = useRef<HTMLVideoElement>(null);
  const [estado, setEstado] = useState<"a-abrir" | "pronta" | "sem-camara">("a-abrir");

  useEffect(() => {
    // No computador este ecrã está escondido: não se liga a webcam.
    if (!window.matchMedia("(max-width: 899px)").matches) return;
    let fluxo: MediaStream | undefined;
    let saiu = false;
    (async () => {
      try {
        fluxo = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1920 } },
          audio: false,
        });
        if (saiu) return fluxo.getTracks().forEach((t) => t.stop());
        video.current!.srcObject = fluxo;
        await video.current!.play();
        setEstado("pronta");
      } catch {
        if (!saiu) setEstado("sem-camara");
      }
    })();
    return () => {
      saiu = true;
      fluxo?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  /** O quadrado ao centro da imagem, que é o que se vê dentro do círculo. */
  async function fotografar(): Promise<File | null> {
    const v = video.current;
    if (!v?.videoWidth) return null;
    const lado = Math.min(v.videoWidth, v.videoHeight);
    const tela = document.createElement("canvas");
    tela.width = tela.height = lado;
    tela.getContext("2d")!.drawImage(v, (v.videoWidth - lado) / 2, (v.videoHeight - lado) / 2, lado, lado, 0, 0, lado, lado);
    const blob = await new Promise<Blob | null>((ok) => tela.toBlob(ok, "image/jpeg", 0.92));
    return blob && new File([blob], "foto.jpg", { type: "image/jpeg" });
  }

  return { video, estado, fotografar };
}
