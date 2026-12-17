import SlingButton from "../reactbits/SlingButton";

export default function CircleButton({
  children,
  onClick,
  "aria-label": label,
  compact = false,
}) {
  return (
    <SlingButton
      className={compact ? "circleSmall" : "circleMain"}
      ariaLabel={label}
      onSend={onClick}
      padColor="#f5f5f5"
      iconColor="#18181b"
      accentColor="#f5f5f5"
      wellColor="#27272a"
      bandColor="#52525b"
      size={compact ? 32 : 56}
      strokeWidth={3}
      armAt={48}
      maxPull={160}
      launchSpeed={2600}
      recoil={0.2}
      flight={120}
      particles={14}
      spread={60}
      axis="any"
      tapSends
      disabled={false}
    >
      {children}
    </SlingButton>
  );
}
