"use client";

import { useEffect, useRef, useState } from "react";

/** Capacidades que os tipos do TypeScript ainda não declaram. */
type Capacidades = MediaTrackCapabilities & { zoom?: { min: number; max: number }; torch?: boolean; focusMode?: string[] };
type Ajuste = { zoom?: number; torch?: boolean; focusMode?: string };

const aplicar = (faixa: MediaStreamTrack, ajuste: Ajuste) =>
  faixa.applyConstraints({ advanced: [ajuste as MediaTrackConstraintSet] }).catch(() => {});

/** Câmara traseira dentro da app, afinada para fotografar moedas de perto. Fecha ao sair do ecrã. */
export function useCamara() {
  const video = useRef<HTMLVideoElement>(null);
  const faixa = useRef<MediaStreamTrack>(null);
  const [estado, setEstado] = useState<"a-abrir" | "pronta" | "sem-camara">("a-abrir");
  // Ficam a null quando o telemóvel não os deixa controlar.
  const [zoom, setZoom] = useState<number | null>(null);
  const [luz, setLuz] = useState<boolean | null>(null);

  useEffect(() => {
    // No computador este ecrã está escondido: não se liga a webcam.
    if (!window.matchMedia("(max-width: 899px)").matches) return;
    let fluxo: MediaStream | undefined;
    let saiu = false;
    (async () => {
      try {
        fluxo = await navigator.mediaDevices.getUserMedia({
          // Pede a maior resolução; o telemóvel dá a que tiver.
          video: { facingMode: { ideal: "environment" }, width: { ideal: 3840 }, height: { ideal: 2160 } },
          audio: false,
        });
        if (saiu) return fluxo.getTracks().forEach((t) => t.stop());
        video.current!.srcObject = fluxo;
        await video.current!.play();
        const atual = fluxo.getVideoTracks()[0];
        faixa.current = atual;
        const pode: Capacidades = atual.getCapabilities?.() ?? {};
        if (pode.focusMode?.includes("continuous")) await aplicar(atual, { focusMode: "continuous" });
        // Com 2x fotografa-se de mais longe, onde o telemóvel consegue focar.
        if (pode.zoom && pode.zoom.max >= 2) {
          await aplicar(atual, { zoom: 2 });
          setZoom(2);
        }
        if (pode.torch) setLuz(false);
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

  function trocarZoom() {
    const novo = zoom === 2 ? 1 : 2;
    if (faixa.current) aplicar(faixa.current, { zoom: novo });
    setZoom(novo);
  }

  function trocarLuz() {
    if (faixa.current) aplicar(faixa.current, { torch: !luz });
    setLuz(!luz);
  }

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

  return { video, estado, fotografar, zoom, trocarZoom, luz, trocarLuz };
}
