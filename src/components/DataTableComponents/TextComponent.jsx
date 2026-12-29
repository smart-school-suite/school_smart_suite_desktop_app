import { translateName } from "../../i18n/serverText";
/**
 * Table text cell. Values are capitalised (names, statuses...); pass
 * cellRendererParams: { preserveCase: true } for free text such as
 * descriptions, where capitalising every word would change the sentence.
 * Pass { formatted: true } to show the column's valueFormatter output
 * (e.g. a date column) in the same text style.
 */
function TextComponent(props){
    return(
        <>
        <span className={`text-overflow-elipse overflow-hidden my-0 text-start font-size-sm ${props.preserveCase ? "" : "text-capitalize"}`}>{props.formatted ? props.valueFormatted ?? props.value : props.translate ? translateName(props.value) : props.value}</span>
        </>
    )
}
export default TextComponent;
