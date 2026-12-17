import { useState } from "react";
import { Drawer } from "../../drawer/Drawer";
import CustomTooltip from "../../Tooltips/Tooltip";

/** A table row icon that opens `component` in the right drawer with the row. */
function DrawerAction({ component: Component, title, tooltip, rowData, children }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <CustomTooltip tooltipText={tooltip ?? title} placement="bottom">
        <span
          style={{ lineHeight: 0, cursor: "pointer" }}
          onClick={(e) => {
            e.stopPropagation();
            setOpen(true);
          }}
        >
          {children}
        </span>
      </CustomTooltip>
      <Drawer
        isOpen={open}
        onClose={close}
        placement="right"
        title={title}
        closeOnOutsideClick
        showHeader
      >
        {open && <Component drawerData={rowData} handleClose={close} />}
      </Drawer>
    </>
  );
}
export default DrawerAction;
