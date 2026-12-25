import { translateServer } from "../../i18n/serverText";
/**
 * Table text cell. Values are capitalised (names, statuses...); pass
 * cellRendererParams: { preserveCase: true } for free text such as
 * descriptions, where capitalising every word would change the sentence.
 */
function TextComponent(props){
    return(
        <>
        <span className={`text-overflow-elipse overflow-hidden my-0 text-start font-size-sm ${props.preserveCase ? "" : "text-capitalize"}`}>{props.translate ? translateServer(props.value) : props.value}</span>
        </>
    )
}
export default TextComponent;
