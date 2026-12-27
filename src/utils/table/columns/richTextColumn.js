import TextComponent from "../../../components/DataTableComponents/TextComponent";
import { htmlToPlainText } from "../../richText/richText";
import { textColumn } from "./textColumn";

/**
 * A column for text saved by the rich text editor (descriptions): the cell,
 * its tooltip, filter and export use the plain text instead of the HTML, and
 * the sentence keeps its own capitalisation. Plain text passes through as is.
 */
export const richTextColumn = (options = {}) => {
  const plainText = (params) => htmlToPlainText(params.data?.[options.field]);
  return textColumn({
    cellRenderer: TextComponent,
    ...options,
    valueGetter: plainText,
    tooltipValueGetter: plainText,
    cellRendererParams: { preserveCase: true, ...options.cellRendererParams },
  });
};
