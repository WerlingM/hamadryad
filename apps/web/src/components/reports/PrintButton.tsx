import { Printer } from "lucide-react";
import { button } from "../ui/styles";

export function PrintButton() {
  return (
    <button style={button} onClick={() => window.print()} className="no-print">
      <Printer size={16} aria-hidden />
      Print
    </button>
  );
}
