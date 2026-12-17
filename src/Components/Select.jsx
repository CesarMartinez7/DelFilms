import GlideSelect from "../reactbits/GlideSelect";

// Mantener visible la opción activa en listas largas de episodios y países.
function followOption(event) {
  const trigger = event.target;
  requestAnimationFrame(() => {
    const active = document.getElementById(
      trigger.getAttribute("aria-activedescendant"),
    );
    const menu = active?.closest(".glide-select__menu");
    if (!menu) return;
    const box = menu.getBoundingClientRect();
    const row = active.getBoundingClientRect();
    if (row.bottom > box.bottom) menu.scrollTop += row.bottom - box.bottom + 4;
    if (row.top < box.top) menu.scrollTop -= box.top - row.top + 4;
  });
}
export default function Select(props) {
  return (
    <div className="selectHost" onKeyDown={followOption}>
      <GlideSelect
        showTags
        accentColor="#f5f5f5"
        surfaceColor="#1c1c1f"
        highlightColor="#303033"
        textColor="#f5f5f5"
        size="md"
        radius={12}
        menuWidth={176}
        placement="bottom"
        align="left"
        popDuration={180}
        glideDuration={220}
        rememberPosition
        disabled={false}
        {...props}
      />
    </div>
  );
}
