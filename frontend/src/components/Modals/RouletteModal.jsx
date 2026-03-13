// src/components/Modals/RouletteModal.jsx
import React, { useEffect, useState, useRef } from "react";
import "./RouletteModal.css"; // создадим отдельный CSS-файл для стилей рулетки

const RouletteModal = ({ onClose, onComplete }) => {
  const [spinning, setSpinning] = useState(true);
  const [finalIndex, setFinalIndex] = useState(5); // выигрышный слот
  const [currentIndex, setCurrentIndex] = useState(0);
  const items = Array(10).fill("Пусто");
  items[5] = "Тренировка с ИИ";

  const intervalRef = useRef(null);
  const spinDuration = 3000; // 3 секунды
  const startTime = useRef(Date.now());

  useEffect(() => {
    // Функция анимации с замедлением (easing)
    const animate = () => {
      const elapsed = Date.now() - startTime.current;
      const progress = Math.min(elapsed / spinDuration, 1);
      // Простая функция замедления (easeOutQuad)
      const easeOut = 1 - Math.pow(1 - progress, 3);
      // Количество проходов: минимум 5 полных оборотов + доля в зависимости от прогресса
      const totalSpins = 5 + easeOut * 2; // от 5 до 7 оборотов
      const index = Math.floor((totalSpins * items.length) % items.length);
      setCurrentIndex(index);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        // Завершение: останавливаемся на выигрышном слоте
        setCurrentIndex(finalIndex);
        setSpinning(false);
        // Даем время пользователю увидеть результат, затем вызываем onComplete
        setTimeout(() => {
          onComplete();
        }, 1000);
      }
    };

    startTime.current = Date.now();
    requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animate);
  }, []);

  return (
    <div className="modal active roulette-modal">
      <div className="content">
        <h3>Открытие кейса</h3>
        <div className="roulette-container">
          <div
            className="roulette-track"
            style={{ transform: `translateX(-${currentIndex * 90}px)` }}
          >
            {items.map((item, i) => (
              <div
                key={i}
                className={`roulette-item ${i === finalIndex && !spinning ? "winner" : ""}`}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
        {!spinning && (
          <div className="roulette-result">
            <p>🎉 Вы выиграли: Тренировка с ИИ!</p>
          </div>
        )}
        <button
          className="btn btn-secondary"
          onClick={onClose}
          disabled={spinning}
        >
          Закрыть
        </button>
      </div>
    </div>
  );
};

export default RouletteModal;
