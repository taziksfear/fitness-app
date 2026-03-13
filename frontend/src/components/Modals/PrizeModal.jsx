import React from "react";
import { saveAs } from "file-saver";

const PrizeModal = ({ workout, onClose }) => {
  const saveAsTxt = () => {
    const blob = new Blob([workout], { type: "text/plain;charset=utf-8" });
    saveAs(blob, "personal_workout.txt");
  };

  const saveAsPdf = () => {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`<pre>${workout}</pre>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <div
      className="modal active"
      style={{ zIndex: 3000, alignItems: "stretch" }}
    >
      <div
        className="content"
        style={{
          maxWidth: 600,
          width: "90%",
          maxHeight: "80vh",
          overflowY: "auto",
        }}
      >
        <h3>Ваша персональная тренировка</h3>
        <pre
          style={{
            whiteSpace: "pre-wrap",
            background: "var(--input-bg)",
            padding: 16,
            borderRadius: 8,
          }}
        >
          {workout}
        </pre>
        <div className="actions">
          <button className="cancel" onClick={onClose}>
            Закрыть
          </button>
          <button className="save" onClick={saveAsTxt}>
            Сохранить как TXT
          </button>
          <button className="save" onClick={saveAsPdf}>
            Сохранить как PDF (печать)
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrizeModal;
