import { textColumn } from "@/utils/table/columns";
import TextComponent from "../../../../components/DataTableComponents/TextComponent";
import { tr } from "../../../../i18n/T";

export function specialtyHallImportColDefs() {
  return [
    textColumn({ field: "hall", headerName: tr("Hall"), hide: false, cellRenderer: TextComponent }),
    textColumn({ field: "specialty", headerName: tr("Specialty"), hide: false, cellRenderer: TextComponent }),
    textColumn({ field: "level", headerName: tr("Level"), hide: false, cellRenderer: TextComponent }),
  ];
}
