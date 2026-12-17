import SpecularButton from "../reactbits/SpecularButton";
import { Play } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function PlayButton({ id, series = false }) {
  const navigate = useNavigate();
  return (
    <SpecularButton
      size="lg"
      radius={18}
      tint="#ffffff"
      tintOpacity={0.04}
      textColor="#f5f5f5"
      lineColor="#ffffff"
      baseColor="#525252"
      intensity={1}
      idleIntensity={0.35}
      shineSize={10}
      shineFade={34}
      thickness={1.2}
      glow={1}
      followMouse
      proximity={250}
      onClick={() =>
        series
          ? document
              .getElementById("episodios")
              ?.scrollIntoView({ block: "start" })
          : navigate("/movie/servers/" + id)
      }
    >
      <Play size={19} fill="currentColor" />
      {series ? "Ver episodios" : "Reproducir"}
    </SpecularButton>
  );
}
